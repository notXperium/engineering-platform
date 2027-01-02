// The files of a project in memory: the port of "core" on a disk that is only
// thought of. It behaves like the package for the real disk, which goes through
// the same tests (files-contract.ts).

import { compactJson, compareText, type JsonValue } from '@platform/core/model';
import type {
  CopyControl,
  CopyRequest,
  FilesProblem,
  FilesResult,
  FilesWatch,
  FoundFile,
  FoundFiles,
  Move,
  NewFile,
  PreparedCopies,
  RememberedFiles,
  SelectedFile,
  Selection,
  WorkFiles,
  WorkFolder,
} from '@platform/core/ports';
import { hashOfContent, type FileOnDisk, type ImaginaryDisk } from './imaginary-disk.ts';
import { isLeftOut } from './left-out.ts';

const FILES = 'files';
/** Where the memory of this computer lies, in the working copy. */
export const INDEX_FILE = '.platform/local/files-index.json';
const UNFINISHED_COPY = '.platform-part';
/** A file is finished when it has not changed for so long. */
const REST_MS = 500;
const QUIET_MS = 150;
const LONGEST_WAIT_MS = 1000;
const MOST_IN_A_PART = 512 * 1024;
const PIECE = 64 * 1024;

export const createMemoryFiles = (disk: ImaginaryDisk): WorkFiles => ({
  open: (folder) => answer(() => new MemoryFolder(disk, folder)),
});

/** What the file of the memory holds of a file. */
interface Indexed {
  readonly first: number;
  readonly size: number;
  readonly mtimeNs: string;
  readonly hash?: string;
  readonly fileId?: string;
}
interface Index extends RememberedFiles {
  readonly files: Readonly<Record<string, Indexed>>;
}
const nothing: Index = { scan: 0, artifacts: {}, rejected: {}, files: {} };

type Known = Omit<FoundFile, 'twin'> & { readonly mtimeNs: string };

/** Where something new goes. */
interface Goal {
  /** As the caller has given it, or with a number. */
  readonly wanted: string;
  /** With the folders as they are called there. */
  readonly target: string;
}

interface Step extends Goal {
  readonly from: string;
  readonly to: string;
  /** What is missing if it is not there. */
  readonly path: string;
}

/** Carries a problem out of the steps in between. Never leaves this file. */
class Refusal extends Error {
  readonly problem: FilesProblem;
  constructor(problem: FilesProblem) {
    super(problem.code);
    this.problem = problem;
  }
}
const refuse = (problem: FilesProblem): never => {
  throw new Refusal(problem);
};

const codes: Readonly<Record<string, FilesProblem>> = {
  ENOSPC: { code: 'disk-full' },
  EACCES: { code: 'not-permitted' },
  EPERM: { code: 'not-permitted' },
  EBUSY: { code: 'in-use' },
};

function problemFrom(cause: unknown): FilesProblem {
  if (cause instanceof Refusal) return cause.problem;
  const code = (cause as { readonly code?: unknown }).code;
  const system =
    typeof code === 'string' ? code : cause instanceof Error ? cause.name : typeof cause;
  return codes[system] ?? { code: 'disk-failed', system };
}

async function answer<T>(work: () => T | Promise<T>): Promise<FilesResult<T>> {
  try {
    return { ok: true, value: await work() };
  } catch (cause) {
    return { ok: false, problem: problemFrom(cause) };
  }
}

const normal = (path: string): string => path.normalize('NFC');
/** Names that a disk which does not see capitals takes for the same. */
const folded = (path: string): string => normal(normal(path).toLowerCase());
const isInside = (path: string, folder: string): boolean =>
  path === folder || path.startsWith(`${folder}/`);
/** "" for a path that has nothing above it. */
const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf('/')));
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

class MemoryFolder implements WorkFolder {
  readonly #disk: ImaginaryDisk;
  readonly #root: string;
  #index: Index;
  /** What was last read. undefined before the first time. */
  #known: { readonly files: readonly Known[]; readonly folders: readonly string[] } | undefined;
  readonly #watches = new Set<Watch>();
  readonly #selections = new WeakMap<Selection, ReadonlyMap<number, string>>();
  /** Copies that are not placed yet. */
  readonly #prepared = new Set<string>();
  #isOpen = true;

