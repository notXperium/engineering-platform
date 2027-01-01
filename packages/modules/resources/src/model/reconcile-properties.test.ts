// The laws of the comparison (05-teststrategie.md, section 3) for any order of
// what programs and people do with files, on a disk that is only thought of.
// The disk keeps account of which file has come out of which; that is what the
// decisions are held against.
//
// More sequences, by hand: FILES_RUNS=20000 FILES_SEED=1 pnpm vitest run <this file>

import type { Id } from '@platform/core/model';
import type { FoundFiles, RememberedFiles, WorkFolder } from '@platform/core/ports';
import { createMemoryFiles, fixedId, ImaginaryDisk, type FileLine } from '@platform/testing';
import { filesValueOf } from '@platform/testing/files-contract';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  afterRegistering,
  chooseFile,
  emptyMemory,
  fileStatus,
  nameOfPath,
  reconcile,
  rejectFiles,
  type FilesMemory,
  type KnownFile,
  type Reconciled,
} from './index.ts';

const RUNS = Number(process.env['FILES_RUNS'] ?? 1500);
const SEED = process.env['FILES_SEED'];

const PROJECT = '/computer/project';
const onDisk = (path: string): string => `${PROJECT}/${path}`;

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
    weight: 1,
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
  { weight: 7, arbitrary: fc.record({ kind: only('run') }) },
  { weight: 1, arbitrary: fc.record({ kind: only('restart', 'run', 'run', 'forget') }) },
  { weight: 4, arbitrary: fc.record({ kind: only('add'), file }) },
  {
    weight: 3,
    arbitrary: fc.record({ kind: only('answer'), question: file, copyToo: fc.boolean() }),
  },
  { weight: 1, arbitrary: fc.record({ kind: only('take out', 'bring back'), artifact: file }) },
);

// ------------------------------------------------------------------- the account

interface Artifact {
  readonly known: KnownFile;
  /** The file that is really its own. undefined if the user has said that it has none. */
  readonly own: FileLine | undefined;
  /** At which number of the account it last had its file. */
  readonly last: number;
}

type Seen = ReadonlyMap<string, { readonly line: FileLine; readonly hash: string | undefined }>;

const counts = new Map<string, number>();
const count = (what: string, times = 1): void => {
  counts.set(what, (counts.get(what) ?? 0) + times);
};

interface Beginning {
  readonly reusesIds: boolean;
  readonly seesCapitals: boolean;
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
  #number = 0;
  #texts: string[] = [];

  private constructor(disk: ImaginaryDisk, folder: WorkFolder) {
    this.disk = disk;
    this.#folder = folder;
  }

  /** With some files that are in the model already. */
  static async begin({ paths, ...options }: Beginning): Promise<World> {
    const disk = new ImaginaryDisk({ ...options, pace: 1000 });
    const world = new World(disk, filesValueOf(await createMemoryFiles(disk).open(PROJECT)));
    for (const path of paths) await world.do({ kind: 'create', path, text: 'new' });
    await world.run();
    for (const number of paths.keys()) await world.do({ kind: 'add', file: number });
    return world;
  }

