// The disk refuses a step, and the application goes on.

import path from 'node:path';
import { dataFilePath, type ProjectFiles } from '@platform/core/model';
import type { ProjectHandle, ProjectStore } from '@platform/core/ports';
import {
  createFixedClock,
  fixedId,
  fixedProcesses,
  interruptDisk,
  loadEdgeCases,
  loadSampleProject,
  MemoryDisk,
  memoryFolder,
  referenceSchema,
  systemError,
} from '@platform/testing';
import { allFiles, problemOf, valueOf } from '@platform/testing/store-contract';
import { describe, expect, it } from 'vitest';
import type { Disk, DiskEntry } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';

const notes = dataFilePath('notes');
const links = dataFilePath('links');
const files = loadEdgeCases();
const changed = { [links]: files[links]?.replace(/^.*\n/, ''), [notes]: undefined };
const newFiles = Object.fromEntries(
  Object.entries({ ...files, ...changed }).filter(([, text]) => text !== undefined),
);

/** Lets a test refuse any step: "refuse" gives the code of the error or the error, or undefined. */
class StubbornDisk extends MemoryDisk {
  refuse: (step: string, target: string) => string | Error | undefined = () => undefined;

  async #try<T>(step: string, target: string, action: () => Promise<T>): Promise<T> {
    const refusal = this.refuse(`${step} ${path.basename(target)}`, target);
    if (refusal !== undefined) throw refusal instanceof Error ? refusal : systemError(refusal);
    return action();
  }
  override list(folder: string): Promise<readonly DiskEntry[]> {
    return this.#try('list', folder, () => super.list(folder));
  }
  override stamp(file: string): Promise<string | undefined> {
    return this.#try('stamp', file, () => super.stamp(file));
  }
  override create(file: string, content: Uint8Array): Promise<boolean> {
    return this.#try('create', file, () => super.create(file, content));
  }
  override write(file: string, content: Uint8Array): Promise<void> {
    return this.#try('write', file, () => super.write(file, content));
  }
  override makeFolder(folder: string): Promise<boolean> {
    return this.#try('make folder', folder, () => super.makeFolder(folder));
  }
  override rename(from: string, to: string): Promise<void> {
    return this.#try('rename', from, () => super.rename(from, to));
  }
  override remove(target: string): Promise<void> {
    return this.#try('remove', target, () => super.remove(target));
  }
  override syncFile(file: string): Promise<void> {
    return this.#try('force', file, () => super.syncFile(file));
  }
  override syncFolder(folder: string): Promise<void> {
    return this.#try('force folder', folder, () => super.syncFolder(folder));
  }
  override read(file: string): Promise<Uint8Array | undefined> {
    return this.#try('read', file, () => super.read(file));
  }
}

interface World {
  readonly disk: StubbornDisk;
  readonly store: ProjectStore;
  /** The project is open in this store. */
  readonly handle: ProjectHandle;
  /** How long the store has waited, in milliseconds. */
  readonly pauses: number[];
  /** Another application. */
  readonly startStore: (
    disk: Disk,
    process: number,
    others?: Readonly<Record<number, number>>,
  ) => ProjectStore;
  /** The id of a second project that is not open, if the test asks for one. */
  readonly closed: string;
  /** What another application finds if this one ends now. */
  readonly filesOnDisk: () => Promise<unknown>;
}

/** Each test has its own, so none can notice what another one does. */
async function begin({ withClosedProject = false } = {}): Promise<World> {
  const pauses: number[] = [];
  const startStore: World['startStore'] = (from, process, others = {}) =>
    createProjectStore({
      folder: memoryFolder,
      format: currentFormat(referenceSchema),
      clock: createFixedClock(),
      disk: from,
      processes: fixedProcesses(process, others),
      pause: (milliseconds) => {
        pauses.push(milliseconds);
        return Promise.resolve();
      },
    });
  const disk = new StubbornDisk();
  const store = startStore(disk, 1);
  const created = valueOf(await store.create({ files }));
  await store.close(created);
  let closed = '';
  if (withClosedProject) {
    const second = valueOf(await store.create({ files: loadSampleProject() }));
    await store.close(second);
    closed = second.projectId;
    await store.close(valueOf(await store.open(closed)).handle);
  }
  const { handle } = valueOf(await store.open(created.projectId));
  return {
    disk,
    store,
    handle,
    closed,
    pauses,
    startStore,
    filesOnDisk: async () => {
      disk.syncAll();
      const [copy] = disk.afterPowerFailure();
      if (!copy) throw new Error('No state');
      return valueOf(await startStore(copy, 2).open(handle.projectId)).files;
    },
  };
}

