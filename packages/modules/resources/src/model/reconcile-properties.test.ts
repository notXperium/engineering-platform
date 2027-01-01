// The laws of the comparison (05-teststrategie.md, section 3) for any order of
// what programs and people do with files, on a disk that is only thought of.
// The disk keeps account of which file has come out of which; that is what the
// decisions are held against.
//
// More sequences, by hand: FILES_RUNS=20000 FILES_SEED=1 pnpm vitest run <this file>

import type { Id } from '@platform/core/model';
import {
  createMemoryFiles,
  fixedId,
  hashOfContent,
  ImaginaryDisk,
  type FileLine,
} from '@platform/testing';
import { filesValueOf } from '@platform/testing/files-contract';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  afterRegistering,
  chooseFile,
  endingOfPath,
  fileStatus,
  nameOfPath,
  pathFault,
  reconcile,
  rejectFiles,
  type Doubt,
  type FileState,
  type FilesMemory,
  type FoundFile,
  type KnownFile,
  type Question,
  type Reconciled,
} from './index.ts';

const LONG = process.env['FILES_RUNS'] !== undefined;
const RUNS = Number(process.env['FILES_RUNS'] ?? 3000);
const SEED = process.env['FILES_SEED'];

const PROJECT = '/computer/project';
const EMPTY = hashOfContent('');
const onDisk = (path: string): string => `${PROJECT}/${path}`;

/** What the port gives, as far as it succeeds. */
type Opened = Awaited<ReturnType<ReturnType<typeof createMemoryFiles>['open']>>;
type WorkFolder = Extract<Opened, { readonly ok: true }>['value'];

// ------------------------------------------------------------------ what happens

const folders = ['files', 'files/a', 'files/b', 'files/b/deep'] as const;
const names = [
  'case.step',
  'case-2.step',
  'Case.step',
  'lid.step',
  'plan.pdf',
  'plan-b.pdf',
  'case.pdf',
  // Windows keeps it for itself, so it cannot be added.
  'aux.step',
] as const;

/** Numbers stand for files; which ones depends on what is there by then. */
type Step =
  | { readonly kind: 'create'; readonly path: string; readonly text: 'new' | 'empty' | 'known' }
  | { readonly kind: 'edit' | 'save' | 'delete' | 'begin'; readonly file: number }
  | { readonly kind: 'rename' | 'move' | 'copy'; readonly file: number; readonly path: string }
  | { readonly kind: 'folder'; readonly folder: string; readonly to: string }
  /** Renamed, and at the old name a new file; then perhaps the renamed one is saved. */
  | {
      readonly kind: 'swap';
      readonly file: number;
      readonly path: string;
      readonly then: 'nothing' | 'edit' | 'save';
    }
  /**
   * Two artifacts come to have the same path: the other file is put in the place of this
   * one, goes, a new one comes there that is not its own, and what it had turns up elsewhere.
   */
  | {
      readonly kind: 'crowd';
      readonly file: number;
      readonly other: number;
      readonly path: string;
    }
  | { readonly kind: 'run' | 'restart' | 'forget' }
  | { readonly kind: 'add'; readonly file: number }
  | { readonly kind: 'answer'; readonly question: number; readonly copyToo: boolean }
  | { readonly kind: 'take out' | 'bring back'; readonly artifact: number };

const file = fc.nat(40);
const path = fc
  .tuple(fc.constantFrom(...folders), fc.constantFrom(...names))
  .map(([folder, name]) => `${folder}/${name}`);
const only = <T extends string>(...kinds: T[]) => fc.constantFrom(...kinds);

const step: fc.Arbitrary<Step> = fc.oneof(
  {
    weight: 4,
    arbitrary: fc.record({
      kind: only('create'),
      path,
      text: only('new', 'new', 'empty', 'known'),
    }),
  },
  { weight: 5, arbitrary: fc.record({ kind: only('edit', 'save', 'delete'), file }) },
  { weight: 1, arbitrary: fc.record({ kind: only('begin'), file }) },
  { weight: 7, arbitrary: fc.record({ kind: only('rename', 'move', 'copy'), file, path }) },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: only('folder'),
      folder: only('files/a', 'files/b', 'files/b/deep', 'files/c'),
      to: only('files/a', 'files/c', 'files/b/new'),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.record({ kind: only('swap'), file, path, then: only('nothing', 'edit', 'save') }),
  },
  { weight: 1, arbitrary: fc.record({ kind: only('crowd'), file, other: file, path }) },
  { weight: 7, arbitrary: fc.record({ kind: only('run') }) },
  { weight: 1, arbitrary: fc.record({ kind: only('restart', 'run', 'run', 'forget') }) },
  { weight: 4, arbitrary: fc.record({ kind: only('add'), file }) },
  {
    weight: 3,
    arbitrary: fc.record({ kind: only('answer'), question: file, copyToo: fc.boolean() }),
  },
  { weight: 1, arbitrary: fc.record({ kind: only('take out', 'bring back'), artifact: file }) },
);

