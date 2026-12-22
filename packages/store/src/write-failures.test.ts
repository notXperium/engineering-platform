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
import { beforeEach, describe, expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';

const notes = dataFilePath('notes');
const links = dataFilePath('links');
const files = loadEdgeCases();
const changed = { [links]: files[links]?.replace(/^.*\n/, ''), [notes]: undefined };
const newFiles = Object.fromEntries(
  Object.entries({ ...files, ...changed }).filter(([, text]) => text !== undefined),
);

/** Lets a test refuse any step: "refuse" gives the code of the error, or undefined. */
class StubbornDisk extends MemoryDisk {
  refuse: (step: string) => string | undefined = () => undefined;

  async #try<T>(step: string, target: string, action: () => Promise<T>): Promise<T> {
    const code = this.refuse(`${step} ${path.basename(target)}`);
    if (code !== undefined) throw systemError(code);
    return action();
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

let disk: StubbornDisk;
let store: ProjectStore;
let handle: ProjectHandle;
let pauses: number[];

function startStore(
  from: Disk,
  process: number,
  others: Readonly<Record<number, number>> = {},
): ProjectStore {
  return createProjectStore({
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
}

beforeEach(async () => {
  pauses = [];
  disk = new StubbornDisk();
  store = startStore(disk, 1);
  await store.close(valueOf(await store.create({ files })));
  const [project] = await store.list();
  handle = valueOf(await store.open(project?.id ?? '')).handle;
});

/** What another application finds if this one ends now. */
async function filesOnDisk(): Promise<unknown> {
  disk.syncAll();
  const [copy] = disk.afterPowerFailure();
  if (!copy) throw new Error('No state');
  return valueOf(await startStore(copy, 2).open(handle.projectId)).files;
}

describe('a write the disk refuses', () => {
  it('fails as a value, keeps the old or the new files, and succeeds when made again', async () => {
    const steps: string[] = [];
    disk.refuse = (step) => {
      steps.push(step);
      return undefined;
    };
    valueOf(await store.write(handle, changed));
    const changing = steps.filter((step) => !step.startsWith('read'));
    expect(changing).toHaveLength(14);
    valueOf(await store.write(handle, files));

    for (const [number, name] of changing.entries()) {
      let count = 0;
      disk.refuse = (step) =>
        !step.startsWith('read') && count++ === number ? 'ENOSPC' : undefined;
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
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EIO' : undefined);
    expect(problemOf(await store.write(handle, changed))).toBe('disk-failed');
    disk.refuse = () => undefined;
    await store.close(handle);
    const left = Object.keys(await allFiles(disk, path.join(memoryFolder, 'projects')));
    expect(left.filter((name) => /next|pending|lock/.test(name))).toEqual([]);
    expect(valueOf(await store.open(handle.projectId)).files).toEqual(newFiles);
  });

  it('still notices what somebody else has written in between', async () => {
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
    let refusals = 5;
    disk.refuse = (step) =>
      step === 'rename links.jsonl.next' && refusals-- > 0 ? code : undefined;
    valueOf(await store.write(handle, changed));
    expect(pauses).toEqual([20, 50, 100, 200, 400]);
    expect(await filesOnDisk()).toEqual(newFiles);
  });

  it('makes the write fail if it takes longer, and the next one succeed', async () => {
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
    disk.refuse = (step) => (step === 'rename links.jsonl.next' ? 'EIO' : undefined);
    expect(problemOf(await store.write(handle, changed))).toBe('disk-failed');
    expect(pauses).toEqual([]);
  });
});

describe('a project that could not be created', () => {
  const unfinished = async (): Promise<string[]> => {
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
    disk.refuse = (step) => (step === 'force links.jsonl' ? 'ENOSPC' : undefined);
    expect(problemOf(await store.create({ files: sample }))).toBe('disk-failed');
    expect(await unfinished()).toEqual([]);
    expect(await store.list()).toHaveLength(1);
    disk.refuse = () => undefined;
    valueOf(await store.create({ files: sample }));
  });

  it('is cleared away with the next one if the application has ended', async () => {
    const interrupted = interruptDisk(disk, { step: 12, when: 'after' });
    await expect(startStore(interrupted, 3).create({ files: sample })).rejects.toThrow();
    expect(await unfinished()).toHaveLength(1);
    // While the other application is still at it, nobody touches its folder.
    const whileRunning = startStore(disk, 4, { 3: 0 });
    valueOf(await whileRunning.create({ files: withId(500) }));
    expect(await unfinished()).toHaveLength(1);
    valueOf(await startStore(disk, 5).create({ files: withId(501) }));
    expect(await unfinished()).toEqual([]);
  });
});

describe('a backup that fails', () => {
  const failing = (step: string): string | undefined =>
    step.startsWith('make folder .unfinished') ? 'ENOSPC' : undefined;

  it('keeps another backup from being put in place', async () => {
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
    await store.close(handle);
    await disk.remove(path.join(memoryFolder, 'backups'));
    disk.refuse = failing;
    const opened = valueOf(await store.open(handle.projectId));
    expect(opened.files).toEqual(files);
    expect(opened.backupProblem).toMatchObject({ code: 'disk-failed', system: 'ENOSPC' });
  });
});

describe('looking for changes', () => {
  it('reads no file again that looks as it was left', async () => {
    disk.refuse = (step) => (step.startsWith('read ') ? 'EIO' : undefined);
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
    disk.refuse = () => undefined;
    valueOf(await store.write(handle, changed));
    disk.refuse = (step) => (step.startsWith('read ') ? 'EIO' : undefined);
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
  });
});

describe('a disk that cannot be read', () => {
  it('leaves the project in the list, with the reason', async () => {
    await store.close(handle);
    disk.refuse = (step) => (step === 'read elements.jsonl' ? 'EIO' : undefined);
    const [entry] = await store.list();
    expect(entry).toMatchObject({ id: handle.projectId, problem: { system: 'EIO' } });
    expect(problemOf(await store.open(handle.projectId))).toBe('disk-failed');
    disk.refuse = () => undefined;
    valueOf(await store.open(handle.projectId));
  });

  it('never tells the folder of the user', async () => {
    await store.close(handle);
    disk.refuse = (step) => (step.startsWith('read ') ? 'EACCES' : undefined);
    const told = JSON.stringify([await store.list(), await store.open(handle.projectId)]);
    expect(told).toContain('EACCES');
    expect(told).not.toContain(memoryFolder);
  });
});