  constructor(disk: ImaginaryDisk, root: string) {
    this.#disk = disk;
    this.#root = root;
    this.#index = readIndex(disk.text(`${root}/${INDEX_FILE}`));
  }

  remembered(): Promise<FilesResult<RememberedFiles>> {
    return this.#do(() => {
      const { scan, artifacts, rejected } = this.#index;
      return { scan, artifacts, rejected };
    });
  }

  remember({ scan, artifacts, rejected }: RememberedFiles): Promise<FilesResult> {
    return this.#do(() => {
      const files: Record<string, Indexed> = {};
      for (const { path, first, size, mtimeNs, hash, fileId } of this.#known?.files ?? []) {
        const named = {
          ...(hash !== undefined && { hash }),
          ...(fileId !== undefined && { fileId }),
        };
        files[path] = { first, size, mtimeNs, ...named };
      }
      const text = { version: 1, scan, artifacts, rejected, files };
      // Written and read once: fields that are undefined are gone then.
      const written = compactJson(JSON.parse(JSON.stringify(text)) as JsonValue);
      this.#disk.write(`${this.#root}/${INDEX_FILE}`, written);
      this.#index = readIndex(written);
    });
  }

  read(folders: readonly string[] = [FILES]): Promise<FilesResult<FoundFiles>> {
    return this.#do(() => {
      const isFirst = this.#known === undefined;
      const again = isFirst ? [FILES] : folders;
      const isRead = (path: string) => again.some((folder) => isInside(path, folder));
      const files = (this.#known?.files ?? []).filter(({ path }) => !isRead(path));
      const all = (this.#known?.folders ?? []).filter((path) => !isRead(path));
      for (const folder of again.filter(
        (one) => !again.some((o) => o !== one && isInside(one, o)),
      )) {
        // More than one if the disk keeps names apart that are the same in the normal form.
        for (const place of this.#placesOf(folder, normal)) {
          if (this.#disk.kindOf(place) !== 'folder') continue;
          if (folder !== FILES) all.push(folder);
          this.#walk(place, folder, isFirst, { files, folders: all });
        }
      }
      this.#known = { files, folders: all };
      for (const watch of this.#watches) this.#askToLookAgain(watch);
      return withTwins(files, all, this.#index.files);
    });
  }

  /** If the last reading has found files that nothing can be said about yet. */
  #askToLookAgain(watch: Watch): void {
    const waiting = (this.#known?.files ?? []).filter(({ hash }) => hash === undefined);
    watch.lookAgain(waiting.map(({ path }) => folderOf(path)));
  }

  #walk(
    place: string,
    path: string,
    isFirst: boolean,
    into: { readonly files: Known[]; readonly folders: string[] },
  ): void {
    for (const name of this.#disk.list(place)) {
      const inside = `${place}/${name}`;
      const key = `${path}/${name.normalize('NFC')}`;
      const kind = this.#disk.kindOf(inside);
      const isLeftBehind = name.endsWith(UNFINISHED_COPY) && !this.#prepared.has(inside);
      if (isFirst && isLeftBehind) this.#disk.remove(inside);
      if (isLeftOut(name, kind === 'folder')) continue;
      if (kind === 'folder') {
        into.folders.push(key);
        this.#walk(inside, key, isFirst, into);
      }
      const file = this.#disk.file(inside);
      if (file) into.files.push(this.#look(key, file));
    }
  }

  #look(path: string, file: FileOnDisk): Known {
    const old = this.#index.files[path];
    const size = file.content.length;
    const mtimeNs = `${String(file.modified)}000000`;
    const isFinished =
      file.isReadable && !file.isBeingWritten && this.#disk.now - file.modified >= REST_MS;
    const fileId = this.#disk.namesFiles ? file.fileId : undefined;
    // A file that was moved here keeps its time, so that alone does not say that it is the same.
    const isOld = old?.size === size && old.mtimeNs === mtimeNs && old.fileId === fileId;
    const hash = (isOld ? old.hash : undefined) ?? hashOfContent(file.content);
    return {
      path,
      size,
      modified: new Date(file.modified).toISOString().replace(/\.\d+Z$/, 'Z'),
      mtimeNs,
      ...(fileId !== undefined && { fileId }),
      first: old?.first ?? this.#index.scan + 1,
      ...(isFinished && { hash }),
    };
  }

  watch(listener: (folders: readonly string[]) => void): Promise<FilesWatch> {
    const watch = new Watch(this.#disk, `${this.#root}/`, listener);
    if (this.#isOpen) {
      this.#watches.add(watch);
      this.#askToLookAgain(watch);
    } else watch.end();
    return Promise.resolve({
      get isRunning() {
        return watch.isRunning;
      },
      stop: () => {
        watch.end();
        this.#watches.delete(watch);
        return Promise.resolve();
      },
    });
  }

  // --------------------------------------------------------- from the outside

  select(sources: readonly string[]): Promise<FilesResult<Selection>> {
    return this.#do(() => {
      const places = new Map<number, string>();
      const files: SelectedFile[] = [];
      const notReadable: string[] = [];
      let skipped = 0;
      const look = (place: string, name: string): void => {
        const kind = this.#disk.kindOf(place);
        if (kind === undefined || this.#disk.file(place)?.isReadable === false) {
          notReadable.push(name);
        } else if (kind === 'link' || isLeftOut(nameOf(place), kind === 'folder')) skipped += 1;
        else if (kind === 'folder') {
          for (const inside of [...this.#disk.list(place)].sort()) {
            look(`${place}/${inside}`, `${name}/${inside.normalize('NFC')}`);
          }
        } else {
          const number = files.length;
          places.set(number, place);
          files.push({ number, name, size: this.#disk.file(place)?.content.length ?? 0 });
        }
      };
      for (const source of sources) look(source, nameOf(source).normalize('NFC'));
      const [only = '', ...others] = sources;
      const isFolder = others.length === 0 && this.#disk.kindOf(only) === 'folder';
      const selection = {
        files,
        skipped,
        notReadable,
        ...(isFolder && { folder: nameOf(only).normalize('NFC') }),
      };
      this.#selections.set(selection, places);
      return selection;
    });
  }

  hashSelected(selection: Selection, file: number): Promise<FilesResult<string>> {
    return this.#do(() => hashOfContent(this.#source(selection, file).content));
  }

  #source(selection: Selection, number: number): FileOnDisk {
    const place = this.#selections.get(selection)?.get(number) ?? '';
    const name = selection.files.find((file) => file.number === number)?.name ?? '';
    const file = this.#disk.file(place) ?? refuse({ code: 'source-missing', name });
    return file.isReadable ? file : refuse({ code: 'source-not-readable', name });
  }

  prepareCopies(
    selection: Selection,
    requests: readonly CopyRequest[],
    control: CopyControl,
  ): Promise<FilesResult<PreparedCopies>> {
    return this.#do(async () => {
      const goals = this.#targetsOf(requests);
      const targets = goals.map(({ target }) => target);
      const wanted = goals.map((goal) => goal.wanted);
      const made: string[] = [];
      const copies: (NewFile & { readonly from: string })[] = [];
      const discard = (): void => {
        for (const { from } of copies.splice(0)) {
          this.#removeIfThere(from);
          this.#prepared.delete(from);
        }
        this.#removeEmpty(made.splice(0));
      };
      let bytes = 0;
      try {
        for (const [index, { file }] of requests.entries()) {
          const to = targets[index] ?? '';
          const { content, modified } = this.#source(selection, file);
          made.push(...this.#makeFolders(folderOf(to)));
          const from = this.#placeFor(`${to}${UNFINISHED_COPY}`);
          this.#prepared.add(from);
          copies.push({ path: to, size: content.length, hash: hashOfContent(content), from });
          for (let end = 0; end < content.length || end === 0;) {
            if (control.isCancelled()) refuse({ code: 'cancelled' });
            end += PIECE;
            this.#disk.write(from, content.slice(0, end));
            await Promise.resolve();
          }
          // A file is as old as its content, whoever copies it.
          this.#disk.setModified(from, modified);
          bytes += content.length;
          control.onProgress({ files: index + 1, bytes });
        }
        if (control.isCancelled()) refuse({ code: 'cancelled' });
      } catch (cause) {
        discard();
        throw cause;
      }
      const waiting = targets.filter((_, index) => requests[index]?.ifTaken === 'replace');
      return {
        files: copies.map(({ path, size, hash }) => ({ path, size, hash })),
        // As it is written there, or nobody would find it.
        inTheWay: waiting.flatMap((path) =>
          this.#placesOf(path, folded).map((place) => this.#pathAt(place)),
        ),
        place: () =>
          this.#do(() => {
            this.#renameAll(
              copies.map(({ from, path }, index) => ({
                from,
                to: this.#placeFor(path),
                target: path,
                path,
                wanted: wanted[index] ?? path,
              })),
            );
            for (const { from } of copies.splice(0)) this.#prepared.delete(from);
            made.length = 0;
          }),
        discard: () => {
          discard();
          return Promise.resolve();
        },
      };
    });
  }

  /** Where each copy goes. Refuses if something lies there and nobody has said what then. */
  #targetsOf(requests: readonly CopyRequest[]): readonly Goal[] {
    const given = new Set<string>();
    const taken: string[] = [];
    const goals = requests.map(({ to, ifTaken = 'refuse' }): Goal => {
      checkNewPath(to, false);
      const isFree = (path: string) => !given.has(folded(path)) && !this.#isTaken(path);
      let goal = { wanted: to, target: this.#targetFor(to) };
      if (ifTaken === 'number') {
        for (let number = 2; !isFree(goal.target); number++) {
          const wanted = withNumber(to, number);
          goal = { wanted, target: this.#targetFor(wanted) };
        }
      } else if (
        given.has(folded(goal.target)) ||
        (ifTaken === 'refuse' && this.#isTaken(goal.target))
      ) {
        taken.push(to);
      }
      given.add(folded(goal.target));
      return goal;
    });
    if (taken.length > 0) refuse({ code: 'target-exists', paths: taken });
    return goals;
  }

  // ---------------------------------------------------------- inside the project

  createFile(path: string): Promise<FilesResult<NewFile>> {
    return this.#do(() => {
      const made = this.#makeNew(path, false, (place) => {
        this.#disk.write(place, '');
      });
      return { path: made, size: 0, hash: hashOfContent('') };
    });
  }

  createFolder(path: string): Promise<FilesResult> {
    return this.#do(() => {
      this.#makeNew(path, true, (place) => {
        this.#disk.makeFolder(place);
      });
    });
  }

  /** Gives the path that it has now. */
  #makeNew(wanted: string, isFolder: boolean, make: (place: string) => void): string {
    checkNewPath(wanted, isFolder);
    const path = this.#targetFor(wanted);
    if (this.#isTaken(path)) refuse({ code: 'target-exists', paths: [wanted] });
    const made = this.#makeFolders(folderOf(path));
    try {
      make(this.#placeFor(path));
    } catch (cause) {
      this.#removeEmpty(made);
      throw cause;
    }
    return path;
  }

  move(moves: readonly Move[]): Promise<FilesResult> {
    return this.#do(() => {
      const steps = moves.map(({ from, to }) => {
        const place = this.#need(from);
        checkNewPath(to, this.#disk.kindOf(place) === 'folder');
        if (isInside(folderOf(folded(to)), folded(from))) {
          refuse({ code: 'into-itself', path: from });
        }
        return { from: place, target: this.#targetFor(to), path: from, wanted: to };
      });
      const made: string[] = [];
      try {
        this.#checkFree(steps);
        for (const { target } of steps) made.push(...this.#makeFolders(folderOf(target)));
        this.#renameAll(steps.map((step) => ({ ...step, to: this.#placeFor(step.target) })));
      } catch (cause) {
        this.#removeEmpty(made);
        throw cause;
      }
    });
  }

  /** Nothing may lie at a target, but for the very file that gets other capitals. */
  #checkFree(steps: readonly Omit<Step, 'to' | 'path'>[]): void {
    const given = new Set<string>();
    const paths = steps
      .filter(({ from, target }) => {
        const isTwice = given.has(folded(target));
        given.add(folded(target));
        return isTwice || this.#placesOf(target, folded).some((place) => place !== from);
      })
      .map(({ wanted }) => wanted);
    if (paths.length > 0) refuse({ code: 'target-exists', paths });
  }

  #renameAll(steps: readonly Step[]): void {
    this.#checkFree(steps);
    const done: Step[] = [];
    try {
      for (const step of steps) {
        if (this.#disk.kindOf(step.from) === undefined) {
          refuse({ code: 'not-found', path: step.path });
        }
        this.#disk.rename(step.from, step.to);
        done.unshift(step);
      }
    } catch (cause) {
      for (const { from, to } of done) this.#disk.rename(to, from);
      throw cause;
    }
  }

  readPart(path: string, { offset, length }: { readonly offset: number; readonly length: number }) {
    return this.#do(() => {
      const file = this.#disk.file(this.#need(path)) ?? refuse({ code: 'not-found', path });
      if (!file.isReadable) refuse({ code: 'in-use' });
      const end = offset + Math.min(length, MOST_IN_A_PART);
      const size = file.content.length;
      return {
        data: new Uint8Array(file.content.slice(offset, end)),
        size,
        stamp: `${String(size)}-${String(file.modified)}`,
        isEnd: end >= size,
      };
    });
  }

  pathOnDisk(path: string): Promise<FilesResult<string>> {
    return this.#do(() => this.#need(path).slice(this.#root.length + 1));
  }

  close(): Promise<void> {
    this.#isOpen = false;
    for (const watch of this.#watches) watch.end();
    this.#watches.clear();
    return Promise.resolve();
  }

  // --------------------------------------------------------------------- places

  #do<T>(work: () => T | Promise<T>): Promise<FilesResult<T>> {
    return answer(() => (this.#isOpen ? work() : refuse({ code: 'not-open' })));
  }

  /** Every place on the disk whose path of the project is this one, in the given form. */
  #placesOf(path: string, form: (name: string) => string): readonly string[] {
    let places = [this.#root];
    for (const part of path.split('/')) {
      places = places.flatMap((place) =>
        this.#disk
          .list(place)
          .filter((name) => form(name) === form(part))
          .map((name) => `${place}/${name}`),
      );
    }
    return places;
  }

  /** undefined if there is none. */
  #find(path: string): string | undefined {
    const [place, ...others] = this.#placesOf(path, normal);
    return others.length > 0 ? refuse({ code: 'twin', path }) : place;
  }

  /**
   * The path that something new gets. A folder on the way that is there counts
   * also if its name has other capital letters, and gives its name to the path.
   */
  #targetFor(wanted: string): string {
    const names = wanted.split('/');
    let above = names[0] ?? '';
    for (const [index, name] of names.slice(1, -1).entries()) {
      const asked = names.slice(0, index + 2).join('/');
      const exact = this.#placesOf(`${above}/${name}`, normal);
      const places = exact.length > 0 ? exact : this.#placesOf(`${above}/${name}`, folded);
      const [place, ...others] = places;
      if (others.length > 0) refuse({ code: 'twin', path: asked });
      if (place !== undefined && this.#disk.kindOf(place) !== 'folder') {
        refuse({ code: 'target-exists', paths: [asked] });
      }
      above = place === undefined ? `${above}/${name}` : this.#pathAt(place);
    }
    return `${above}/${names.at(-1) ?? ''}`;
  }

  /** The path of the project for something that lies there. */
  #pathAt(place: string): string {
    return normal(place.slice(this.#root.length + 1));
  }

  #need(path: string): string {
    checkPath(path);
    return this.#find(path) ?? refuse({ code: 'not-found', path });
  }

  #isTaken(path: string): boolean {
    return this.#placesOf(path, folded).length > 0;
  }

  /** The place of something new: its folder as the disk writes it, if it is there. */
  #placeFor(path: string): string {
    const folder = folderOf(path);
    const above = folder === '' ? this.#root : (this.#find(folder) ?? this.#placeFor(folder));
    return `${above}/${nameOf(path)}`;
  }

  /** Gives the folders that were not there, the outer ones first. */
  #makeFolders(path: string): readonly string[] {
    if (path === '' || this.#find(path) !== undefined) return [];
    const above = this.#makeFolders(folderOf(path));
    const place = this.#placeFor(path);
    this.#disk.makeFolder(place);
    return [...above, place];
  }

  #removeEmpty(places: readonly string[]): void {
    for (const place of places.toReversed()) {
      if (this.#disk.list(place).length === 0) this.#removeIfThere(place);
    }
  }

  #removeIfThere(place: string): void {
    if (this.#disk.kindOf(place) !== undefined) this.#disk.remove(place);
  }
}

