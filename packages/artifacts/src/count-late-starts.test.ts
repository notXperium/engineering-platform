// Only for one run at GitHub: how often a change right after the start is missed.

import * as fs from 'node:fs/promises';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { watchFolder, watchWithLibrary, type WatchFolder } from './folder-watch.ts';

const newFolder = temporaryFolders();
const ROUNDS = 200;
const PATIENCE_MS = 1500;

const waitFor = async (isThere: () => boolean): Promise<number> => {
  const start = performance.now();
  while (!isThere() && performance.now() - start < PATIENCE_MS) {
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  return isThere() ? performance.now() - start : Number.NaN;
};
const busy = 'for (;;) Math.sqrt(Math.random());';

it.each<[string, WatchFolder, number]>([
  ['library', watchWithLibrary, 0],
  ['library, eight busy threads beside', watchWithLibrary, 8],
  ['with the mark', watchFolder, 0],
  ['with the mark, eight busy threads beside', watchFolder, 8],
])('counts: %s', { timeout: 900_000 }, async (what, watch, threads) => {
  const workers = Array.from({ length: threads }, () => new Worker(busy, { eval: true }));
  const counts = { heard: 0, missed: 0, 'missed, but a second one 100 ms later heard': 0 };
  const starts: number[] = [];
  const hearing: number[] = [];
  for (let round = 0; round < ROUNDS; round++) {
    const folder = await newFolder();
    await fs.mkdir(path.join(folder, 'deep'));
    const [first, second] = [path.join(folder, 'deep', 'a'), path.join(folder, 'deep', 'b')];
    const heard = new Set<string>();
    const start = performance.now();
    const stop = await watch(folder, [], (changes) => {
      for (const { place } of changes ?? []) heard.add(place);
    });
    starts.push(performance.now() - start);
    await fs.writeFile(first, 'a');
    const time = await waitFor(() => heard.has(first));
    if (Number.isNaN(time)) {
      counts.missed += 1;
      await new Promise((resolve) => setTimeout(resolve, 100));
      await fs.writeFile(second, 'b');
      if (!Number.isNaN(await waitFor(() => heard.has(second)))) {
        counts['missed, but a second one 100 ms later heard'] += 1;
      }
    } else {
      counts.heard += 1;
      hearing.push(time);
    }
    await stop();
  }
  for (const worker of workers) await worker.terminate();
  const line = (all: number[]) => {
    const sorted = all.toSorted((a, b) => a - b);
    const at = (part: number) => (sorted[Math.floor((sorted.length - 1) * part)] ?? 0).toFixed(1);
    return `median ${at(0.5)}, 95 of 100 ${at(0.95)}, longest ${at(1)} ms`;
  };
  console.log(
    `[late start] ${process.platform} | ${what} | ${JSON.stringify(counts)} | ` +
      `start: ${line(starts)} | until heard: ${line(hearing)}`,
  );
  expect(counts.heard + counts.missed).toBe(ROUNDS);
});