  /** The paths of all files, as they are on the disk. */
  get #files(): readonly string[] {
    return this.disk.filesBelow(onDisk('files')).map((place) => place.slice(PROJECT.length + 1));
  }

  #pick(number: number): string | undefined {
    const files = this.#files;
    return files[number % Math.max(1, files.length)];
  }

  #newText(): string {
    const text = `content ${String(++this.#number)}`;
    this.#texts.push(text);
    return text;
  }

  async do(step: Step): Promise<void> {
    const { disk } = this;
    switch (step.kind) {
      case 'create': {
        if (disk.kindOf(onDisk(step.path)) !== undefined) return;
        const known = this.#texts[this.#number % Math.max(1, this.#texts.length)];
        const text = { new: this.#newText(), empty: '', known: known ?? '' }[step.text];
        disk.write(onDisk(step.path), text);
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
        }
        return;
      case 'swap': {
        const at = this.#pick(step.file);
        if (at === undefined || !this.#bring('rename', at, step.path)) return;
        if (disk.kindOf(onDisk(at)) !== undefined) return;
        disk.write(onDisk(at), this.#newText());
        if (step.then === 'edit') disk.write(onDisk(step.path), this.#newText());
        if (step.then === 'save') disk.saveSafely(onDisk(step.path), this.#newText());
        return;
      }
      case 'run':
        for (const place of this.#files) {
          // What was begun some time ago is done by now, but not always.
          const isLong = this.#number % 3 > 0;
          if (isLong && disk.file(onDisk(place))?.isBeingWritten) disk.finish(onDisk(place));
        }
        await this.run();
        return;
      case 'restart':
        await this.#restart();
        return;
      case 'forget':
        await this.#folder.close();
        if (disk.kindOf(`${PROJECT}/.platform`)) disk.remove(`${PROJECT}/.platform`);
        await this.#restart();
        return;
      case 'add':
        await this.#add(step.file);
        return;
      case 'answer':
        await this.#answer(step.question, step.copyToo);
        return;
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

  async #restart(): Promise<void> {
    await this.#folder.close();
    this.#folder = filesValueOf(await createMemoryFiles(this.disk).open(PROJECT));
    await this.run();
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
    filesValueOf(await this.#folder.remember(memory));
    const known = { id, title: nameOfPath(path), path, size, hash };
    this.#artifacts.set(id, { known, own: line, last: this.#account.length - 1 });
    count('added');
    await this.run();
  }

  #ownersOf(line: FileLine | undefined): readonly Artifact[] {
    return [...this.#artifacts.values()].filter(({ own }) => own !== undefined && own === line);
  }

  async #answer(number: number, copyToo: boolean): Promise<void> {
    const questions = this.#last?.questions.filter(({ candidates }) => candidates.length > 0) ?? [];
    const question = questions[number % Math.max(1, questions.length)];
    if (!this.#last || !question) return;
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
      this.#enter(answered.lateEntry.commands, () => right.line);
      filesValueOf(await this.#folder.remember(answered.memory));
      count('answered: this one');
    } else {
      const memory = rejectFiles(this.#last, id);
      if (!memory) throw new Error('The candidates cannot be rejected');
      filesValueOf(await this.#folder.remember(memory));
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
      const { id: _, ...change } = input;
      const known = { ...artifact.known, ...change };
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
    const found = filesValueOf(await this.#folder.read());
    const isFinished = (path: string) =>
      found.files.some((one) => one.path === path && one.hash !== undefined);
    this.#account.push(
      new Map(
        this.#files.map((path) => {
          const { line } = this.disk.file(onDisk(path)) ?? {};
          if (!line) throw new Error('A file without an account');
          const { hash } = found.files.find((one) => one.path === path) ?? {};
          return [path, { line, hash }];
        }),
      ),
    );
    const result = reconcile(this.#known, found.files, memory);
    this.#checkOrder(found, memory, result);
    this.#checkOwners(result);
    this.#checkRejected(result, memory);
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
    this.#last = await this.#checkPersistence(result, found);
  }

  /** No result depends on the order in which files and artifacts come. */
  #checkOrder(found: FoundFiles, memory: RememberedFiles, result: Reconciled): void {
    const turned = reconcile(this.#known.toReversed(), found.files.toReversed(), memory);
    expect(turned).toEqual(result);
  }

  /** Each file belongs to one artifact at most. */
  #checkOwners({ files }: Reconciled): void {
    const taken = files.flatMap(({ path }) => path ?? []);
    expect(new Set(taken).size).toBe(taken.length);
  }

  /** What the user has rejected is neither given to the artifact nor offered again. */
  #checkRejected({ files, questions }: Reconciled, memory: FilesMemory): void {
    for (const { artifact, candidates } of questions) {
      const paths = candidates.map(({ file: { path } }) => path);
      for (const path of memory.rejected[artifact.id] ?? []) expect(paths).not.toContain(path);
    }
    for (const { id, state, path } of files) {
      if (path === undefined || state === 'present' || state === 'unfinished') continue;
      expect(memory.rejected[id] ?? []).not.toContain(path);
    }
  }

  /**
   * What is entered gives nothing new in the next run, and an open question
   * stays the same: in the next run, in one that reads only some folders, and
   * after a restart.
   */
  async #checkPersistence(result: Reconciled, found: FoundFiles): Promise<Reconciled> {
    const status = (one: Reconciled, previous?: Reconciled) =>
      fileStatus(one, {
        folders: found.folders,
        watching: true,
        previous: previous && fileStatus(previous, { folders: found.folders, watching: true }),
      });
    const expected = status(result);
    let latest = result;
    const again = async (folder: WorkFolder, folders?: readonly string[]) => {
      const memory = filesValueOf(await folder.remembered());
      const { files } = filesValueOf(await folder.read(folders));
      latest = reconcile(this.#known, files, memory);
      expect(latest.lateEntry.commands).toEqual([]);
      expect(status(latest, result)).toEqual(expected);
      filesValueOf(await folder.remember(latest.memory));
    };
    await again(this.#folder);
    await again(this.#folder, ['files/a']);
    await this.#folder.close();
    this.#folder = filesValueOf(await createMemoryFiles(this.disk).open(PROJECT));
    await again(this.#folder);
    return latest;
  }

  // ------------------------------------------------------------- right or wrong

  /** Holds every decision against the account of the disk. */
  #judge(
    { files, questions }: Reconciled,
    memory: FilesMemory,
    isFinished: (path: string) => boolean,
  ): void {
    const now = this.#account.at(-1) ?? new Map();
    for (const { id, state, path } of files) {
      const artifact = this.#artifacts.get(id);
      if (!artifact) throw new Error('Nobody knows this artifact');
      const { known, own } = artifact;
      const line = path === undefined ? undefined : now.get(path)?.line;
      const question = questions.find((one) => one.artifact.id === id);
      const place = [...now].find(([, one]) => own !== undefined && one.line === own);
      const truth =
        place === undefined
          ? 'gone'
          : !isFinished(place[0])
            ? 'being written'
            : `${place[0] === known.path ? 'in place' : 'elsewhere'}, ${
                place[1].hash === known.hash ? 'same content' : 'changed'
              }`;
      const why = question?.kind === 'replaced' ? ` (${question.doubts.join(', ')})` : '';
      count(`state: ${state}${question ? ` ${question.kind}` : ''}`);
      if (memory.artifacts[id] === undefined) count('without a memory');
      for (const doubt of question?.doubts ?? []) count(`doubt: ${doubt}`);
      count(`truth: ${truth} -> ${state}${question ? ` ${question.kind}` : ''}`);
      if (truth === 'in place, changed' && why) count(`only saved, but asked:${why}`);
      if (state !== 'moved' && state !== 'changed') continue;
      const verdict = this.#verdictOn(artifact, path ?? '', line, state);
      count(`given: ${state}, ${verdict.why}`);
      if (!verdict.isRight) {
        throw new Error(
          `FALSE: ${known.path} ${state} to ${String(path)}: ${verdict.why}; ${truth}`,
        );
      }
    }
  }

  #verdictOn(
    { known, own, last }: Artifact,
    path: string,
    line: FileLine | undefined,
    state: 'moved' | 'changed',
  ): { readonly isRight: boolean; readonly why: string } {
    if (line !== undefined && line === own) return { isRight: true, why: 'its own file' };
    const others = this.#ownersOf(line).filter((one) => one.known.id !== known.id);
    if (others.length > 0) return { isRight: false, why: 'the file of another artifact' };
    const since = this.#account.slice(last, -1);
    if (state === 'moved') {
      // Between two runs nobody can see whether it came before its own file was gone.
      const isNew = since[0]?.get(path)?.line !== line;
      return { isRight: isNew, why: 'the same content, and it was not there before' };
    }
    const isGone = ![...(this.#account.at(-1)?.values() ?? [])].some((one) => one.line === own);
    const wasNeverEmpty = since.every((seen) => seen.has(known.path));
    // From outside that is the same as saving: a new file takes the place of the old one.
    if (isGone && wasNeverEmpty) return { isRight: true, why: 'put in the place of its own file' };
    return { isRight: false, why: isGone ? 'the place was empty before' : 'its own is elsewhere' };
  }
}

describe('for any order of what happens to files', () => {
  it('no file is ever given to the wrong artifact, and no answer gets lost', async () => {
    const beginning = fc.record({
      reusesIds: fc.boolean(),
      seesCapitals: fc.boolean(),
      paths: fc.array(path, { maxLength: 6 }),
    });
    const steps = fc.array(step, { minLength: 8, maxLength: 40 });
    await fc.assert(
      fc.asyncProperty(beginning, steps, async (disk, all) => {
        const world = await World.begin(disk);
        for (const one of all) await world.do(one);
        await world.run();
      }),
      { numRuns: RUNS, ...(SEED !== undefined && { seed: Number(SEED) }) },
    );
    console.log(
      [...counts]
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([what, times]) => `${String(times).padStart(7)}  ${what}`)
        .join('\n'),
    );
    expect(emptyMemory.scan).toBe(0);
  }, 3_600_000);
});