/** Something new never gets a name that no reading would show. */
function checkNewPath(path: string, isFolder: boolean): void {
  checkPath(path);
  const names = path.split('/');
  const isHidden = names.some((name, index) =>
    isLeftOut(name, isFolder || index < names.length - 1),
  );
  if (isHidden) refuse({ code: 'name-not-possible', path });
}

function checkPath(path: string): void {
  const [first, ...names] = path.split('/');
  const isPossible = (name: string) =>
    name !== '' && name !== '.' && name !== '..' && Buffer.byteLength(name) <= 255;
  if (first !== FILES || names.length === 0 || !names.every(isPossible)) {
    refuse({ code: 'name-not-possible', path });
  }
}

/** "case.step" becomes "case-2.step". */
function withNumber(path: string, number: number): string {
  const name = nameOf(path);
  const dot = name.lastIndexOf('.');
  const end = dot > 0 ? dot : name.length;
  return `${folderOf(path)}/${name.slice(0, end)}-${String(number)}${name.slice(end)}`;
}

function withTwins(
  files: readonly Known[],
  folders: readonly string[],
  before: Index['files'],
): FoundFiles {
  const count = new Map<string, number>();
  for (const { path } of files) count.set(folded(path), (count.get(folded(path)) ?? 0) + 1);
  const from = comesFrom(files, before);
  return {
    files: files
      .map((file): FoundFile => {
        const { path, size, hash, modified, fileId, first } = file;
        const isTwin = (count.get(folded(path)) ?? 0) > 1;
        const old = from(file);
        return {
          ...{ path, size, modified, first },
          ...(hash !== undefined && { hash }),
          ...(fileId !== undefined && { fileId }),
          ...(old !== undefined && { from: old }),
          ...(isTwin && { twin: true }),
        };
      })
      .sort((a, b) => compareText(a.path, b.path)),
    folders: [...new Set(folders)].sort(compareText),
  };
}

