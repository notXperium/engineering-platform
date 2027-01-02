// The files of the user in the service for tests of the user interface. They live
// in memory, and everything happens at once. It knows less than the real service:
// a file that somebody renames outside is always recognised, and the user is only
// asked which file it is where a test says so ("ask"), or where two have one name.
// What it does do, it does as the real one: both go through the same tests
// (service-files-contract.ts).

import {
  createObject,
  defineCommand,
  type CommandCall,
  type CommandDef,
  type CommandError,
  type Refusal,
} from '@platform/core/engine';
import {
  compareText,
  propsOf,
  titleOf,
  z,
  type Finding,
  type Graph,
  type Id,
} from '@platform/core/model';
import type { FileSelection, FileStatus, Method, MethodMap } from '@platform/protocol';
import { hashOfContent } from './imaginary-disk.ts';
import { isLeftOut } from './left-out.ts';

const ARTIFACT = 'artifact';
const HAS_FILE = 'has-file';
/** As the real ones, without their checks: only this service itself runs them. */
const file = { path: z.string(), size: z.int(), hash: z.string() };
export const fileCommands: readonly CommandDef[] = [
  defineCommand({
    name: 'artifact.register',
    module: 'resources',
    internal: true,
    input: z.strictObject({ id: z.string(), ...file }),
    run: (tx, { id, ...props }) =>
      createObject(tx, {
        type: ARTIFACT,
        id,
        title: nameOf(props.path),
        props: { kind: 'file', ...props },
      }),
    label: ({ path }) => ({ key: 'command.artifact.register', params: { name: nameOf(path) } }),
  }),
  defineCommand({
    name: 'artifact.relink',
    module: 'resources',
    internal: true,
    input: z.strictObject({
      id: z.string(),
      path: z.string(),
      size: z.int().exactOptional(),
      hash: z.string().exactOptional(),
    }),
    run: (tx, { id, ...props }) => {
      tx.patchObject(id, { title: nameOf(props.path), props });
    },
    label: ({ path }) => ({ key: 'command.artifact.move', params: { name: nameOf(path) } }),
  }),
  defineCommand({
    name: 'artifact.updateFromDisk',
    module: 'resources',
    internal: true,
    input: z.strictObject({ id: z.string(), size: z.int(), hash: z.string() }),
    run: (tx, { id, ...props }) => {
      tx.patchObject(id, { props });
    },
    label: ({ id }, _, before) => ({
      key: 'command.artifact.update-from-disk',
      params: { name: titleOf(before.object(id) ?? { id, type: ARTIFACT }) ?? '' },
    }),
  }),
];

/** What somebody has on his computer, to be chosen or dropped. */
export interface SourceFile {
  /** From the chosen folder on: "Bracket/arm.step". */
  readonly name: string;
  readonly content: string | Uint8Array;
}

interface StoredFile {
  readonly content: Uint8Array;
  readonly modified: string;
}

/** The files of one project, changed as programs and people do it outside of the application. */
export interface StandInFiles {
  /** Makes a file or changes one. */
  write(path: string, content: string | Uint8Array): void;
  /** A file or a folder. The artifacts go along. */
  rename(from: string, to: string): void;
  /** A file, or a folder with everything in it. */
  remove(path: string): void;
  makeFolder(path: string): void;
  /**
   * From now on nobody knows which of these files the artifact has. To be said before the
   * files are changed: what is written to the place of an artifact is its new content
   * otherwise. Those that are not there yet are shown as soon as they are.
   */
  ask(artifact: Id, kind: 'missing' | 'replaced', paths: readonly string[]): void;
  /**
   * Somebody has saved this file, and the service has not found out yet: what the window
   * has been shown is out of date, and an answer to it is refused.
   */
  saveUnnoticed(path: string, content: string | Uint8Array): void;
  read(path: string): string | undefined;
  list(): readonly string[];
}

type Outcome<T> = { readonly ok: true; readonly result: T } | Refusal;
type FilesMethod = Extract<Method, `files.${string}`>;
type Params<M extends FilesMethod> = Omit<MethodMap[M]['params'], 'sessionId'>;

