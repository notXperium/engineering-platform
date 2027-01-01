import { dataFilePath, writeDataFile, writeProject, type Graph } from '@platform/core/model';
import { createFixedClock, createLargeProject, referenceSchema } from '@platform/testing';
import {
  describeMeasurements,
  measureStore,
  type Measurement,
} from '@platform/testing/measure-store';
import { valueOf } from '@platform/testing/store-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

// No limit is checked here: other tests run at the same time. AP12 does that.
it(
  'works with a large and a small project; the times are printed',
  { timeout: 180_000 },
  async () => {
    const measurements = await measureStore(5);
    console.log(`${process.platform}\n${describeMeasurements(measurements)}`);
    expect(measurements).toHaveLength(10);
  },
);

/** Forces one file after the other to the disk, as the store did in v0.1a. */
function inTurn(disk: Disk): Disk {
  let last: Promise<void> = Promise.resolve();
  return {
    ...disk,
    write: async (file, content) => {
      await last.catch(() => undefined);
      await disk.write(file, content);
    },
    syncFile: (file) => (last = disk.syncFile(file)),
  };
}

/** Adds up how long the steps of each kind take. Those at the same time count each for itself. */
function timed(disk: Disk, spent: Map<string, number>): Disk {
  const time = async <T>(name: string, action: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    try {
      return await action();
    } finally {
      spent.set(name, (spent.get(name) ?? 0) + performance.now() - start);
    }
  };
  return {
    ...disk,
    read: (file) => time('read', () => disk.read(file)),
    stamp: (file) => time('stamp', () => disk.stamp(file)),
    list: (folder) => time('list', () => disk.list(folder)),
    write: (file, content) => time('write', () => disk.write(file, content)),
    rename: (from, to) => time('rename', () => disk.rename(from, to)),
    remove: (target) => time('remove', () => disk.remove(target)),
    syncFile: (file) => time('force files', () => disk.syncFile(file)),
    syncFolder: (folder) => time('force folders', () => disk.syncFolder(folder)),
  };
}

const WRITES = 12;
const types = ['elements', 'links', 'requirements'];

function filesOf(graph: Graph, run: number): Record<string, string | undefined> {
  const [element] = graph.objects('element');
  const [requirement] = graph.objects('requirement');
  const link = graph.links()[run];
  if (!element || !requirement || !link) throw new Error('The project is too small');
  const title = `Changed ${run}`;
  const next = graph.with({
    putObjects: [
      { ...element, title },
      { ...requirement, title },
    ],
    deleteLinks: [link.id],
  });
  return Object.fromEntries(types.map((type) => [dataFilePath(type), writeDataFile(next, type)]));
}

// Computers differ more than the two ways do. So both take turns on the same one.
it(
  'writes three files with their forcing at the same time and in turn; the times are printed',
  { timeout: 180_000 },
  async () => {
    const graph = createLargeProject({ objects: 5000, links: 15_000 });
    const ways = await Promise.all(
      Object.entries({ together: (disk: Disk) => disk, 'in turn': inTurn }).map(
        async ([name, way]) => {
          const spent = new Map<string, number>();
          const store = createProjectStore({
            folder: await newFolder(),
            format: currentFormat(referenceSchema),
            clock: createFixedClock(),
            disk: way(timed(nodeDisk, spent)),
          });
          const handle = valueOf(await store.create({ files: writeProject(graph) }));
          spent.clear();
          return { name, store, handle, spent, milliseconds: [] as number[] };
        },
      ),
    );
    for (let run = 0; run < WRITES; run++) {
      const files = filesOf(graph, run);
      // Neither is always the first.
      for (const { store, handle, milliseconds } of run % 2 ? ways : ways.toReversed()) {
        const start = performance.now();
        valueOf(await store.write(handle, files));
        milliseconds.push(performance.now() - start);
      }
    }
    const measurements = ways.map(({ name, milliseconds }): Measurement => {
      return { name: `write three files, forced ${name}`, milliseconds };
    });
    const shares = ways.map(({ name, spent }) => {
      const each = [...spent].map(([step, time]) => `${step} ${(time / WRITES).toFixed(1)}`);
      return `in one write, forced ${name}, in ms: ${each.join(', ')}`;
    });
    for (const { store, handle } of ways) await store.close(handle);
    console.log([process.platform, describeMeasurements(measurements), ...shares].join('\n'));
    expect(measurements.map(({ milliseconds }) => milliseconds.length)).toEqual([WRITES, WRITES]);
  },
);