/** Where a file lay in the last run that was kept, if it has another path now. */
function comesFrom(files: readonly Known[], before: Index['files']) {
  const finished = Object.entries(before).filter(([, { hash }]) => hash !== undefined);
  const byId = new Map(finished.map(([path, { fileId }]) => [fileId, path]));
  const now = new Map(files.map(({ path, hash }) => [path, hash]));
  const gone = new Map(
    finished
      .filter(([path, { size, hash }]) => size > 0 && now.get(path) !== hash)
      .map(([path, { hash }]) => [hash, path]),
  );
  return ({ path, hash, fileId }: Known): string | undefined => {
    const old =
      fileId === undefined
        ? before[path]?.hash === hash
          ? undefined
          : gone.get(hash)
        : byId.get(fileId);
    return old === path ? undefined : old;
  };
}

function readIndex(text: string | undefined): Index {
  if (text === undefined) return nothing;
  try {
    const { scan, artifacts, rejected, files } = JSON.parse(text) as Index;
    return { scan, artifacts, rejected, files };
  } catch {
    return nothing;
  }
}

/** Gathers what changes and tells it once it is quiet. */
class Watch {
  isRunning = true;
  readonly #disk: ImaginaryDisk;
  readonly #listener: (folders: readonly string[]) => void;
  readonly #stop: () => void;
  readonly #folders = new Set<string>();
  #since: number | undefined;
  #callOff: () => void = () => undefined;
  #callOffLook: () => void = () => undefined;