/** What the sequences have to reach, each at least twenty times. */
const often = [
  'result: present',
  'result: moved',
  'special: moved, by the name among equal files (rule 2a)',
  'special: moved to the place of another artifact',
  'special: moved by its identifier, with an equal file beside it',
  'special: has moved, and the next artifact with this path is asked',
  'special: a rejected file has another name',
  'result: asked, replaced',
  'doubt: content-elsewhere',
  'doubt: id-elsewhere',
  'doubt: new-in-place',
  'doubt: fits-another',
  'doubt: came-from-elsewhere',
  'doubt: another-is-new',
  'asked only because of: content-elsewhere',
  'asked only because of: another-is-new',
  'result: changed',
  'result: asked, missing',
  'result: missing',
  'result: asked, twin',
  'result: unfinished',
  'not added',
  'not added: name',
  'not added: twin',
  'added',
  'answered: this one',
  'answered: none of these',
  'without a memory',
  'renamed, a new file at the old name, and the renamed one saved',
];

// ------------------------------------------------------------------- the account

interface Artifact {
  readonly known: KnownFile;
  /** The file that is really its own. undefined if the user has said that it has none. */
  readonly own: FileLine | undefined;
  /** At which number of the account it last had its file. */
  readonly last: number;
}

type Seen = ReadonlyMap<
  string,
  { readonly line: FileLine; readonly fileId: string; readonly hash: string | undefined }
>;

const counts = new Map<string, number>();
const count = (what: string, times = 1): void => {
  counts.set(what, (counts.get(what) ?? 0) + times);
};

interface Beginning {
  /** After each single change the application looks, as it does while it is open. */
  readonly isOpen?: boolean;
  readonly seesCapitals: boolean;
  readonly namesFiles: boolean;
  readonly paths: readonly string[];
}

class World {
  readonly disk: ImaginaryDisk;
  readonly #artifacts = new Map<Id, Artifact>();
  readonly #gone: Artifact[] = [];
  /** What lay where, in each run. */
  readonly #account: Seen[] = [];
  #folder: WorkFolder;
  #last: Reconciled | undefined;
  /** For each artifact the files that are not its own, as the user has said, and where they were. */
  readonly #rejected = new Map<
    Id,
    Map<
      FileLine,
      { readonly path: string; readonly fileId: string; readonly hash?: string | undefined }
    >
  >();
  /** Those that had no file in the last run, or that were asked about with good reason. */
  #lost: ReadonlySet<Id> = new Set();
  #number = 0;
  #texts: string[] = [];
  #isOpen = false;
  /** The memory was lost after the last run. */
  #hasForgotten = false;

  /** In which folders something may have changed since the last run. */
  readonly #hints = new Set<string>();

  private constructor(disk: ImaginaryDisk, folder: WorkFolder) {
    this.disk = disk;
    this.#folder = folder;
  }

  /** With some files that are in the model already. */
  static async begin({ paths, isOpen = false, ...options }: Beginning): Promise<World> {
    const disk = new ImaginaryDisk({ ...options, pace: 1000 });
    const world = new World(disk, filesValueOf(await createMemoryFiles(disk).open(PROJECT)));
    await world.#watch();
    for (const [index, path] of paths.entries()) {
      // Some files are equal, as data sheets are that lie in two places.
      await world.do({ kind: 'create', path, text: index % 3 === 2 ? 'known' : 'new' });
    }
    await world.run();
    for (const number of paths.keys()) await world.do({ kind: 'add', file: number });
    world.#isOpen = isOpen;
    return world;
  }

  /** The paths of all files, as they are on the disk. */
  get files(): readonly string[] {
    return this.disk.filesBelow(onDisk('files')).map((place) => place.slice(PROJECT.length + 1));
  }

