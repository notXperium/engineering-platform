// How long it takes to compare 2,000 files with the model: a line of
// 05-teststrategie.md, section 6. It runs after every hint that a file has
// changed, so it has to be quick. Only the comparison itself is measured, which
// is a function of values; reading the disk is the matter of another package.

import { reconcile, type FileState } from '@platform/module-resources/model';
import { createManyFiles, withMoved, type ManyFiles } from '@platform/testing';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { medianOf, speedOf, startComparison, type Comparison } from './computer-speed.ts';
import { describeSpeed, limitHere } from './time-limits.ts';

const FILES = 2000;
const LIMIT = 50;
const RUNS = 15;

const unchanged = createManyFiles(FILES);
const cases: readonly (readonly [string, ManyFiles, FileState, number])[] = [
  ['nothing has changed', unchanged, 'present', FILES],
  [
    'a tenth has moved',
    withMoved(unchanged, (path, index) =>
      index % 10 === 0 ? path.replace(/^files\/[^/]*/, 'files/moved') : path,
    ),
    'moved',
    FILES / 10,
  ],
  [
    'a folder with 200 files was renamed',
    withMoved(unchanged, (path) => path.replace('files/folder-3/', 'files/renamed/')),
    'moved',
    200,
  ],
];

let comparison: Comparison;
beforeAll(async () => {
  comparison = await startComparison();
});
afterAll(() => comparison.stop());

it.each(cases)('2,000 files, %s: held against the limit', async (what, files, state, count) => {
  const { known, found, memory } = files;
  const times: number[] = [];
  const calculating: number[] = [];
  for (let run = 0; run < RUNS; run++) {
    calculating.push(await comparison.calculate());
    const start = performance.now();
    const result = reconcile(known, found, memory);
    times.push(performance.now() - start);
    expect(result.questions).toEqual([]);
    expect(result.files.filter((file) => file.state === state)).toHaveLength(count);
  }
  const speed = speedOf('calculating', calculating);
  const median = medianOf(times);
  console.log(describeSpeed(speed));
  console.log(
    `[speed] ${process.platform} ${process.arch} | 2,000 files, ${what} | ` +
      `median ${median.toFixed(1)} ms, longest ${Math.max(...times).toFixed(1)} ms, ` +
      `limit ${String(LIMIT)} ms | ${times.map((time) => time.toFixed(1)).join(' ')}`,
  );
  expect(median).toBeLessThanOrEqual(limitHere(LIMIT, speed));
});