  constructor(disk: ImaginaryDisk, root: string, listener: (folders: readonly string[]) => void) {
    this.#disk = disk;
    this.#listener = listener;
    this.#stop = disk.onChange((place) => {
      const path = place.slice(root.length).normalize('NFC');
      if (place.startsWith(root) && isInside(path, FILES)) {
        this.#gather([path === FILES ? FILES : folderOf(path)]);
      }
    });
  }

  /** Files are being written there: they change once more, or only have to rest. */
  lookAgain(folders: readonly string[]): void {
    this.#callOffLook();
    if (folders.length === 0) return;
    this.#callOffLook = this.#disk.after(REST_MS, () => {
      this.#gather(folders);
    });
  }

  end(): void {
    this.isRunning = false;
    this.#stop();
    this.#callOff();
    this.#callOffLook();
  }

  #gather(folders: readonly string[]): void {
    for (const folder of folders) this.#folders.add(folder);
    this.#since ??= this.#disk.now;
    this.#callOff();
    const wait = Math.min(QUIET_MS, this.#since + LONGEST_WAIT_MS - this.#disk.now);
    this.#callOff = this.#disk.after(Math.max(0, wait), () => {
      const told = [...this.#folders].sort(compareText);
      this.#folders.clear();
      this.#since = undefined;
      this.#listener(told);
    });
  }
}