/** What the service lends to this part. */
export interface StandInFilesTools {
  readonly graph: () => Graph;
  /** Runs commands as one step and tells everybody. "external" is no step for undo. */
  readonly run: (
    commands: readonly CommandCall[],
    origin: 'user' | 'external',
    label?: CommandError['message'],
  ) => Refusal | undefined;
  readonly newId: () => Id;
  readonly now: () => string;
  /** Says that the status may be another one. */
  readonly onChange: () => void;
  readonly onProgress: (selection: string, files: number, bytes: number) => void;
}

const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);
const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/'));
const isIn = (path: string, folder: string): boolean =>
  path === folder || path.startsWith(`${folder}/`);
const folded = (path: string): string => path.normalize('NFC').toLowerCase();
const bytesOf = (content: string | Uint8Array): Uint8Array =>
  typeof content === 'string' ? Buffer.from(content) : content;
const isSameContent = (one: Uint8Array, other: Uint8Array): boolean =>
  Buffer.compare(one, other) === 0;
const nothing = new Uint8Array();

const standardFolders: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    ['kicad_sch', 'kicad_pcb', 'kicad_pro', 'gbr'].map((ending) => [ending, 'electronics']),
  ),
  ...Object.fromEntries(
    ['step', 'stp', 'stl', '3mf', 'fcstd', 'dxf'].map((ending) => [ending, 'mechanical']),
  ),
  ...Object.fromEntries(
    ['pdf', 'md', 'txt', 'docx', 'xlsx', 'csv'].map((ending) => [ending, 'documentation']),
  ),
};
/** Only the endings that tests use; the whole list is that of the module "resources". */
const standardFolder = (name: string): string =>
  standardFolders[name.split('.').slice(1).at(-1)?.toLowerCase() ?? ''] ?? 'assets';
const roleFor = (name: string): string =>
  standardFolder(name) === 'documentation' ? 'document' : 'original';

function refuse(code: CommandError['code'], key: string, name?: string): Refusal {
  const message = { key, ...(name !== undefined && { params: { name } }) };
  return { ok: false, error: { code, message } };
}
const gone = (path: string) => refuse('not-found', 'error.not-found.project-file', nameOf(path));
const taken = (path: string) => refuse('constraint', 'error.constraint.name-taken', nameOf(path));
const hasTwins = (name: string) => refuse('constraint', 'error.constraint.twin-names', name);
const done = <T>(result: T): { readonly ok: true; readonly result: T } => ({ ok: true, result });

/** The one rule that tests need; the others are those of the module "resources". */
function refuseWrongName(name: string, field = 'name'): Refusal | undefined {
  const character = [...name].find((one) => '<>:"|?*\\/'.includes(one));
  if (character !== undefined) {
    const code = 'path-forbidden-character';
    const message = {
      key: `error.invalid-input.${code}`,
      params: { field, name, character },
    };
    return {
      ok: false,
      error: { code: 'invalid-input', message, issues: [{ path: field, code, message }] },
    };
  }
  return isLeftOut(name, false)
    ? refuse('constraint', 'error.constraint.name-not-possible', name)
    : undefined;
}

/** Which file is it? */
interface Question {
  readonly kind: 'missing' | 'replaced';
  paths: readonly string[];
  /** What the window has been shown: the hash of each candidate. */
  shown: ReadonlyMap<string, string>;
}

interface Artifact {
  readonly id: Id;
  readonly path: string;
  readonly hash: string;
}

export class FilesOfProject implements StandInFiles {
  readonly #files = new Map<string, StoredFile>();
  readonly #folders = new Set<string>();
  readonly #questions = new Map<Id, Question>();
  /** Files that are not those of the artifact: the user has said so. */
  readonly #rejected = new Map<Id, ReadonlySet<string>>();
  readonly #selections = new Map<
    string,
    { readonly files: readonly SourceFile[]; readonly shown: FileSelection }
  >();
  /** Set while the project is open. */
  tools: StandInFilesTools | undefined;

  constructor(files: Readonly<Record<string, string>>) {
    for (const [path, content] of Object.entries(files)) {
      this.#put(path, { content: bytesOf(content), modified: '2026-12-01T08:00:00Z' });
    }
  }

