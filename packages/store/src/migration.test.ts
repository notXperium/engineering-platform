import path from 'node:path';
import type { MigrationStep } from '@platform/core/engine';
import { dataFilePath, type ProjectFiles } from '@platform/core/model';
import type { ProjectStore } from '@platform/core/ports';
import {
  createFixedClock,
  createMemoryStore,
  fixedProcesses,
  loadBrokenProject,
  loadEdgeCases,
  MemoryDisk,
  memoryFolder,
  sampleFormat,
  sampleMigration,
} from '@platform/testing';
import { allFiles, problemOf, valueOf } from '@platform/testing/store-contract';
import { describe, expect, it } from 'vitest';
import type { ProjectFormat } from './index.ts';

const notes = dataFilePath('notes');
const requirements = dataFilePath('requirements');

interface World {
  readonly disk: MemoryDisk;
  /** Starts the application, without anything else with its present format. */
  readonly start: (format?: ProjectFormat) => ProjectStore;
  readonly add: (files: ProjectFiles) => Promise<string>;
}

/** Each test has its own, so none can notice what another one does. */
function begin(): World {
  const disk = new MemoryDisk();
  const clock = createFixedClock('2027-01-05T09:00:00Z');
  const processes = fixedProcesses(1);
  const start = (format?: ProjectFormat): ProjectStore =>
    createMemoryStore({ disk, clock, processes, ...(format && { format }) });
  const add = async (files: ProjectFiles): Promise<string> => {
    const store = start();
    const handle = valueOf(await store.create({ files }));
    await store.close(handle);
    return handle.projectId;
  };
  return { disk, start, add };
}