describe('a write the disk refuses', () => {
  it('fails as a value, keeps the old or the new files, and succeeds when made again', async () => {
    const { disk, store, handle, filesOnDisk } = await begin();
    const steps: string[] = [];
    disk.refuse = (step) => {
      steps.push(step);
      return undefined;
    };
    valueOf(await store.write(handle, changed));
    const isChanging = (step: string): boolean => !/^(read|stamp|list) /.test(step);
    const changing = steps.filter(isChanging);
    expect(changing).toHaveLength(13);
    valueOf(await store.write(handle, files));

    for (const [number, name] of changing.entries()) {
      let count = 0;
      disk.refuse = (step) => (isChanging(step) && count++ === number ? 'ENOSPC' : undefined);
      const result = await store.write(handle, changed);
      expect(result, name).toEqual({
        ok: false,
        problem: {
          code: 'disk-failed',
          system: 'ENOSPC',
          message: { key: 'error.store.disk-failed', params: { system: 'ENOSPC' } },
        },
      });
      expect([files, newFiles], name).toContainEqual(await filesOnDisk());
      valueOf(await store.write(handle, changed));
      expect(await filesOnDisk(), name).toEqual(newFiles);
      expect(valueOf(await store.checkForChanges(handle)), name).toBe(false);
      valueOf(await store.write(handle, files));
    }
  });

  it('is put in order when the project is closed', async () => {
    const { disk, store, handle } = await begin();
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EIO' : undefined);
    expect(problemOf(await store.write(handle, changed))).toBe('disk-failed');
    disk.refuse = () => undefined;
    await store.close(handle);
    const left = Object.keys(await allFiles(disk, path.join(memoryFolder, 'projects')));
    expect(left.filter((name) => /next|pending|lock/.test(name))).toEqual([]);
    expect(valueOf(await store.open(handle.projectId)).files).toEqual(newFiles);
  });

  it('still notices what somebody else has written in between', async () => {
    const { disk, store, handle } = await begin();
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EIO' : undefined);
    expect(problemOf(await store.write(handle, changed))).toBe('disk-failed');
    disk.refuse = () => undefined;
    const [project] = await disk.list(path.join(memoryFolder, 'projects'));
    const root = path.join(memoryFolder, 'projects', project?.name ?? '', '.platform');
    await disk.write(path.join(root, 'data', 'views.jsonl'), Buffer.from('{}\n'));
    expect(problemOf(await store.write(handle, changed))).toBe('changed-outside');
  });
});

describe('a file that another program holds', () => {
  it.each(['EPERM', 'EACCES', 'EBUSY'])('is renamed up to five times more (%s)', async (code) => {
    const { disk, store, handle, pauses, filesOnDisk } = await begin();
    let refusals = 5;
    disk.refuse = (step) =>
      step === 'rename links.jsonl.next' && refusals-- > 0 ? code : undefined;
    valueOf(await store.write(handle, changed));
    expect(pauses).toEqual([20, 50, 100, 200, 400]);
    expect(await filesOnDisk()).toEqual(newFiles);
  });

  it('makes the write fail if it takes longer, and the next one succeed', async () => {
    const { disk, store, handle, pauses, filesOnDisk } = await begin();
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EBUSY' : undefined);
    const result = await store.write(handle, changed);
    expect(result).toMatchObject({ problem: { code: 'disk-failed', system: 'EBUSY' } });
    expect(pauses).toHaveLength(5);
    expect(await filesOnDisk()).toEqual(newFiles);
    disk.refuse = () => undefined;
    valueOf(await store.write(handle, changed));
    expect(await filesOnDisk()).toEqual(newFiles);
  });

  it('is not waited for after other failures', async () => {
    const { disk, store, handle, pauses } = await begin();
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EIO' : undefined);
    expect(problemOf(await store.write(handle, changed))).toBe('disk-failed');
    expect(pauses).toEqual([]);
  });
});