  get #tools(): StandInFilesTools {
    if (!this.tools) throw new Error('The project is not open.');
    return this.tools;
  }

  #put(path: string, stored: StoredFile): void {
    this.#makeFolders(folderOf(path));
    this.#files.set(path, stored);
  }

  #makeFolders(path: string): void {
    for (let folder = path; folder.includes('/'); folder = folderOf(folder)) {
      this.#folders.add(folder);
    }
  }

  // ------------------------------------------------------------- from outside

  write(path: string, given: string | Uint8Array): void {
    const content = bytesOf(given);
    this.#put(path, { content, modified: this.tools?.now() ?? '2026-12-01T08:00:00Z' });
    const artifact = this.tools && this.#artifacts().find((one) => this.#canHave(one, path));
    if (artifact && !this.#hasTwin(path)) {
      const input = { id: artifact.id, size: content.length, hash: hashOfContent(content) };
      this.#tools.run([{ name: 'artifact.updateFromDisk', input }], 'external');
    }
    this.#tell();
  }

  saveUnnoticed(path: string, given: string | Uint8Array): void {
    this.#put(path, { content: bytesOf(given), modified: this.#tools.now() });
  }

  /** What is so now is what the window is shown. */
  #tell(): void {
    for (const question of this.#questions.values()) question.shown = this.#hashesOf(question);
    this.tools?.onChange();
  }

  #hashesOf({ paths }: Question): ReadonlyMap<string, string> {
    return new Map(
      paths.flatMap((path) => {
        const content = this.#files.get(path)?.content;
        return content ? [[path, hashOfContent(content)] as const] : [];
      }),
    );
  }

  rename(from: string, to: string): void {
    const artifacts = this.tools ? this.#artifacts() : [];
    this.#rename(from, to);
    this.#follow(artifacts, [{ from, to }], false);
    this.#tell();
  }

  #rename(from: string, to: string): void {
    for (const [path, stored] of [...this.#files]) {
      if (!isIn(path, from)) continue;
      this.#files.delete(path);
      this.#put(`${to}${path.slice(from.length)}`, stored);
    }
    for (const folder of [...this.#folders]) {
      if (!isIn(folder, from)) continue;
      this.#folders.delete(folder);
      this.#makeFolders(`${to}${folder.slice(from.length)}`);
    }
    // It is about the files, whatever they are called.
    const now = (path: string) => (isIn(path, from) ? `${to}${path.slice(from.length)}` : path);
    for (const question of this.#questions.values()) question.paths = question.paths.map(now);
    for (const [id, paths] of this.#rejected) this.#rejected.set(id, new Set([...paths].map(now)));
  }

  /** Also artifacts without a file go along with their folder, but only if the user moves it. */
  #follow(
    artifacts: readonly Artifact[],
    moves: readonly { readonly from: string; readonly to: string }[],
    withMissing: boolean,
  ): void {
    const calls = artifacts.flatMap(({ id, path }) => {
      const move = moves.find(({ from }) => isIn(path, from));
      const to = move && `${move.to}${path.slice(move.from.length)}`;
      const isMissing = to !== undefined && !this.#files.has(to);
      if (to === undefined || (isMissing && (!withMissing || path === move?.from))) return [];
      return [{ name: 'artifact.relink', input: { id, path: to } }];
    });
    if (calls.length > 0) this.#tools.run(calls, 'external');
  }

  remove(path: string): void {
    this.#remove(path);
    this.#tell();
  }

  #remove(path: string): void {
    for (const one of [...this.#files.keys()]) if (isIn(one, path)) this.#files.delete(one);
    for (const one of [...this.#folders]) if (isIn(one, path)) this.#folders.delete(one);
    // What comes to this place later is another file.
    for (const [id, paths] of this.#rejected) {
      this.#rejected.set(id, new Set([...paths].filter((one) => !isIn(one, path))));
    }
  }

  makeFolder(path: string): void {
    this.#makeFolders(path);
    this.#tell();
  }

  ask(artifact: Id, kind: 'missing' | 'replaced', paths: readonly string[]): void {
    this.#questions.set(artifact, { kind, paths, shown: new Map() });
    this.#tell();
  }

  read(path: string): string | undefined {
    const content = this.#files.get(path)?.content;
    return content && Buffer.from(content).toString();
  }

  list(): readonly string[] {
    return [...this.#files.keys()].sort();
  }

  // ---------------------------------------------------------------- how it stands

  #artifacts(): readonly Artifact[] {
    return this.#tools
      .graph()
      .objects(ARTIFACT)
      .flatMap((object) => {
        const { kind, path, hash } = propsOf(object);
        return kind === 'file' && typeof path === 'string' && typeof hash === 'string'
          ? [{ id: object.id, path, hash }]
          : [];
      });
  }

  /** The first one with this path has the file, if it is there. */
  #ownerOf(path: string): Artifact | undefined {
    if (!this.#files.has(path) || this.#hasTwin(path)) return undefined;
    return this.#artifacts().find((one) => this.#canHave(one, path));
  }

  /** Whoever was asked about the file at his place has it only if he has said so. */
  #canHave({ id, path: own, hash }: Artifact, path: string): boolean {
    if (own !== path || this.#questionOf(id)) return false;
    const content = this.#files.get(path)?.content ?? nothing;
    return !this.#rejected.get(id)?.has(path) || hashOfContent(content) === hash;
  }

  /** There is only one as long as there is a file to choose. */
  #questionOf(id: Id): Question | undefined {
    const question = this.#questions.get(id);
    return question?.paths.some((path) => this.#files.has(path)) ? question : undefined;
  }

  #hasTwin(path: string): boolean {
    return this.list().some((one) => one !== path && folded(one) === folded(path));
  }

  #shown(path: string) {
    const { content = nothing, modified = '' } = this.#files.get(path) ?? {};
    return { path, size: content.length, modified };
  }

  get status(): FileStatus {
    const artifacts = this.#artifacts();
    const unclear = artifacts.flatMap(({ id, path }): FileStatus['unclear'] => {
      if (this.#hasTwin(path)) return [{ artifact: id, kind: 'twin', candidates: [] }];
      const question = this.#questionOf(id);
      if (!question) return [];
      const { kind, paths } = question;
      const candidates = paths
        .filter((one) => this.#files.has(one))
        .map((one) => ({ ...this.#shown(one), ...(one === path && { inPlace: true }) }));
      return [{ artifact: id, kind, candidates }];
    });
    const areUnclear = new Set(unclear.map(({ artifact }) => artifact));
    const inQuestion = artifacts.filter(({ id }) => this.#questionOf(id));
    return {
      scanning: false,
      watching: true,
      folders: [...this.#folders].sort(compareText),
      missing: artifacts
        .filter(({ id, path }) => !areUnclear.has(id) && this.#ownerOf(path)?.id !== id)
        .map(({ id }) => id)
        .sort(compareText),
      unclear: unclear.sort((a, b) => compareText(a.artifact, b.artifact)),
      unregistered: this.list()
        .filter((path) => !this.#ownerOf(path) && !inQuestion.some((one) => one.path === path))
        .map((path) => ({
          ...this.#shown(path),
          ...(this.#hasTwin(path) && { problem: 'twin' as const }),
        })),
    };
  }

  get findings(): readonly Finding[] {
    const { missing, unclear } = this.status;
    const about = (rule: string, id: Id): readonly Finding[] => {
      const artifact = this.#tools.graph().object(id);
      const path = artifact && propsOf(artifact)['path'];
      if (!artifact || typeof path !== 'string') return [];
      const message = {
        key: `finding.${rule}`,
        params: { name: titleOf(artifact) ?? '', path },
      };
      return [{ rule: `resources.${rule}`, severity: 'warning', objects: [id], message }];
    };
    return [
      ...missing.flatMap((id) => about('file-missing', id)),
      ...unclear.flatMap(({ artifact }) => about('file-unclear', artifact)),
    ];
  }

  // --------------------------------------------------------------------- the calls

  select(files: readonly SourceFile[]): FileSelection {
    const isHidden = ({ name }: SourceFile) => name.split('/').some((one) => isLeftOut(one, false));
    const possible = files.filter((one) => !isHidden(one));
    const isWrong = ({ name }: SourceFile) =>
      name.split('/').some((one) => /[<>:"|?*\\]/.test(one));
    const good = possible.filter((one) => !isWrong(one));
    const tops = new Set(files.map(({ name }) => name.split('/')[0] ?? ''));
    const [top = ''] = tops;
    const isFolder = tops.size === 1 && files.every(({ name }) => name.includes('/'));
    const shown: FileSelection = {
      token: this.#tools.newId(),
      files: good.length,
      bytes: good.reduce((sum, { content }) => sum + bytesOf(content).length, 0),
      skipped: files.length - possible.length,
      rejected: possible.filter(isWrong).map(({ name }) => ({ name, reason: 'name' as const })),
      ...(isFolder && { folder: top }),
      byType: ['electronics', 'mechanical', 'documentation', 'assets'].flatMap((folder) => {
        const count = good.filter(({ name }) => standardFolder(nameOf(name)) === folder).length;
        return count > 0 ? [{ folder, files: count }] : [];
      }),
    };
    this.#selections.set(shown.token, { files: good, shown });
    return shown;
  }

  cancel({ selection }: Params<'files.cancel'>): Outcome<null> {
    this.#selections.delete(selection);
    return done(null);
  }

  #freePath(wanted: string): string {
    const isTaken = (path: string) => this.#isTaken(path);
    if (!isTaken(wanted)) return wanted;
    const name = nameOf(wanted);
    const dot = name.lastIndexOf('.') > 0 ? name.lastIndexOf('.') : name.length;
    for (let number = 2; ; number++) {
      const next = `${folderOf(wanted)}/${name.slice(0, dot)}-${String(number)}${name.slice(dot)}`;
      if (!isTaken(next)) return next;
    }
  }

  #isTaken(path: string): boolean {
    return [...this.#files.keys(), ...this.#folders].some((one) => folded(one) === folded(path));
  }

  add(
    params: Params<'files.add'>,
    trash: (path: string) => void,
  ): Outcome<MethodMap['files.add']['result']> {
    const { selection: token, placement, sameName, linkTo, role } = params;
    const names = typeof placement === 'object' ? placement.folder.split('/') : [];
    for (const name of names) {
      const wrong = refuseWrongName(name, 'folder');
      if (wrong) return wrong;
    }
    const held = this.#selections.get(token);
    if (!held) return refuse('not-found', 'error.not-found.selection');
    if (linkTo !== undefined && !this.#tools.graph().object(linkTo)) {
      return refuse('not-found', 'error.not-found.object');
    }
    const goal = ({ name }: SourceFile): string => {
      if (typeof placement === 'object') return `${placement.folder}/${name}`;
      return placement === 'keep-folder' && name.includes('/')
        ? `files/${name}`
        : `files/${standardFolder(nameOf(name))}/${nameOf(name)}`;
    };
    const conflicts = held.files.flatMap((one) => {
      const there = this.#files.get(goal(one));
      return there && !isSameContent(there.content, bytesOf(one.content)) ? [goal(one)] : [];
    });
    if (conflicts.length > 0 && !sameName) {
      return done({ added: [], replaced: [], skipped: [], conflicts });
    }
    const added: Id[] = [];
    const replaced: Id[] = [];
    const skipped: { name: string; reason: 'name' | 'already-there' }[] = held.shown.rejected.map(
      ({ name }) => ({ name, reason: 'name' }),
    );
    const late: CommandCall[] = [];
    const wanted: CommandCall[] = [];
    const linked: (readonly [Id, string])[] = [];
    let [files, bytes] = [0, 0];
    for (const one of held.files) {
      const { name } = one;
      const content = bytesOf(one.content);
      const size = content.length;
      const hash = hashOfContent(content);
      const owner = this.#ownerOf(goal(one));
      const back = this.#artifacts().find(
        (artifact) => artifact.path === goal(one) && artifact.hash === hash,
      );
      const there = this.#files.get(goal(one));
      const isSame = there !== undefined && isSameContent(there.content, content);
      const path =
        there && !isSame && sameName === 'keep-both' ? this.#freePath(goal(one)) : goal(one);
      if (there && !isSame && sameName === 'replace') trash(path);
      if (!isSame) this.#put(path, { content, modified: this.#tools.now() });
      files += 1;
      bytes += size;
      this.#tools.onProgress(token, files, bytes);
      if (isSame && owner) {
        skipped.push({ name, reason: 'already-there' });
        linked.push([owner.id, path]);
      } else if (!there && back) {
        replaced.push(back.id);
        linked.push([back.id, path]);
      } else if (owner && sameName === 'replace') {
        late.push({ name: 'artifact.relink', input: { id: owner.id, path, size, hash } });
        replaced.push(owner.id);
        linked.push([owner.id, path]);
      } else {
        const id = this.#tools.newId();
        wanted.push({ name: 'artifact.register', input: { id, path, size, hash } });
        added.push(id);
        linked.push([id, path]);
      }
    }
    if (late.length > 0) this.#tools.run(late, 'external');
    wanted.push(...this.#linkCalls(linked, { linkTo, role }));
    const refusal =
      wanted.length > 0 && this.#tools.run(wanted, 'user', addLabel(added.length, held));
    this.#selections.delete(token);
    this.#tell();
    return refusal || done({ added, replaced, skipped, conflicts: [] });
  }

  #linkCalls(
    files: readonly (readonly [Id, string])[],
    { linkTo, role }: { linkTo?: Id | undefined; role?: string | undefined },
  ): readonly CommandCall[] {
    if (linkTo === undefined) return [];
    const graph = this.#tools.graph();
    const isNew = (id: Id) =>
      !graph.linksOf(id, { type: HAS_FILE }).some(({ source }) => source === linkTo);
    return files
      .filter(([id]) => isNew(id))
      .map(([target, path]) => ({
        name: 'link.create',
        input: { type: HAS_FILE, source: linkTo, target, props: { role: role ?? roleFor(path) } },
      }));
  }

  register({
    paths,
    linkTo,
    role,
  }: Params<'files.register'>): Outcome<MethodMap['files.register']['result']> {
    const free = this.status.unregistered.map(({ path }) => path);
    const missing = paths.find((path) => !free.includes(path));
    if (missing !== undefined) return gone(missing);
    const twin = paths.find((path) => this.#hasTwin(path));
    if (twin !== undefined) return hasTwins(nameOf(twin));
    const made = paths.map((path) => [this.#tools.newId(), path] as const);
    const calls = made.map(([id, path]) => {
      const content = this.#files.get(path)?.content ?? nothing;
      return {
        name: 'artifact.register',
        input: { id, path, size: content.length, hash: hashOfContent(content) },
      };
    });
    const refusal = this.#tools.run(
      [...calls, ...this.#linkCalls(made, { linkTo, role })],
      'user',
      addLabel(made.length, { files: made.map(([, path]) => ({ name: path, content: '' })) }),
    );
    // For the artifacts that were asked about these files, they are out of the question.
    for (const [id, question] of [...this.#questions]) {
      this.#reject(
        id,
        question.paths.filter((path) => paths.includes(path)),
      );
      question.paths = question.paths.filter((path) => !paths.includes(path));
      if (question.paths.length === 0) this.#questions.delete(id);
    }
    this.#tell();
    return refusal ?? done({ added: made.map(([id]) => id) });
  }

  #reject(id: Id, paths: readonly string[]): void {
    this.#rejected.set(id, new Set([...(this.#rejected.get(id) ?? []), ...paths]));
  }

  create({ folder, name }: Params<'files.create'>): Outcome<{ readonly id: Id }> {
    const wrong = refuseWrongName(name);
    if (wrong) return wrong;
    const path = `${folder}/${name}`;
    if (this.#isTaken(path)) return taken(path);
    this.#put(path, { content: nothing, modified: this.#tools.now() });
    const id = this.#tools.newId();
    const input = { id, path, size: 0, hash: hashOfContent('') };
    const refusal = this.#tools.run([{ name: 'artifact.register', input }], 'user');
    this.#tell();
    return refusal ?? done({ id });
  }

  createFolder({ path }: Params<'files.createFolder'>): Outcome<null> {
    if (this.#isTaken(path)) return taken(path);
    this.makeFolder(path);
    return done(null);
  }

  move(moves: readonly { readonly from: string; readonly to: string }[]): Outcome<null> {
    const real = moves.filter(({ from, to }) => from !== to);
    for (const { from, to } of real) {
      const wrong = refuseWrongName(nameOf(to));
      if (wrong) return wrong;
      if (!this.#files.has(from) && !this.#folders.has(from)) return gone(from);
      if (isIn(folderOf(to), from)) {
        return refuse('constraint', 'error.constraint.folder-into-itself', nameOf(from));
      }
      if (folded(from) !== folded(to) && this.#isTaken(to)) return taken(to);
    }
    const artifacts = this.#artifacts();
    for (const { from, to } of real) this.#rename(from, to);
    this.#follow(artifacts, real, true);
    this.#tell();
    return done(null);
  }

  /** What these paths mean, or that one of them is gone. */
  previewDelete({ paths }: Params<'files.previewDelete'>) {
    const missing = paths.find((path) => !this.#files.has(path) && !this.#folders.has(path));
    if (missing !== undefined) return gone(missing);
    const files = this.list().filter((one) => paths.some((path) => isIn(one, path)));
    const artifacts = this.#artifacts()
      .filter(({ id, path }) =>
        this.#ownerOf(path)?.id === id
          ? files.includes(path)
          : paths.some((one) => path !== one && isIn(path, one)),
      )
      .map(({ id }) => id)
      .sort();
    const graph = this.#tools.graph();
    const links = new Set(artifacts.flatMap((id) => graph.linksOf(id).map((link) => link.id)));
    return done({ files: files.length, artifacts, links: links.size });
  }

  delete(
    params: Params<'files.delete'>,
    trash: (path: string) => void,
  ): Outcome<{ readonly links: number }> {
    const meant = this.previewDelete(params);
    if (!meant.ok) return meant;
    for (const path of params.paths) {
      trash(path);
      this.#remove(path);
    }
    const { artifacts: ids, links } = meant.result;
    const refusal =
      ids.length > 0 && this.#tools.run([{ name: 'object.delete', input: { ids } }], 'user');
    this.#tell();
    return refusal || done({ links });
  }

  resolve({ artifact, choice }: Params<'files.resolve'>): Outcome<null> {
    const own = this.#artifacts().find(({ id }) => id === artifact);
    if (own && this.#hasTwin(own.path)) return hasTwins(nameOf(own.path));
    const question = this.#questionOf(artifact);
    const changed = refuse('conflict', 'error.conflict.file-changed');
    if (!own || !question) return changed;
    // The answer is about what the window was shown.
    const { shown } = question;
    const now = this.#hashesOf(question);
    const isStill = (path: string) => now.has(path) && now.get(path) === shown.get(path);
    const isAsShown =
      choice === 'none'
        ? now.size === shown.size && [...now.keys()].every(isStill)
        : isStill(choice.path);
    if (!isAsShown) {
      this.#tell();
      return changed;
    }
    this.#questions.delete(artifact);
    if (choice === 'none') this.#reject(artifact, [...now.keys()]);
    else {
      const { path } = choice;
      const content = this.#files.get(path)?.content ?? nothing;
      const input = { id: artifact, size: content.length, hash: hashOfContent(content) };
      this.#tools.run(
        [
          path === own.path
            ? { name: 'artifact.updateFromDisk', input }
            : { name: 'artifact.relink', input: { ...input, path } },
        ],
        'external',
      );
    }
    this.#tell();
    return done(null);
  }

  /** Where the file of an artifact is, or what lies at a path. */
  pathOf(wanted: { readonly id: Id } | { readonly path: string }): Outcome<string> {
    if ('path' in wanted) {
      const { path } = wanted;
      const isThere = path === 'files' || this.#files.has(path) || this.#folders.has(path);
      return isThere ? done(path) : gone(path);
    }
    const artifact = this.#artifacts().find(({ id }) => id === wanted.id);
    if (!this.#tools.graph().object(wanted.id)) {
      return refuse('not-found', 'error.not-found.object');
    }
    if (!artifact) return refuse('constraint', 'error.constraint.not-a-file');
    return this.#ownerOf(artifact.path)?.id === wanted.id
      ? done(artifact.path)
      : gone(artifact.path);
  }

  part({
    id,
    offset = 0,
    length = MOST_IN_A_PART,
  }: Params<'files.read'>): Outcome<MethodMap['files.read']['result']> {
    const path = this.pathOf({ id });
    if (!path.ok) return path;
    const { content = nothing, modified = '' } = this.#files.get(path.result) ?? {};
    const all = Buffer.from(content);
    const end = offset + Math.min(length, MOST_IN_A_PART);
    return done({
      data: all.subarray(offset, end).toString('base64'),
      size: all.length,
      stamp: `${String(all.length)}-${modified}-${hashOfContent(content).slice(7, 15)}`,
      end: end >= all.length,
    });
  }
}

const MOST_IN_A_PART = 512 * 1024;

function addLabel(
  count: number,
  { files }: { readonly files: readonly SourceFile[] },
): CommandError['message'] {
  if (count === 0) return { key: 'command.link.create', params: { count: files.length } };
  const params = count > 1 ? { count } : { name: nameOf(files[0]?.name ?? '') };
  return { key: 'command.artifact.register', params };
}