describe('a project of an older format', () => {
  it('is brought up to date when it is opened, after a backup', async () => {
    const { disk, start, add } = begin();
    const files = loadEdgeCases();
    const id = await add(files);
    const store = start(sampleFormat());
    const [before] = await store.list();
    expect(before).toMatchObject({ formatVersion: 1, objectCount: 18 });
    expect(before).not.toHaveProperty('problem');

    const opened = valueOf(await store.open(id));
    expect(opened.files['project.json']).toContain('"formatVersion": 2');
    expect(opened.files['data/memos.jsonl']).toBe(files[notes]);
    expect(opened.files).not.toHaveProperty([notes]);
    expect(opened.files[requirements]).toContain('"weight":');
    expect(opened.graph.objects()).toHaveLength(18);

    // On the disk stands what was given back, and the store knows it.
    expect(valueOf(await store.checkForChanges(opened.handle))).toBe(false);
    expect(valueOf(await store.reload(opened.handle)).files).toEqual(opened.files);
    const [after] = await store.list();
    expect(after?.formatVersion).toBe(2);
    expect(after?.backups.map(({ reason }) => reason)).toEqual(['daily', 'migration']);

    const copy = path.join(memoryFolder, 'backups', id, '2027-01-05T09-00-00Z-migration');
    const latin1 = Object.entries(files).map(([name, text]) => [
      name,
      Buffer.from(text).toString('latin1'),
    ]);
    expect(await allFiles(disk, copy)).toEqual(Object.fromEntries(latin1));
  });

  it('goes back to the old format with the backup, and forward again', async () => {
    const { start, add } = begin();
    const id = await add(loadEdgeCases());
    const store = start(sampleFormat());
    const opened = valueOf(await store.open(id));
    await store.close(opened.handle);
    valueOf(await store.restoreBackup(id, '2027-01-05T09-00-00Z-migration'));
    expect((await store.list())[0]?.formatVersion).toBe(1);
    expect(valueOf(await store.open(id)).files).toEqual(opened.files);
  });

  it('keeps damaged lines word for word', async () => {
    const { start, add } = begin();
    const files = loadBrokenProject('line-not-json');
    const id = await add(files);
    const opened = valueOf(await start(sampleFormat()).open(id));
    const text = Object.values(files).join('');
    const reported = opened.graph.notes.setAside.map((line) => line.text);
    expect(reported.length).toBeGreaterThan(0);
    for (const line of reported) expect(text).toContain(line);
  });

  const failingStep: MigrationStep = {
    from: 1,
    migrate: () => {
      throw new Error('broken');
    },
  };
  const damagingStep: MigrationStep = {
    from: 1,
    migrate: (files) => ({ ...sampleMigration.migrate(files), 'schema.json': 'no JSON' }),
  };

  it.each([
    ['a step fails', [failingStep], { code: 'failed-step', version: 1 }],
    ['a step is missing', [], { code: 'missing-step', version: 1 }],
    ['the result cannot be read', [damagingStep], { code: 'unreadable-file', file: 'schema.json' }],
  ])('stays as it is if %s, and the backup is named', async (_, steps, cause) => {
    const { disk, start, add } = begin();
    const id = await add(loadEdgeCases());
    const project = path.join(memoryFolder, 'projects');
    const before = await allFiles(disk, project);
    const store = start(sampleFormat(steps));
    const backupId = '2027-01-05T09-00-00Z-migration';
    expect(await store.open(id)).toMatchObject({
      ok: false,
      problem: {
        code: 'migration-failed',
        message: {
          key: 'error.store.migration-failed',
          params: { version: 2, backup: backupId },
        },
        cause,
        backupId,
      },
    });
    expect(await allFiles(disk, project)).toEqual(before);
    expect((await store.list())[0]?.backups.map((backup) => backup.id)).toEqual([backupId]);
    valueOf(await start().open(id));
  });

  it('gets one copy, however often it is tried', async () => {
    const { disk, start, add } = begin();
    const id = await add(loadEdgeCases());
    const store = start(sampleFormat([failingStep]));
    const kept = async (): Promise<number> => (await store.list())[0]?.backups.length ?? 0;
    const first = await store.open(id);
    expect(first).toMatchObject({ problem: { backupId: '2027-01-05T09-00-00Z-migration' } });
    for (let time = 0; time < 3; time++) expect(await store.open(id)).toEqual(first);
    expect(await kept()).toBe(1);

    // Another state gets its own copy.
    const root = path.join(memoryFolder, 'projects', 'grenzfalle-000000', '.platform');
    await disk.remove(path.join(root, notes));
    expect(await store.open(id)).toMatchObject({
      problem: { backupId: '2027-01-05T09-00-00Z-migration-2' },
    });
    expect(await store.open(id)).toMatchObject({
      problem: { backupId: '2027-01-05T09-00-00Z-migration-2' },
    });
    expect(await kept()).toBe(2);
  });

  it('never leaves its folder, whatever names a step makes up', async () => {
    const { disk, start, add } = begin();
    const id = await add(loadEdgeCases());
    const before = await allFiles(disk, path.join(memoryFolder, 'projects'));
    const step: MigrationStep = {
      from: 1,
      migrate: (files) => ({ ...sampleMigration.migrate(files), '../../outside.jsonl': '{}' }),
    };
    expect((await start(sampleFormat([step])).open(id)).ok).toBe(false);
    expect(await allFiles(disk, path.join(memoryFolder, 'projects'))).toEqual(before);
  });

  it('is not touched if the backup fails', async () => {
    const { disk, start, add } = begin();
    const id = await add(loadEdgeCases());
    const before = await allFiles(disk, memoryFolder);
    // Somebody has put a file where the backups go.
    await disk.write(path.join(memoryFolder, 'backups'), Buffer.from('x'));
    expect(problemOf(await start(sampleFormat()).open(id))).toBe('disk-failed');
    await disk.remove(path.join(memoryFolder, 'backups'));
    expect(await allFiles(disk, memoryFolder)).toEqual(before);
  });
});

describe('a project of a newer format', () => {
  it('is neither opened nor changed, nor finished if a write was interrupted', async () => {
    const { disk, start, add } = begin();
    const id = await add(loadEdgeCases());
    const opened = valueOf(await start(sampleFormat()).open(id));
    expect(opened.files['project.json']).toContain('"formatVersion": 2');
    const before = await allFiles(disk, memoryFolder);
    // The lock above is still there; it is not even looked at.
    const store = start();
    expect(problemOf(await store.open(id))).toBe('newer-format');
    const [entry] = await store.list();
    expect(entry).toMatchObject({ id, formatVersion: 2, problem: { code: 'newer-format' } });
    expect(await allFiles(disk, memoryFolder)).toEqual(before);

    const root = path.join(memoryFolder, 'projects', 'grenzfalle-000000', '.platform');
    await disk.write(path.join(root, 'data', 'notes.jsonl.next'), Buffer.from('x'));
    const interrupted = await allFiles(disk, memoryFolder);
    expect(problemOf(await store.open(id))).toBe('newer-format');
    expect(await allFiles(disk, memoryFolder)).toEqual(interrupted);
  });
});