  #pick(number: number): string | undefined {
    const files = this.files;
    return files[number % Math.max(1, files.length)];
  }

  #newText(): string {
    const text = `content ${String(++this.#number)}`;
    this.#texts.push(text);
    return text;
  }

  /** After one change. */
  async #passes(): Promise<void> {
    if (this.#isOpen) await this.run();
  }

  async do(step: Step): Promise<void> {
    const { disk } = this;
    switch (step.kind) {
      case 'create': {
        if (disk.kindOf(onDisk(step.path)) !== undefined) return;
        const known = this.#texts[this.#number % Math.max(1, this.#texts.length)];
        const text = { new: this.#newText(), empty: '', known: known ?? '' }[step.text];
        disk.write(onDisk(step.path), text);
        await this.#passes();
        return;
      }
      case 'edit':
      case 'save':
      case 'begin':
      case 'delete': {
        const at = this.#pick(step.file);
        if (at === undefined) return;
        if (step.kind === 'delete') disk.remove(onDisk(at));
        else if (step.kind === 'save') disk.saveSafely(onDisk(at), this.#newText());
        else disk.write(onDisk(at), this.#newText(), step.kind === 'begin');
        await this.#passes();
        return;
      }
      case 'rename':
      case 'move':
      case 'copy': {
        const at = this.#pick(step.file);
        if (at === undefined) return;
        const folder = at.slice(0, at.lastIndexOf('/'));
        const to = {
          rename: `${folder}/${nameOfPath(step.path)}`,
          move: `${step.path.slice(0, step.path.lastIndexOf('/'))}/${nameOfPath(at)}`,
          copy: step.path,
        }[step.kind];
        this.#bring(step.kind === 'copy' ? 'copy' : 'rename', at, to);
        await this.#passes();
        return;
      }
      case 'folder':
        if (
          disk.kindOf(onDisk(step.folder)) === 'folder' &&
          disk.kindOf(onDisk(step.to)) === undefined &&
          !step.to.startsWith(`${step.folder}/`)
        ) {
          disk.makeFolder(onDisk(step.to.slice(0, step.to.lastIndexOf('/'))));
          disk.rename(onDisk(step.folder), onDisk(step.to));
          await this.#passes();
        }
        return;
      case 'swap': {
        const at = this.#pick(step.file);
        if (at === undefined || !this.#bring('rename', at, step.path)) return;
        await this.#passes();
        if (disk.kindOf(onDisk(at)) !== undefined) return;
        disk.write(onDisk(at), this.#newText());
        await this.#passes();
        if (step.then === 'edit') disk.write(onDisk(step.path), this.#newText());
        if (step.then === 'save') {
          disk.saveSafely(onDisk(step.path), this.#newText());
          count('renamed, a new file at the old name, and the renamed one saved');
        }
        await this.#passes();
        return;
      }
      case 'crowd':
        await this.#crowd(step.file, step.other, step.path);
        return;
      case 'run':
        for (const place of this.files) {
          // What was begun some time ago is done by now, but not always.
          const isLong = this.#number % 3 > 0;
          if (isLong && disk.file(onDisk(place))?.isBeingWritten) disk.finish(onDisk(place));
        }
        await this.run();
        return;
      case 'restart':
        await this.#reopen();
        await this.run();
        return;
      case 'forget':
        if (disk.kindOf(`${PROJECT}/.platform`)) disk.remove(`${PROJECT}/.platform`);
        await this.#reopen();
        this.#hasForgotten = true;
        // What was answered is forgotten as well.
        this.#rejected.clear();
        await this.run();
        this.#hasForgotten = false;
        return;
      case 'add':
        await this.#add(step.file);
        return;
      case 'answer': {
        const open = this.#last?.questions.filter(({ candidates }) => candidates.length > 0) ?? [];
        const question = open[step.question % Math.max(1, open.length)];
        if (question) await this.#answer(question, step.copyToo);
        return;
      }
      case 'take out': {
        const artifact = [...this.#artifacts.values()][step.artifact % this.#artifacts.size];
        if (!artifact) return;
        this.#artifacts.delete(artifact.known.id);
        this.#gone.push(artifact);
        return;
      }
      case 'bring back': {
        const artifact = this.#gone.pop();
        if (artifact) this.#artifacts.set(artifact.known.id, artifact);
        return;
      }
    }
  }

  #bring(how: 'rename' | 'copy', from: string, to: string): boolean {
    if (from === to || this.disk.kindOf(onDisk(to)) === 'folder') return false;
    if (how === 'copy' && this.disk.file(onDisk(to)) === this.disk.file(onDisk(from))) return false;
    this.disk[how](onDisk(from), onDisk(to));
    return true;
  }

  async #reopen(): Promise<void> {
    await this.#folder.close();
    this.#folder = filesValueOf(await createMemoryFiles(this.disk).open(PROJECT));
    await this.#watch();
  }

  async #watch(): Promise<void> {
    await this.#folder.watch((folders) => {
      for (const folder of folders) this.#hints.add(folder);
    });
  }

  // ------------------------------------------------------------ what the user says

  async #add(number: number): Promise<void> {
    if (!this.#last) return;
    const open = this.#last.unregistered.filter(({ problem }) => !problem);
    const found = open[number % Math.max(1, open.length)]?.file;
    if (found?.hash === undefined) return;
    const line = this.disk.file(onDisk(found.path))?.line;
    // Only what the last run has seen, and nothing that a user knows to be something else.
    if (!line || this.#account.at(-1)?.get(found.path)?.line !== line) return;
    if (this.#ownersOf(line).length > 0) return;
    const { path, size, hash } = found;
    const id = fixedId(1000 - ((++this.#number * 7) % 900));
    if (this.#artifacts.has(id) || this.#gone.some(({ known }) => known.id === id)) return;
    const memory = afterRegistering(this.#last, [path]);
    for (const { artifact, candidates } of this.#last.questions) {
      if (candidates.some((one) => one.file.path === path)) this.#reject(artifact.id, [path]);
    }
    filesValueOf(await this.#folder.remember(memory));
    const known = { id, title: nameOfPath(path), path, size, hash };
    this.#artifacts.set(id, { known, own: line, last: this.#account.length - 1 });
    count('added');
    await this.run();
  }

  /** Everything that is there gets an artifact, as after a folder was added. */
  async addAll(): Promise<void> {
    await this.run();
    const { unregistered = [] } = this.#last ?? {};
    for (const [index, { file, problem }] of unregistered.entries()) {
      const { path, size, hash } = file;
      const line = this.#account.at(-1)?.get(path)?.line;
      if (hash === undefined || problem) continue;
      const known = { id: fixedId(5000 + index), title: nameOfPath(path), path, size, hash };
      this.#artifacts.set(known.id, { known, own: line, last: this.#account.length - 1 });
    }
    await this.run();
  }

  #reject(id: Id, paths: readonly string[]): void {
    const rejected = new Map(this.#rejected.get(id));
    for (const path of paths) {
      const file = this.#account.at(-1)?.get(path);
      if (file) rejected.set(file.line, { path, fileId: file.fileId, hash: file.hash });
    }
    this.#rejected.set(id, rejected);
  }

  /** Follows the rejected files to where they are now. */
  #follow(): void {
    const now = [...(this.#account.at(-1) ?? [])];
    for (const [id, rejected] of this.#rejected) {
      // It is forgotten when the artifact is out of the model.
      if (!this.#artifacts.has(id)) this.#rejected.delete(id);
      for (const [line, last] of [...rejected]) {
        const place = now.find(([, file]) => file.line === line);
        if (!place) continue;
        const [path, { fileId, hash }] = place;
        const isSame = this.disk.namesFiles
          ? fileId === last.fileId
          : hash !== undefined && hash === last.hash && hash !== EMPTY;
        if (path !== last.path && isSame) count('special: a rejected file has another name');
        if (path === last.path || isSame) {
          rejected.set(line, { path, fileId, hash: hash ?? last.hash });
        }
        // Saved as another file and renamed between two runs: nothing is left to know it by.
        else rejected.delete(line);
      }
    }
  }

  #ownersOf(line: FileLine | undefined): readonly Artifact[] {
    return [...this.#artifacts.values()].filter(({ own }) => own !== undefined && own === line);
  }

  async #crowd(file: number, other: number, path: string): Promise<void> {
    const { disk } = this;
    const [at, from] = [this.#pick(file), this.#pick(other)];
    if (at === undefined || from === undefined || at === from) return;
    const ownerAt = (place: string) => this.#ownersOf(disk.file(onDisk(place))?.line)[0];
    const moves = ownerAt(from);
    const text = disk.text(onDisk(from));
    if (!ownerAt(at) || !moves || text === undefined || !this.#bring('rename', from, at)) return;
    await this.run();
    disk.remove(onDisk(at));
    await this.run();
    disk.write(onDisk(at), this.#newText());
    await this.run();
    const question = this.#last?.questions.find(({ artifact: { id } }) => id === moves.known.id);
    if (question?.kind !== 'replaced') return;
    await this.#answer(question, false);
    if (disk.kindOf(onDisk(path)) === undefined) disk.write(onDisk(path), text);
  }

  async #answer(question: Question, copyToo: boolean): Promise<void> {
    if (!this.#last) return;
    const artifact = this.#artifacts.get(question.artifact.id);
    if (!artifact) return;
    const lines = question.candidates.map(({ file: { path, hash } }) => ({
      path,
      hash,
      line: this.#account.at(-1)?.get(path)?.line,
    }));
    const isCopy = (hash: string | undefined) => copyToo && hash === artifact.known.hash;
    const right =
      lines.find(({ line }) => artifact.own !== undefined && line === artifact.own) ??
      lines.find(({ line, hash }) => isCopy(hash) && this.#ownersOf(line).length === 0);
    const { id } = artifact.known;
    if (right) {
      const answered = chooseFile(this.#last, id, right.path);
      if (!answered) throw new Error('A candidate cannot be chosen');
      // Two artifacts can come from one file, if one of them was out of the model for a while.
      // By this answer the file is no longer that of the other one.
      for (const other of this.#ownersOf(right.line)) {
        this.#artifacts.set(other.known.id, { ...other, own: undefined });
      }
      this.#enter(answered.lateEntry.commands, () => right.line);
      filesValueOf(await this.#folder.remember(answered.memory));
      this.#lost = new Set([...this.#lost].filter((lost) => lost !== id));
      this.#rejected.delete(id);
      count('answered: this one');
    } else {
      const memory = rejectFiles(this.#last, id);
      if (!memory) throw new Error('The candidates cannot be rejected');
      filesValueOf(await this.#folder.remember(memory));
      this.#reject(
        id,
        lines.map(({ path }) => path),
      );
      count('answered: none of these');
    }
    await this.run();
  }

  #enter(
    commands: Reconciled['lateEntry']['commands'],
    ownOf: (artifact: Artifact) => FileLine | undefined,
  ): void {
    for (const { input } of commands) {
      const artifact = this.#artifacts.get(input.id);
      if (!artifact) throw new Error('A command for nobody');
      const known = { ...artifact.known, ...input };
      this.#artifacts.set(input.id, {
        known: { ...known, title: nameOfPath(known.path) },
        own: ownOf(artifact),
        last: this.#account.length - 1,
      });
    }
  }

  // ---------------------------------------------------------------------- one run

  get #known(): readonly KnownFile[] {
    return [...this.#artifacts.values()].map(({ known }) => known);
  }

  async run(): Promise<void> {
    const memory = filesValueOf(await this.#folder.remembered());
    // Time enough for every hint. Whoever reads only what they name knows as much as whoever
    // reads everything.
    this.disk.wait(1500);
    const some = filesValueOf(await this.#folder.read([...this.#hints]));
    const found = filesValueOf(await this.#folder.read());
    expect(some).toEqual(found);
    this.#hints.clear();
    const isFinished = (path: string) =>
      found.files.some((one) => one.path === path && one.hash !== undefined);
    this.#account.push(
      new Map(
        this.files.map((path) => {
          const file = this.disk.file(onDisk(path));
          if (!file) throw new Error('A file without an account');
          const { hash } = found.files.find((one) => one.path === path) ?? {};
          return [path, { line: file.line, fileId: file.fileId, hash }];
        }),
      ),
    );
    const result = reconcile(this.#known, found.files, memory);
    this.#checkOrder(found.files, memory, result);
    this.#checkOwners(result);
    this.#follow();
    this.#checkRejected(result);
    this.#judge(result, memory, isFinished);

    const before = new Map(this.#artifacts);
    this.#enter(result.lateEntry.commands, ({ known: { id } }) => {
      const { path } = result.files.find((one) => one.id === id) ?? {};
      return this.#account.at(-1)?.get(path ?? '')?.line;
    });
    for (const { id, state, path } of result.files) {
      const artifact = this.#artifacts.get(id);
      if (artifact && path !== undefined && state !== 'unfinished') {
        this.#artifacts.set(id, {
          ...artifact,
          own: this.#account.at(-1)?.get(path)?.line,
          last: this.#account.length - 1,
        });
        expect(artifact.known.title).toBe(nameOfPath(path));
      }
    }
    expect(before.size).toBe(this.#artifacts.size);
    filesValueOf(await this.#folder.remember(result.memory));
    const isCertain = (doubt: Doubt) => doubt !== 'another-is-new';
    this.#lost = new Set([
      ...result.files.filter(({ state }) => state === 'missing').map(({ id }) => id),
      ...result.questions
        .filter(({ kind, doubts }) => kind === 'missing' || doubts.some(isCertain))
        .map(({ artifact: { id } }) => id),
    ]);
    this.#last = await this.#checkPersistence(result, found.folders);
  }

  /** No result depends on the order in which files and artifacts come. */
  #checkOrder(found: readonly FoundFile[], memory: FilesMemory, result: Reconciled): void {
    const turned = reconcile(this.#known.toReversed(), found.toReversed(), memory);
    expect(turned).toEqual(result);
  }

  /** Each file belongs to one artifact at most. */
  #checkOwners({ files }: Reconciled): void {
    const taken = files.flatMap(({ path }) => path ?? []);
    expect(new Set(taken).size).toBe(taken.length);
  }

  /**
   * What the user has rejected is neither given to the artifact nor offered
   * again, and nothing ever is that the model would refuse.
   */
  #checkRejected({ files, questions }: Reconciled): void {
    const isRejected = (id: Id, path: string): boolean => {
      const line = this.#account.at(-1)?.get(path)?.line;
      return line !== undefined && this.#rejected.get(id)?.has(line) === true;
    };
    for (const { artifact, candidates } of questions) {
      const paths = candidates.map(({ file: { path } }) => path);
      expect(paths.length).toBeLessThanOrEqual(5);
      expect(paths.filter((path) => isRejected(artifact.id, path))).toEqual([]);
      expect(paths.filter(pathFault)).toEqual([]);
    }
    for (const { id, state, path } of files) {
      if (path === undefined || state === 'unfinished') continue;
      // The content that it had, back at its place, is its own again (rule 1).
      if (state !== 'present') expect([path, isRejected(id, path)]).toEqual([path, false]);
      expect(pathFault(path)).toBeUndefined();
      this.#rejected.delete(id);
    }
  }

  /**
   * What is entered gives nothing new in the next run, and an open question
   * stays the same, also after a restart.
   */
  async #checkPersistence(result: Reconciled, folders: readonly string[]): Promise<Reconciled> {
    const status = (one: Reconciled, previous?: Reconciled) =>
      fileStatus(one, {
        folders,
        watching: true,
        previous: previous && fileStatus(previous, { folders, watching: true }),
      });
    const expected = status(result);
    let latest = result;
    const again = async () => {
      const memory = filesValueOf(await this.#folder.remembered());
      const { files } = filesValueOf(await this.#folder.read());
      latest = reconcile(this.#known, files, memory);
      expect(latest.lateEntry.commands).toEqual([]);
      expect(status(latest, result)).toEqual(expected);
      filesValueOf(await this.#folder.remember(latest.memory));
    };
    await again();
    await this.#reopen();
    await again();
    return latest;
  }

  // ------------------------------------------------------------- right or wrong

  /** Holds every decision against the account of the disk. */
  #judge(
    { files, questions, unregistered }: Reconciled,
    memory: FilesMemory,
    isFinished: (path: string) => boolean,
  ): void {
    const now: Seen = this.#account.at(-1) ?? new Map();
    const moved = files.filter(({ state }) => state === 'moved').map(({ id }) => id);
    const hashOf = (id: Id) => this.#artifacts.get(id)?.known.hash;
    for (const { problem } of unregistered) {
      count(`not added${problem ? `: ${problem}` : ''}`);
    }
    count('without a memory', files.filter(({ id }) => !memory.artifacts[id]).length);
    for (const { id, state, path = '' } of files) {
      const artifact = this.#artifacts.get(id);
      if (!artifact) throw new Error('Nobody knows this artifact');
      const { known, own } = artifact;
      const question = questions.find((one) => one.artifact.id === id);
      const result = question ? `asked, ${question.kind}` : state;
      count(`result: ${result}`);
      count(`truth: ${truthAbout(artifact, now, isFinished)} -> ${result}`);
      for (const doubt of question?.doubts ?? []) count(`doubt: ${doubt}`);
      if (question?.kind === 'replaced') {
        count(`asked only because of: ${question.doubts.join(', ')}`);
        if (now.get(known.path)?.line === own) {
          count(`only saved, but asked: ${question.doubts.join(', ')}`);
        }
      }
      if (state !== 'moved' && state !== 'changed') continue;
      // What only the memory could prove is asked without it.
      expect(memory.artifacts[id]).toBeDefined();
      if (state === 'moved') {
        const isPaired = moved.some((other) => other !== id && hashOf(other) === known.hash);
        if (isPaired) count('special: moved, by the name among equal files (rule 2a)');
        const all = [...this.#artifacts.values()];
        if (all.some((other) => other.known.path === path)) {
          count('special: moved to the place of another artifact');
        }
        const next = all.find((one) => one.known.id !== id && one.known.path === known.path);
        if (questions.some((one) => one.artifact === next?.known && one.kind === 'replaced')) {
          count('special: has moved, and the next artifact with this path is asked');
        }
        const isEqual = ([at, { hash }]: [string, { readonly hash?: string | undefined }]) =>
          at !== path && hash === known.hash && !files.some((one) => one.path === at);
        if (!isPaired && known.size > 0 && [...now].some(isEqual)) {
          count('special: moved by its identifier, with an equal file beside it');
        }
      }
      const line = now.get(path)?.line;
      const others = this.#ownersOf(line).filter((other) => {
        if (other.known.id === id) return false;
        if (state === 'changed') return true;
        // By its content the file fits the other one as well, and that one is without.
        const hasFile = files.some((one) => one.id === other.known.id && isFound(one.state));
        return other.known.hash === known.hash && !hasFile;
      });
      const fileId = memory.artifacts[id]?.fileId;
      const taken = new Set(files.filter((one) => one.id !== id).map((one) => one.path));
      const verdict = this.#verdictOn(artifact, { path, line, state, others, fileId, taken });
      count(`given: ${state}, ${verdict.why}${fileId === undefined ? NO_IDENTIFIERS : ''}`);
      if (!verdict.isRight) {
        throw new Error(`FALSE: ${known.path} ${state} to ${path}: ${verdict.why}`);
      }
    }
  }

  /** Under which other path the file there was known, as far as anybody can see that. */
  #cameFrom(path: string): string | undefined {
    const [before, now] = [this.#account.at(-2), this.#account.at(-1)];
    const file = now?.get(path);
    if (!before || !file || this.#hasForgotten) return undefined;
    const place = [...before].find(([at, old]) => {
      if (at === path || old.hash === undefined) return false;
      if (this.disk.namesFiles) return old.fileId === file.fileId;
      if (old.hash === EMPTY) return false;
      const isGone = now?.get(at)?.hash !== old.hash;
      const isNew = before.get(path)?.hash !== file.hash;
      return old.line === file.line && old.hash === file.hash && isGone && isNew;
    });
    return place?.[0];
  }

  #verdictOn(
    { known, own, last }: Artifact,
    given: {
      readonly path: string;
      readonly line: FileLine | undefined;
      readonly state: 'moved' | 'changed';
      /** To whom this file belongs, if it is not this artifact. */
      readonly others: readonly Artifact[];
      /** What was remembered. */
      readonly fileId: string | undefined;
      /** What belongs to other artifacts now. */
      readonly taken: ReadonlySet<string | undefined>;
    },
  ): { readonly isRight: boolean; readonly why: string } {
    const { path, line, state, others, fileId, taken } = given;
    if (line !== undefined && line === own) return { isRight: true, why: 'its own file' };
    const now = this.#account.at(-1) ?? new Map<string, never>();
    const before = this.#account[last] ?? new Map<string, never>();
    if (state === 'moved') {
      if (others.length > 0) return { isRight: false, why: 'the file of another artifact' };
      // An equal file that came to this place after its own was last seen. Between two runs
      // nobody can see which was first. It can have lain elsewhere before: then it was renamed.
      const isNew = this.#account.slice(last, -1).some((seen) => seen.get(path)?.line !== line);
      const wasThere = [...before.values()].some((one) => one.line === line);
      const why = `an equal file, ${wasThere ? 'which had another name before' : 'which is new'}`;
      return { isRight: isNew, why };
    }
    if (this.#lost.has(known.id)) return { isRight: false, why: 'it had lost its file before' };
    const from = this.#cameFrom(path);
    if (from !== undefined && others.some((other) => other.known.path === from)) {
      return { isRight: false, why: 'it was the file of another artifact, and that can be seen' };
    }
    const place = [...now].find(([, one]) => own !== undefined && one.line === own);
    const wasNeverEmpty = this.#account.slice(last, -1).every((seen) => seen.has(known.path));
    if (!wasNeverEmpty) return { isRight: false, why: 'the place was empty before' };
    if (!place) {
      // From outside that is the same as saving: a new file takes the place of the old one.
      if (others.length === 0) return { isRight: true, why: 'put in the place of its own file' };
      // It lay where its artifact did not look for it, so for all that can be seen it was nobody's.
      if (from !== undefined)
        count('special: (iii), and it was seen where no artifact has its path');
      const wasLost = others.every((one) => one.last < this.#account.length - 2);
      const which = wasLost ? `known file, ${LOST_BEFORE},` : 'known file';
      return { isRight: true, why: `${NOT_TO_TELL} (iii) another ${which} was put there` };
    }
    // Three things between two runs: renamed, a new file at the old name, and the renamed one
    // saved as another file. On the disk that is the same as: saved, and something else
    // happened beside it (docs/architecture/05-teststrategie.md, section 3).
    const [elsewhere, file] = place;
    // If it took the place of an equal file, the artifact there has what it is looking for.
    // And the hash of an empty file says nothing.
    const isSeen = known.size > 0 && file.hash === known.hash && !taken.has(elsewhere);
    if (isSeen || file.fileId === fileId) {
      return { isRight: false, why: 'its own is elsewhere, and that can be seen' };
    }
    if (endingOfPath(elsewhere) !== endingOfPath(known.path)) {
      return { isRight: true, why: `${NOT_TO_TELL} (i) its own has another ending now` };
    }
    // The other file may have got there when this one was being written, so after `last`.
    // Without identifiers also if the artifact that is there now had an equal one.
    const inLastRun = this.#account.at(-2)?.get(elsewhere);
    const wasTaken = before.has(elsewhere) || (inLastRun && inLastRun.line !== own) === true;
    return wasTaken || (fileId === undefined && taken.has(elsewhere))
      ? { isRight: true, why: `${NOT_TO_TELL} (ii) its own was moved to the place of another file` }
      : { isRight: false, why: 'its own is elsewhere, and is new there' };
  }
}

const isFound = (state: FileState): boolean => state === 'present' || state === 'moved';

/** The application had asked about it, or said that it is missing. Nothing connects the two. */
const LOST_BEFORE = 'lost in a run before';
const NO_IDENTIFIERS = ' [without identifiers]';

/** The only wrong decisions that are let through. They are counted. */
const NOT_TO_TELL = 'WRONG, but not to be told from outside:';

function truthAbout(
  { known, own }: Artifact,
  now: Seen,
  isFinished: (path: string) => boolean,
): string {
  const place = [...now].find(([, one]) => own !== undefined && one.line === own);
  if (!place) return 'gone';
  const [path, { hash }] = place;
  if (!isFinished(path)) return 'being written';
  const where = path === known.path ? 'in place' : 'elsewhere';
  return `${where}, ${hash === known.hash ? 'same content' : 'changed'}`;
}

// --------------------------------------------- as in the experiment of stage 0

const endings = ['pdf', 'step', 'jpg', 'png', 'docx', 'xlsx', 'txt', 'csv', 'FCStd', 'dxf'];

/** The same numbers for the same seed (mulberry32). */
function createChance(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296) * below);
  };
}

/**
 * docs/spikes/code/rename/bench/random.ts: many files with names of their own,
 * then so many of fourteen kinds of actions, and only then one run.
 */
async function likeTheExperiment(seed: number, files: number, actions: number): Promise<void> {
  const chance = createChance(seed);
  let number = 0;
  const ending = () => endings[chance(endings.length)] ?? '';
  const name = (end: string) => `file_${String(++number)}_${chance(1e6).toString(36)}.${end}`;
  const folder = () =>
    `files/d${String(chance(12))}${chance(4) > 0 ? `/s${String(chance(3))}` : ''}`;
  const world = await World.begin({ seesCapitals: true, namesFiles: true, paths: [] });
  for (let count = 0; count < files; count++) {
    const text = count > 50 && chance(100) < 3 ? 'known' : 'new';
    await world.do({ kind: 'create', path: `${folder()}/${name(ending())}`, text });
  }
  await world.addAll();
  counts.clear();
  for (let count = 0; count < actions; count++) {
    const at = world.files[chance(world.files.length)] ?? '';
    const inside = at.slice(0, at.lastIndexOf('/'));
    const own = at.slice(at.lastIndexOf('.') + 1);
    const { disk } = world;
    const text = () => `text ${String(++number)}`;
    const go = (to: string) => {
      disk.rename(onDisk(at), onDisk(to));
    };
    const kinds: readonly (() => void)[] = [
      () => go(`${inside}/${name(own)}`),
      () => go(`${folder()}/${nameOfPath(at)}`),
      () => go(`${folder()}/${name(own)}`),
      () => {
        const to = `${inside.slice(0, inside.lastIndexOf('/'))}/r${String(++number)}`;
        if (inside.split('/').length > 2) disk.rename(onDisk(inside), onDisk(to));
      },
      () => {
        disk.write(onDisk(at), text());
        go(at.replace('.', '_v2.'));
      },
      () => disk.copy(onDisk(at), onDisk(`${folder()}/${name(own)}`)),
      () => disk.remove(onDisk(at)),
      () => disk.write(onDisk(`${folder()}/${name(ending())}`), text()),
      () => disk.write(onDisk(at), text()),
      () => disk.saveSafely(onDisk(at), text()),
      () => go(`${inside}/${nameOfPath(at).toUpperCase()}`),
      () => disk.copy(onDisk(at), onDisk(`${folder()}/${name(own)}`)),
      () => {
        go(`${inside}/${name(own)}`);
        disk.write(onDisk(at), text());
      },
      () => {
        disk.copy(onDisk(at), onDisk(`${folder()}/${nameOfPath(at).replace('.', '_x.')}`));
        disk.remove(onDisk(at));
      },
    ];
    kinds[chance(kinds.length)]?.();
  }
  await world.run();
}

/** Prints what was counted since the last time, and gives it. */
function report(title: string): ReadonlyMap<string, number> {
  const all = new Map([...counts].sort(([a], [b]) => (a < b ? -1 : 1)));
  counts.clear();
  const lines = [...all].map(([what, times]) => `${String(times).padStart(7)}  ${what}`);
  console.log([title, ...lines].join('\n'));
  return all;
}

/** All kinds of files and folders with their steps, in any order. */
async function play(runs: number, isOpen: boolean): Promise<void> {
  const beginning = fc.record({
    isOpen: fc.constant(isOpen),
    seesCapitals: fc.boolean(),
    namesFiles: fc.integer({ min: 0, max: 9 }).map((number) => number > 0),
    paths: fc.array(path, { maxLength: 6 }),
  });
  const steps = fc.array(step, { minLength: 8, maxLength: 40 });
  await fc.assert(
    fc.asyncProperty(beginning, steps, async (start, all) => {
      const world = await World.begin(start);
      for (const one of all) await world.do(one);
      await world.run();
    }),
    { numRuns: runs, ...(SEED !== undefined && { seed: Number(SEED) }) },
  );
}

const TIME = { timeout: LONG ? 7_200_000 : 120_000 };

describe('for any order of what happens to files', TIME, () => {
  it('no file is given to the wrong artifact, and no answer gets lost', async () => {
    await play(RUNS, false);
    const all = report(`${String(RUNS)} sequences`);
    // Without all of these, the test would prove nothing.
    for (const what of often) {
      const times = [...all].filter(([one]) => one.startsWith(what)).map(([, number]) => number);
      expect([what, times.reduce((a, b) => a + b, 0) >= 20]).toEqual([what, true]);
    }
  });

  it('while the application is open, hardly any of those cases happen that nobody can tell', async () => {
    await play(RUNS / 5, true);
    const all = report(`${String(RUNS / 5)} sequences, with a run after each change`);
    // One change is enough only if the artifact of that file had lost it already, or if
    // the file system names no files: then a question can be gone with the next change.
    const wrong = [...all.keys()]
      .filter((what) => what.includes(NOT_TO_TELL))
      .filter((what) => !what.includes(LOST_BEFORE) && !what.endsWith(NO_IDENTIFIERS));
    expect(wrong).toEqual([]);
  });

  it('most files that were only moved are found without a question', async () => {
    const [seeds, files, actions] = LONG ? [10, 2000, 200] : [4, 300, 30];
    const sums = new Map<string, number>();
    for (let seed = 1; seed <= seeds; seed++) {
      await likeTheExperiment(seed, files, actions);
      for (const [what, times] of counts) sums.set(what, (sums.get(what) ?? 0) + times);
    }
    counts.clear();
    for (const [what, times] of sums) count(what, times);
    const title = `${String(seeds)} times ${String(files)} files and ${String(actions)} actions`;
    const all = report(title);
    const only = 'truth: elsewhere, same content -> ';
    const moved = all.get(`${only}moved`) ?? 0;
    const others = [...all].filter(([what]) => what.startsWith(only)).map(([, times]) => times);
    expect(moved / others.reduce((a, b) => a + b, 0)).toBeGreaterThan(0.8);
    expect(all.get(`${only}missing`)).toBeUndefined();
    expect([...all.keys()].filter((what) => what.includes('WRONG'))).toEqual([]);
  });
});