describe('a project that could not be created', () => {
  const unfinished = async (disk: Disk): Promise<string[]> => {
    const folders = await disk.list(path.join(memoryFolder, 'projects'));
    return folders.map(({ name }) => name).filter((name) => name.startsWith('.unfinished'));
  };
  const sample = loadSampleProject();
  const withId = (number: number): ProjectFiles => ({
    ...sample,
    'project.json':
      sample['project.json']?.replace('01MA81NE40G4WXZ92EXJWH1MN5', fixedId(number)) ?? '',
  });

  it('leaves nothing behind, and can be created later', async () => {
    const { disk, store } = await begin();
    disk.refuse = (step) => (step === 'force links.jsonl' ? 'ENOSPC' : undefined);
    expect(problemOf(await store.create({ files: sample }))).toBe('disk-failed');
    expect(await unfinished(disk)).toEqual([]);
    expect(await store.list()).toHaveLength(1);
    disk.refuse = () => undefined;
    valueOf(await store.create({ files: sample }));
  });

  it('is cleared away with the next one if the application has ended', async () => {
    const { disk, startStore } = await begin();
    const interrupted = interruptDisk(disk, { step: 12, when: 'after' });
    const created = await startStore(interrupted, 3).create({ files: sample });
    expect(problemOf(created)).toBe('unexpected');
    expect(await unfinished(disk)).toHaveLength(1);
    // While the other application is still at it, nobody touches its folder.
    const whileRunning = startStore(disk, 4, { 3: 0 });
    valueOf(await whileRunning.create({ files: withId(500) }));
    expect(await unfinished(disk)).toHaveLength(1);
    valueOf(await startStore(disk, 5).create({ files: withId(501) }));
    expect(await unfinished(disk)).toEqual([]);
  });
});

describe('a backup that fails', () => {
  const failing = (step: string): string | undefined =>
    step.startsWith('make folder .unfinished') ? 'ENOSPC' : undefined;

  it('keeps another backup from being put in place', async () => {
    const { disk, store, handle } = await begin();
    valueOf(await store.write(handle, changed));
    await store.close(handle);
    const before = await allFiles(disk, memoryFolder);
    disk.refuse = failing;
    const [entry] = await store.list();
    const result = await store.restoreBackup(handle.projectId, entry?.backups[0]?.id ?? '');
    expect(problemOf(result)).toBe('disk-failed');
    expect(await allFiles(disk, memoryFolder)).toEqual(before);
    disk.refuse = () => undefined;
    expect(valueOf(await store.open(handle.projectId)).files).toEqual(newFiles);
  });

  it('does not keep the project closed if it is the daily one, but is told', async () => {
    const { disk, store, handle } = await begin();
    await store.close(handle);
    await disk.remove(path.join(memoryFolder, 'backups'));
    disk.refuse = failing;
    const opened = valueOf(await store.open(handle.projectId));
    expect(opened.files).toEqual(files);
    expect(opened.backupProblem).toMatchObject({ code: 'disk-failed', system: 'ENOSPC' });
  });
});

describe('a file that somebody else changes while the store is writing', () => {
  const others = '{"id":"of somebody else"}\n';

  it('is never taken for the own one, from the moment it has its place', async () => {
    const steps: string[] = [];
    const first = await begin();
    first.disk.refuse = (step) => void steps.push(step);
    valueOf(await first.store.write(first.handle, changed));
    const placed = steps.indexOf('rename links.jsonl.next');
    const later = steps.slice(placed + 1);
    // Among them the forcing of the folders, which takes longest.
    expect(later.filter((step) => step.startsWith('force folder')).length).toBeGreaterThan(1);

    for (const number of later.keys()) {
      const { disk, store, handle } = await begin();
      const root = path.join(memoryFolder, 'projects', 'grenzfalle-000000', '.platform');
      const file = path.join(root, 'data', 'links.jsonl');
      let count = 0;
      const writing: Promise<void>[] = [];
      disk.refuse = () => {
        if (count++ === placed + 1 + number) {
          writing.push(MemoryDisk.prototype.write.call(disk, file, Buffer.from(others)));
        }
        return undefined;
      };
      valueOf(await store.write(handle, changed));
      await Promise.all(writing);
      disk.refuse = () => undefined;
      expect(valueOf(await store.checkForChanges(handle)), later[number]).toBe(true);
      const again = await store.write(handle, { [links]: files[links] });
      expect(problemOf(again), later[number]).toBe('changed-outside');
      expect(Buffer.from((await disk.read(file)) ?? []).toString()).toBe(others);
    }
  });
});

