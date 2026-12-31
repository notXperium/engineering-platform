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
      Object.entries({ together: nodeDisk, 'in turn': inTurn(nodeDisk) }).map(
        async ([name, disk]) => {
          const store = createProjectStore({
            folder: await newFolder(),
            format: currentFormat(referenceSchema),
            clock: createFixedClock(),
            disk,
          });
          const handle = valueOf(await store.create({ files: writeProject(graph) }));
          return { name, store, handle, milliseconds: [] as number[] };
        },
      ),
    );
    for (let run = 0; run < WRITES; run++) {
      const files = filesOf(graph, run);
      for (const { store, handle, milliseconds } of ways) {
        const start = performance.now();
        valueOf(await store.write(handle, files));
        milliseconds.push(performance.now() - start);
      }
    }
    for (const { store, handle } of ways) await store.close(handle);
    const measurements = ways.map(({ name, milliseconds }): Measurement => {
      return { name: `write three files, forced ${name}`, milliseconds };
    });
    console.log(`${process.platform}\n${describeMeasurements(measurements)}`);
    expect(measurements.map(({ milliseconds }) => milliseconds.length)).toEqual([WRITES, WRITES]);
  },
);
