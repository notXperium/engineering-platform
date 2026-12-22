// Whatever stops the work, and wherever: afterwards the files are all old or
// all new (06-speicher.md, section 4). The steps that change the disk are
// counted, so a step that is added later is interrupted as well. The list of
// steps below fails then, and somebody has to look at the order.

import { cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { dataFilePath, type ProjectFiles } from '@platform/core/model';
import type { ChangedFiles, ProjectStore } from '@platform/core/ports';
import {
  createFixedClock,
  fixedProcesses,
  interruptDisk,
  Interrupted,
  loadEdgeCases,
  MemoryDisk,
  memoryFolder,
  referenceSchema,
  sampleFormat,
  sampleMigration,
  type Interruption,
} from '@platform/testing';
import { allFiles, valueOf } from '@platform/testing/store-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat, type ProjectFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

/** Each of these tests writes the files of a project a hundred times and more. */
const LONG = { timeout: 300_000 };
const notes = dataFilePath('notes');
const links = dataFilePath('links');
const elements = dataFilePath('elements');
const oldFiles = loadEdgeCases();
const projectId = '01MB0000000000000000000000';

/** Two data files, as after most commands, the two JSON files, and one file that goes. */
const changed = {
  'project.json': oldFiles['project.json']?.replace('"title": "', '"title": "New '),
  'schema.json': '{\n  "later": 1\n}\n',
  [elements]: oldFiles[elements]?.replace('"title":"', '"title":"New '),
  [links]: oldFiles[links]?.replace(/^.*\n/, ''),
  [notes]: undefined,
};
const newFiles = withChanges(oldFiles, changed);

function withChanges(
  files: ProjectFiles,
  changes: Readonly<Record<string, string | undefined>>,
): ProjectFiles {
  const entries = Object.entries({ ...files, ...changes });
  return Object.fromEntries(entries.flatMap(([name, text]) => (text ? [[name, text]] : [])));
}

/** One application after the other; those before it are not running any more. */
function startStore(
  disk: Disk,
  folder: string,
  application: number,
  format: ProjectFormat = currentFormat(referenceSchema),
): ProjectStore {
  // The later ones run on the same day, so not every opening makes a daily copy. On the real
  // disk even the first one does.
  const day = folder === memoryFolder ? Math.min(application, 2) : 1;
  return createProjectStore({
    folder,
    format,
    disk,
    clock: createFixedClock(`2026-05-0${day}T10:00:00Z`),
    processes: fixedProcesses(application),
    pause: () => Promise.resolve(),
  });
}

/** Something the application does. Interruptions begin with the call of "begin". */
type Work = (store: ProjectStore, begin: () => void) => Promise<unknown>;

/** Does the work and gives its steps, all of them or those up to the interruption. */
async function stepsOf(
  work: Work,
  disk: Disk,
  folder: string,
  options: {
    interruption?: Interruption;
    application?: number;
    format?: ProjectFormat | undefined;
    begin?: () => void;
  },
): Promise<{ first: number; steps: readonly string[] }> {
  const interrupted = interruptDisk(disk, options.interruption);
  let first = 0;
  const begin = (): void => {
    first = interrupted.steps.length;
    options.begin?.();
  };
  try {
    const { application = 2, format } = options;
    await work(startStore(interrupted, folder, application, format), begin);
  } catch (error) {
    if (!options.interruption || !(error instanceof Interrupted)) throw error;
  }
  return { first, steps: interrupted.steps.slice(first) };
}

function interruptionsOf({ first, steps }: { first: number; steps: readonly string[] }) {
  return steps.flatMap((step, index): Interruption[] => {
    const isWriting = step.startsWith('write') || step.startsWith('create');
    const moments = isWriting
      ? (['before', 'halfway', 'after'] as const)
      : (['before', 'after'] as const);
    return moments.map((when) => ({ step: first + index, when }));
  });
}

const write: Work = async (store, begin) => {
  const { handle } = valueOf(await store.open(projectId));
  begin();
  valueOf(await store.write(handle, changed));
};

const stepsOfWrite = [
  // Both are there already.
  'make folder .platform',
  'make folder data',
  // 1. The new contents, safe beside the old ones, with their names.
  ...['elements.jsonl', 'links.jsonl', 'project.json', 'schema.json'].flatMap((name) => [
    `write ${name}.next`,
    `force ${name}.next`,
  ]),
  'force folder .platform',
  'force folder data',
  // 2. From the renaming on, the new state counts.
  'write pending.json.next',
  'force pending.json.next',
  'rename pending.json.next',
  'force folder .platform',
  // 3. Every file takes its place.
  'rename elements.jsonl.next',
  'rename links.jsonl.next',
  'rename project.json.next',
  'rename schema.json.next',
  'remove notes.jsonl',
  'force folder .platform',
  'force folder data',
  // 4. Done.
  'remove pending.json',
  'force folder .platform',
];

async function filesAfter(
  disk: Disk,
  folder: string,
  format?: ProjectFormat,
): Promise<ProjectFiles> {
  const store = startStore(disk, folder, 3, format);
  const { handle, files } = valueOf(await store.open(projectId));
  await store.close(handle);
  return files;
}

async function leftOvers(disk: Disk, folder: string): Promise<string[]> {
  const names = Object.keys(await allFiles(disk, folder));
  return names.filter((name) => /\.next$|pending\.json$|\.unfinished/.test(name));
}

describe('a write that is interrupted, on the disk', LONG, () => {
  const newFolder = temporaryFolders();
  let template = '';

  beforeAll(async () => {
    template = await newFolder();
    const store = startStore(nodeDisk, template, 1);
    await store.close(valueOf(await store.create({ files: oldFiles })));
    await store.close(valueOf(await store.open(projectId)).handle);
  }, LONG.timeout);

  async function newData(): Promise<string> {
    const folder = await newFolder();
    await cp(template, folder, { recursive: true });
    return folder;
  }

  it.each([
    ['', false],
    [', and the folder "local" is deleted', true],
  ])('leaves the old or the new files%s', async (_, isLocalDeleted) => {
    const all = await stepsOf(write, nodeDisk, await newData(), {});
    expect(all.steps).toEqual(stepsOfWrite);

    const outcomes: string[] = [];
    for (const interruption of interruptionsOf(all)) {
      const folder = await newData();
      await stepsOf(write, nodeDisk, folder, { interruption });
      if (isLocalDeleted) {
        const [project] = await nodeDisk.list(path.join(folder, 'projects'));
        const local = path.join(folder, 'projects', project?.name ?? '', '.platform/local');
        await rm(local, { recursive: true });
      }
      const files = await filesAfter(nodeDisk, folder);
      const isNew = files['schema.json'] === newFiles['schema.json'];
      expect(files, `${interruption.when} ${all.steps[interruption.step - all.first]}`).toEqual(
        isNew ? newFiles : oldFiles,
      );
      expect(await leftOvers(nodeDisk, folder)).toEqual([]);
      outcomes.push(isNew ? 'new' : 'old');
    }
    // 25 steps, each interrupted before and after, and five of them halfway.
    expect(outcomes).toHaveLength(25 * 2 + 5);
    // The new files count from the moment "pending.json" has its name.
    const lastOld = 'before rename pending.json.next';
    const places = interruptionsOf(all).map(
      ({ step, when }) => `${when} ${all.steps[step - all.first]}`,
    );
    const oldOnes = places.indexOf(lastOld) + 1;
    expect(outcomes).toEqual(places.map((_place, index) => (index < oldOnes ? 'old' : 'new')));
  });
});

/** What has to be true after an interruption or a power failure. Gives a name for the outcome. */
type Judge = (disk: MemoryDisk) => Promise<string>;

interface Case {
  readonly name: string;
  readonly format?: ProjectFormat;
  /** What was done before, without interruption. */
  readonly prepare?: (disk: MemoryDisk) => Promise<unknown>;
  readonly work: Work;
  readonly judge: Judge;
  readonly outcomes: readonly string[];
  /** What is there for good once the work was reported as done. */
  readonly done: string;
  /** If a power failure takes it away after all, the next opening makes it again. */
  readonly isMadeAgain?: true;
}

const version2 = sampleMigration.migrate(oldFiles);
const migratedFiles = {
  ...version2,
  'project.json': oldFiles['project.json']?.replace('"formatVersion": 1', '"formatVersion": 2'),
};

const oldOrNew: Judge = async (disk) => {
  const files = await filesAfter(disk, memoryFolder);
  const isNew = files['schema.json'] === newFiles['schema.json'];
  expect(files).toEqual(isNew ? newFiles : oldFiles);
  expect(await leftOvers(disk, memoryFolder)).toEqual([]);
  return isNew ? 'new' : 'old';
};

async function contentOfBackup(disk: Disk, reason: string): Promise<ProjectFiles | undefined> {
  const folder = path.join(memoryFolder, 'backups', projectId);
  const names = (await disk.list(folder)).map(({ name }) => name);
  const name = names.find(
    (candidate) => candidate.endsWith(`-${reason}`) && !candidate.startsWith('.'),
  );
  if (name === undefined) return undefined;
  const files = await allFiles(disk, path.join(folder, name));
  return Object.fromEntries(
    Object.entries(files).map(([file, text]) => [file, Buffer.from(text, 'latin1').toString()]),
  );
}

const cases: readonly Case[] = [
  { name: 'writing', work: write, judge: oldOrNew, outcomes: ['new', 'old'], done: 'new' },
  {
    name: 'finishing an interrupted write',
    prepare: async (disk) => {
      const step = stepsOfWrite.indexOf('rename links.jsonl.next');
      const { first } = await stepsOf(write, await copyOf(disk), memoryFolder, {});
      const interruption = { step: first + step, when: 'before' } as const;
      await stepsOf(write, disk, memoryFolder, { interruption, application: 1 });
    },
    work: async (store, begin) => {
      begin();
      valueOf(await store.open(projectId));
    },
    judge: oldOrNew,
    outcomes: ['new'],
    done: 'new',
  },
  {
    name: 'opening for the first time on a day',
    work: async (store, begin) => {
      begin();
      valueOf(await store.open(projectId));
    },
    judge: async (disk) => {
      const backup = await contentOfBackup(disk, 'daily');
      expect(backup ?? oldFiles).toEqual(oldFiles);
      expect(await filesAfter(disk, memoryFolder)).toEqual(oldFiles);
      expect(await leftOvers(disk, memoryFolder)).toEqual([]);
      return backup ? 'with a copy' : 'without a copy';
    },
    outcomes: ['with a copy', 'without a copy'],
    done: 'with a copy',
    isMadeAgain: true,
  },
  {
    name: 'migrating',
    format: sampleFormat(),
    work: async (store, begin) => {
      begin();
      valueOf(await store.open(projectId));
    },
    judge: async (disk) => {
      const backup = await contentOfBackup(disk, 'migration');
      expect(backup ?? oldFiles).toEqual(oldFiles);
      // Read without migrations: what is there is there.
      const [entry] = await startStore(disk, memoryFolder, 3, sampleFormat([])).list();
      const isMigrated = entry?.formatVersion === 2;
      if (isMigrated) {
        expect(backup).toBeDefined();
        expect(await filesAfter(disk, memoryFolder, sampleFormat([]))).toEqual(migratedFiles);
      } else expect(await filesAfter(disk, memoryFolder)).toEqual(oldFiles);
      return isMigrated ? 'migrated' : backup ? 'old, with a copy' : 'old';
    },
    outcomes: ['migrated', 'old', 'old, with a copy'],
    done: 'migrated',
  },
  {
    name: 'putting a backup in place',
    prepare: async (disk) => {
      const store = startStore(disk, memoryFolder, 1);
      const { handle } = valueOf(await store.open(projectId));
      valueOf(await store.write(handle, changed));
      await store.close(handle);
    },
    work: async (store, begin) => {
      begin();
      valueOf(await store.restoreBackup(projectId, '2026-05-01T10-00-00Z-daily'));
    },
    judge: async (disk) => {
      const backup = await contentOfBackup(disk, 'restore');
      expect(backup ?? newFiles).toEqual(newFiles);
      const outcome = await oldOrNew(disk);
      if (outcome === 'old') expect(backup).toBeDefined();
      return outcome;
    },
    outcomes: ['new', 'old'],
    done: 'old',
  },
];

async function copyOf(disk: MemoryDisk): Promise<MemoryDisk> {
  disk.syncAll();
  const [copy] = disk.afterPowerFailure();
  return Promise.resolve(copy ?? disk);
}

describe.each(cases)(
  '$name',
  LONG,
  ({ format, prepare, work, judge, outcomes, done, isMadeAgain }) => {
    let template: MemoryDisk;

    beforeAll(async () => {
      template = new MemoryDisk();
      const store = startStore(template, memoryFolder, 1);
      await store.close(valueOf(await store.create({ files: oldFiles })));
      await prepare?.(template);
    }, LONG.timeout);

    it('can be interrupted at every step', async () => {
      const all = await stepsOf(work, await copyOf(template), memoryFolder, { format });
      const seen = new Set<string>();
      for (const interruption of interruptionsOf(all)) {
        const disk = await copyOf(template);
        await stepsOf(work, disk, memoryFolder, { interruption, format });
        seen.add(await judge(disk));
      }
      expect([...seen].sort()).toEqual(outcomes);
    });

    it('is safe from a power failure once it was reported as done', async () => {
      const disk = await copyOf(template);
      const begin = (): void => {
        disk.syncAll();
      };
      await stepsOf(work, disk, memoryFolder, { format, begin });
      for (const state of disk.afterPowerFailure()) expect(await judge(state)).toBe(done);
    });

    // What the first application has left on the disk need not have been forced to it.
    it('is safe from a power failure as well if an earlier application has crashed at it', async () => {
      const all = await stepsOf(work, await copyOf(template), memoryFolder, { format });
      const judged = new Set<string>();
      for (const interruption of interruptionsOf(all)) {
        const disk = await copyOf(template);
        const begin = (): void => {
          disk.syncAll();
        };
        await stepsOf(work, disk, memoryFolder, { interruption, format, begin });
        await stepsOf(work, disk, memoryFolder, { application: 4, format });
        const outcomeNow = await judge(disk.copy());
        const where = `${interruption.when} ${all.steps[interruption.step - all.first]}`;
        for (const state of disk.afterPowerFailure()) {
          const key = `${outcomeNow} ${state.fingerprint}`;
          if (judged.has(key)) continue;
          judged.add(key);
          const outcome = await judge(state);
          if (!isMadeAgain) expect(outcome, where).toBe(outcomeNow);
        }
      }
    });

    // Of everything that was not forced to the disk, any part can be missing.
    it('survives a power failure at every step', async () => {
      const all = await stepsOf(work, await copyOf(template), memoryFolder, { format });
      const seen = new Set<string>();
      const judged = new Set<string>();
      for (const interruption of interruptionsOf(all)) {
        const disk = await copyOf(template);
        const begin = (): void => {
          disk.syncAll();
        };
        await stepsOf(work, disk, memoryFolder, { interruption, format, begin });
        for (const state of disk.afterPowerFailure()) {
          if (judged.has(state.fingerprint)) continue;
          judged.add(state.fingerprint);
          seen.add(await judge(state));
        }
      }
      console.log(`${judged.size} different states after a power failure`);
      expect(judged.size).toBeGreaterThan(all.steps.length);
      expect([...seen].sort()).toEqual(outcomes);
    });
  },
);

describe('a migration that finds the copy of an earlier try', LONG, () => {
  it('makes sure that the copy is safe before it changes anything', async () => {
    const migration = cases.find(({ name }) => name === 'migrating');
    if (!migration) throw new Error('No such case');
    const { work, judge, format } = migration;
    const crashed = async (step?: Interruption): Promise<MemoryDisk> => {
      const disk = new MemoryDisk();
      const store = startStore(disk, memoryFolder, 1);
      await store.close(valueOf(await store.create({ files: oldFiles })));
      disk.syncAll();
      await stepsOf(work, disk, memoryFolder, { format, ...(step && { interruption: step }) });
      return disk;
    };
    const all = await stepsOf(
      work,
      (await crashed({ step: 0, when: 'before' })).copy(),
      memoryFolder,
      { format },
    );
    const named = all.steps.findIndex((step) => /^rename .*-migration$/.test(step));
    const copied = { step: all.first + named, when: 'after' } as const;

    const second = { application: 4, format };
    const again = await stepsOf(work, await crashed(copied), memoryFolder, second);
    const seen = new Set<string>();
    const judged = new Set<string>();
    for (const interruption of interruptionsOf(again)) {
      const disk = await crashed(copied);
      await stepsOf(work, disk, memoryFolder, { ...second, interruption });
      for (const state of disk.afterPowerFailure()) {
        if (judged.has(state.fingerprint)) continue;
        judged.add(state.fingerprint);
        seen.add(await judge(state));
      }
    }
    expect([...seen].sort()).toEqual(['migrated', 'old', 'old, with a copy']);
  });
});

describe('a write of some files', LONG, () => {
  const onlyData = { [elements]: changed[elements], [links]: changed[links], [notes]: undefined };
  const writing =
    (changes: ChangedFiles): Work =>
    async (store, begin) => {
      const { handle } = valueOf(await store.open(projectId));
      begin();
      valueOf(await store.write(handle, changes));
    };
  let template: MemoryDisk;

  beforeAll(async () => {
    template = new MemoryDisk();
    const store = startStore(template, memoryFolder, 1);
    await store.close(valueOf(await store.create({ files: oldFiles })));
  }, LONG.timeout);

  it('forces the folder ".platform" only for "pending.json" if it has only data files', async () => {
    const disk = await copyOf(template);
    const { steps } = await stepsOf(writing(onlyData), disk, memoryFolder, {});
    expect(steps.slice(steps.indexOf('rename pending.json.next'))).toEqual([
      'rename pending.json.next',
      'force folder .platform',
      'rename elements.jsonl.next',
      'rename links.jsonl.next',
      'remove notes.jsonl',
      'force folder data',
      'remove pending.json',
      'force folder .platform',
    ]);
  });

  // The application crashes, the next one finishes the write, and then the power fails: what
  // the first one has renamed need not have reached the disk by then.
  it.each([
    ['only data files', onlyData],
    ['project.json and schema.json as well', changed],
  ])('survives a crash and a power failure soon after it: %s', async (_, changes) => {
    const expected = withChanges(oldFiles, changes);
    const all = await stepsOf(writing(changes), await copyOf(template), memoryFolder, {});
    const open: Work = async (store, begin) => {
      begin();
      valueOf(await store.open(projectId));
    };
    const seen = new Set<string>();
    const judged = new Set<string>();
    for (const interruption of interruptionsOf(all)) {
      const crashed = async (): Promise<MemoryDisk> => {
        const disk = await copyOf(template);
        const begin = (): void => {
          disk.syncAll();
        };
        await stepsOf(writing(changes), disk, memoryFolder, { interruption, begin });
        return disk;
      };
      const recovery = await stepsOf(open, await crashed(), memoryFolder, { application: 4 });
      // Up to the first step that belongs to opening and not to the write.
      const end = recovery.steps.indexOf('write state.json.next');
      expect(end).toBeGreaterThan(0);
      for (let step = 0; step < end; step++) {
        const disk = await crashed();
        const place = { step: recovery.first + step, when: 'after' } as const;
        await stepsOf(open, disk, memoryFolder, { interruption: place, application: 4 });
        for (const state of disk.afterPowerFailure()) {
          if (judged.has(state.fingerprint)) continue;
          judged.add(state.fingerprint);
          const files = await filesAfter(state, memoryFolder);
          const isNew = files[notes] === undefined;
          expect(files).toEqual(isNew ? expected : oldFiles);
          seen.add(isNew ? 'new' : 'old');
        }
      }
    }
    console.log(`${judged.size} different states after a crash and a power failure`);
    expect([...seen].sort()).toEqual(['new', 'old']);
  });
});

describe('creating a project', LONG, () => {
  const create: Work = async (store, begin) => {
    begin();
    valueOf(await store.create({ files: oldFiles }));
  };

  it('is safe from a power failure once it was reported as done', async () => {
    const disk = new MemoryDisk();
    await stepsOf(create, disk, memoryFolder, {});
    for (const state of disk.afterPowerFailure()) {
      expect(await filesAfter(state, memoryFolder)).toEqual(oldFiles);
    }
  });

  it('is safe from a power failure as well if an earlier application has crashed at it', async () => {
    const all = await stepsOf(create, new MemoryDisk(), memoryFolder, {});
    const met = new Set<string>();
    for (const interruption of interruptionsOf(all)) {
      const disk = new MemoryDisk();
      await stepsOf(create, disk, memoryFolder, { interruption });
      const store = startStore(disk, memoryFolder, 4);
      const again = await store.create({ files: oldFiles });
      if (again.ok) await store.close(again.value);
      // The first application was nearly done, and the user finds the project in the list.
      else expect(again.problem.code).toBe('project-exists');
      met.add(again.ok ? 'created again' : 'found');

      // Everything reports success, and only then the power fails.
      const { handle } = valueOf(await store.open(projectId));
      valueOf(await store.write(handle, changed));
      valueOf(await store.checkpoint(handle, 'migration'));
      await store.close(handle);
      const where = `${interruption.when} ${all.steps[interruption.step]}`;
      for (const state of disk.afterPowerFailure()) {
        const entries = await startStore(state, memoryFolder, 3).list();
        expect(
          entries.map(({ id }) => id),
          where,
        ).toEqual([projectId]);
        expect(await filesAfter(state, memoryFolder), where).toEqual(newFiles);
      }
    }
    expect([...met].sort()).toEqual(['created again', 'found']);
  });

  it('gives a whole project or none, also after a power failure', async () => {
    const all = await stepsOf(create, new MemoryDisk(), memoryFolder, {});
    const seen = new Set<number>();
    const judged = new Set<string>();
    for (const interruption of interruptionsOf(all)) {
      const interrupted = new MemoryDisk();
      await stepsOf(create, interrupted, memoryFolder, { interruption });
      for (const disk of [interrupted, ...interrupted.afterPowerFailure()]) {
        if (judged.has(disk.fingerprint)) continue;
        judged.add(disk.fingerprint);
        const store = startStore(disk, memoryFolder, 3);
        const projects = await store.list();
        seen.add(projects.length);
        if (projects.length > 0) expect(await filesAfter(disk, memoryFolder)).toEqual(oldFiles);
        else {
          // What was left behind is in nobody's way, and it is cleared away.
          valueOf(await store.create({ files: oldFiles }));
          expect(await leftOvers(disk, memoryFolder)).toEqual([]);
        }
      }
    }
    expect([...seen].sort()).toEqual([0, 1]);
  });
});