describe('looking for changes', () => {
  it('reads no file again that looks as it was left', async () => {
    const { disk, store, handle } = await begin();
    disk.refuse = (step) => (step.startsWith('read ') ? 'EIO' : undefined);
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
    disk.refuse = () => undefined;
    valueOf(await store.write(handle, changed));
    // The first look after a write compares the content of what was written.
    const read: string[] = [];
    disk.refuse = (step) => void (step.startsWith('read ') && read.push(step));
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
    expect(read).toEqual(['read links.jsonl']);
    disk.refuse = (step) => (step.startsWith('read ') ? 'EIO' : undefined);
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
  });
});

describe('whatever goes wrong', () => {
  const failures = [
    ['the system refuses', systemError('EIO')],
    ['Node itself refuses', systemError('ERR_FS_FILE_TOO_LARGE')],
    ['there is a mistake in the program', new TypeError('undefined is not a function')],
  ] as const;

  // Several hundred projects are created for this.
  it.each(failures)(
    'no function of the port throws: %s',
    { timeout: 60_000 },
    async (_, failure) => {
      const daily = '2026-01-01T00-00-00Z-daily';
      const calls: readonly [string, (world: World) => Promise<unknown>][] = [
        ['list', ({ store }) => store.list()],
        ['create', ({ store }) => store.create({ files: loadSampleProject() })],
        ['open', ({ store, closed }) => store.open(closed)],
        ['write', ({ store, handle }) => store.write(handle, changed)],
        ['checkpoint', ({ store, handle }) => store.checkpoint(handle, 'migration')],
        ['checkForChanges', ({ store, handle }) => store.checkForChanges(handle)],
        ['reload', ({ store, handle }) => store.reload(handle)],
        ['close', ({ store, handle }) => store.close(handle)],
        ['restoreBackup', ({ store, closed }) => store.restoreBackup(closed, daily)],
        ['setListed', ({ store, closed }) => store.setListed(closed, false)],
        ['locate', ({ store, closed }) => store.locate(closed)],
        ['readLocal', ({ store, handle }) => store.readLocal(handle, 'ui')],
        ['writeLocal', ({ store, handle }) => store.writeLocal(handle, 'ui', '{}')],
      ];
      const needsClosed = ['list', 'open', 'restoreBackup', 'setListed', 'locate'];
      for (const [name, call] of calls) {
        let hasEveryStepFailed = false;
        for (let number = 0; !hasEveryStepFailed; number++) {
          const world = await begin({ withClosedProject: needsClosed.includes(name) });
          let count = 0;
          world.disk.refuse = () => (count++ === number ? failure : undefined);
          const outcome = await call(world).then(
            () => 'a value',
            () => 'thrown',
          );
          expect(outcome, `${name}, step ${number}`).toBe('a value');
          hasEveryStepFailed = count <= number;
        }
      }
    },
  );

  it.each(failures)('the other projects stay in the list: %s', async (_, failure) => {
    const { disk, store, closed, handle } = await begin({ withClosedProject: true });
    await store.close(handle);
    const { folder } = valueOf(await store.locate(closed));
    disk.refuse = (step, target) =>
      step === 'read functions.jsonl' && target.startsWith(folder) ? failure : undefined;
    const entries = await store.list();
    expect(entries.map(({ id }) => id).sort()).toEqual([closed, handle.projectId].sort());
    const sound = entries.filter(({ problem }) => problem === undefined);
    expect(sound.map(({ id }) => id)).toEqual([handle.projectId]);
  });
});

describe('a disk that cannot be read', () => {
  it('leaves the project in the list, with the reason', async () => {
    const { disk, store, handle } = await begin();
    await store.close(handle);
    disk.refuse = (step) => (step === 'read elements.jsonl' ? 'EIO' : undefined);
    const [entry] = await store.list();
    expect(entry).toMatchObject({ id: handle.projectId, problem: { system: 'EIO' } });
    expect(problemOf(await store.open(handle.projectId))).toBe('disk-failed');
    disk.refuse = () => undefined;
    valueOf(await store.open(handle.projectId));
  });

  it('never tells the folder of the user', async () => {
    const { disk, store, handle } = await begin();
    await store.close(handle);
    disk.refuse = (step) => (step.startsWith('read ') ? 'EACCES' : undefined);
    const told = JSON.stringify([await store.list(), await store.open(handle.projectId)]);
    expect(told).toContain('EACCES');
    expect(told).not.toContain(memoryFolder);
  });
});
