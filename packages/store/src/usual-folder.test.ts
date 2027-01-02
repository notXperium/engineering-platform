// Back to the usual folder of the projects, for when the chosen one is gone for
// ever (06-speicher.md, section 1). Only the setting changes.

import path from 'node:path';
import type { ProjectStore } from '@platform/core/ports';
import {
  createFailingDisk,
  createFixedClock,
  fixedProcesses,
  loadEdgeCases,
  loadSampleProject,
  MemoryDisk,
  memoryFolder,
  referenceSchema,
  systemError,
} from '@platform/testing';
import { allFiles, problemOf, quietly, valueOf } from '@platform/testing/store-contract';
import { expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';

const usual = path.join(memoryFolder, 'projects');
const chosen = path.resolve('/drive/projects');
const settings = path.join(memoryFolder, 'settings.json');

const startStore = (disk: Disk, application = 1): ProjectStore =>
  createProjectStore({
    folder: memoryFolder,
    format: currentFormat(referenceSchema),
    clock: createFixedClock(),
    disk,
    processes: fixedProcesses(application, { 1: 0, 2: 0 }),
    pause: () => Promise.resolve(),
  });

/** Two projects in the chosen folder, one of them off the list. */
async function begin() {
  const disk = new MemoryDisk();
  const store = startStore(disk);
  for (const files of [loadEdgeCases(), loadSampleProject()]) {
    await store.close(valueOf(await store.create({ files })));
  }
  const { ok, forTrash } = await store.moveProjects(chosen, quietly);
  expect(ok).toBe(true);
  for (const folder of forTrash) await disk.remove(folder);
  const [first, second] = await store.list();
  const ids = [first?.id ?? '', second?.id ?? ''] as const;
  valueOf(await store.setListed(ids[0], false));
  return { disk, store, ids, folder: () => store.projectsFolder().then(valueOf) };
}

it('counts again when the chosen one is gone, and nothing else changes', async () => {
  const { disk, store, folder } = await begin();
  await disk.rename(chosen, `${chosen}-away`);
  expect((await folder()).problem?.code).toBe('projects-folder-missing');
  const before = await allFiles(disk, path.parse(memoryFolder).root);
  valueOf(await store.useUsualFolder());
  expect(await folder()).toEqual({ folder: usual });
  const after = await allFiles(disk, path.parse(memoryFolder).root);
  // The setting of the other kind stays, and no file but this one is different.
  const changed = Object.keys({ ...before, ...after }).filter(
    (name) => before[name] !== after[name],
  );
  expect(changed.map((name) => path.basename(name))).toEqual(['settings.json']);
  const text = new TextDecoder().decode(await disk.read(settings));
  expect(Object.keys(JSON.parse(text) as object)).toEqual(['unlistedProjects']);
  // A project can be created again.
  await store.close(valueOf(await store.create({ files: loadSampleProject() })));
  expect(await store.list()).toHaveLength(1);
});

it('counts again also if the chosen one is there, and if it counts already', async () => {
  const { store, folder } = await begin();
  for (let count = 0; count < 2; count++) {
    valueOf(await store.useUsualFolder());
    expect(await folder()).toEqual({ folder: usual });
  }
});

it('is refused while a project is open, here or in another application', async () => {
  const { disk, store, ids, folder } = await begin();
  const { handle } = valueOf(await store.open(ids[1]));
  expect(problemOf(await store.useUsualFolder())).toBe('project-in-use');
  expect(problemOf(await startStore(disk, 2).useUsualFolder())).toBe('project-in-use');
  // Its drive is gone, but it is still open.
  await disk.rename(chosen, `${chosen}-away`);
  expect(problemOf(await store.useUsualFolder())).toBe('project-in-use');
  expect((await folder()).folder).toBe(chosen);
  await store.close(handle);
  valueOf(await store.useUsualFolder());
});

it('is refused while the projects are being moved', async () => {
  const { store, folder } = await begin();
  const other = path.resolve('/other');
  const moving = store.moveProjects(other, quietly);
  expect(problemOf(await store.useUsualFolder())).toBe('project-in-use');
  expect((await moving).ok).toBe(true);
  expect(await folder()).toEqual({ folder: other });
  valueOf(await store.useUsualFolder());
});

it('says so if the setting cannot be written, and the chosen one still counts', async () => {
  const { disk } = await begin();
  const failing = createFailingDisk(disk);
  const store = startStore(failing.disk);
  failing.failWith((name) => (name.includes('settings') ? systemError('ENOSPC') : undefined));
  expect(problemOf(await store.useUsualFolder())).toBe('disk-failed');
  expect((await store.projectsFolder().then(valueOf)).folder).toBe(chosen);
});
