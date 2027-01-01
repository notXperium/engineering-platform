// How long it takes to compare 2,000 files with the model: a line of
// 05-teststrategie.md, section 6. It runs after every hint that a file has
// changed, so it has to be quick. Only the comparison itself is measured, which
// is a function of values; reading the disk is the matter of another package.

import { reconcile, type FileState, type FilesMemory } from '@platform/module-resources/model';
import { createManyFiles, withMoved, withSavedAndNew, type ManyFiles } from '@platform/testing';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { medianOf, speedOf, startComparison, type Comparison } from './computer-speed.ts';
import { describeSpeed, limitHere } from './time-limits.ts';

const FILES = 2000;
const LIMIT = 50;
// Where many files are asked about, the limit is twice the slowest median that
// any system has shown on GitHub: 48.6 and 165.9 ms, both on macOS. The lines
// that it comes from are in docs/plan/v0.1b/ap04b-grenzen.md; the rule is in
// 05-teststrategie.md, section 6.
const LIMIT_500_ASKED = 100;
const LIMIT_ALL_ASKED = 400;
const RUNS = 15;

const unchanged = createManyFiles(FILES);
interface Case {
  readonly what: string;
  readonly files: ManyFiles;
  /** What comes out, and for how many files. */
  readonly state: FileState;
  readonly count: number;
  readonly limit: number;
}
const cases: readonly Case[] = [
  {
    what: 'nothing has changed',
    files: unchanged,
    state: 'present',
    count: FILES,
    limit: LIMIT,
  },
  {
    what: 'a tenth has moved',
    files: withMoved(unchanged, (path, index) =>
      index % 10 === 0 ? path.replace(/^files\/[^/]*/, 'files/moved') : path,
    ),
    state: 'moved',
    count: FILES / 10,
    limit: LIMIT,
  },
  {
    what: 'a folder with 200 files was renamed',
    files: withMoved(unchanged, (path) => path.replace('files/folder-3/', 'files/renamed/')),
    state: 'moved',
    count: 200,
    limit: LIMIT,
  },
  // Each of these is asked about, and every run until there is an answer asks again.
  {
    what: '500 were saved and 500 are new',
    files: withSavedAndNew(unchanged, 500),
    state: 'unclear',
    count: 500,
    limit: LIMIT_500_ASKED,
  },
  {
    what: 'all were saved and as many are new',
    files: withSavedAndNew(unchanged, FILES),
    state: 'unclear',
    count: FILES,
    limit: LIMIT_ALL_ASKED,
  },
];

let comparison: Comparison;
beforeAll(async () => {
  comparison = await startComparison();
});
afterAll(() => comparison.stop());

it.each(cases)(
  '2,000 files, $what: held against the limit',
  async ({ what, files, state, count, limit }) => {
    const { known, found } = files;
    const times = { 'first run': [] as number[], 'next run': [] as number[] };
    const calculating: number[] = [];
    for (let run = 0; run < RUNS; run++) {
      let { memory }: { memory: FilesMemory } = files;
      for (const which of ['first run', 'next run'] as const) {
        calculating.push(await comparison.calculate());
        const start = performance.now();
        const result = reconcile(known, found, memory);
        times[which].push(performance.now() - start);
        expect(result.files.filter((file) => file.state === state)).toHaveLength(count);
        expect(result.questions).toHaveLength(state === 'unclear' ? count : 0);
        ({ memory } = result);
        // What has moved is in the model then, and there is nothing to measure any more.
        if (state === 'moved') break;
      }
    }
    const speed = speedOf('calculating', calculating);
    console.log(describeSpeed(speed));
    for (const [which, all] of Object.entries(times)) {
      if (all.length === 0) continue;
      const median = medianOf(all);
      console.log(
        `[speed] ${process.platform} ${process.arch} | 2,000 files, ${what}, ${which} | ` +
          `median ${median.toFixed(1)} ms, longest ${Math.max(...all).toFixed(1)} ms, ` +
          `limit ${String(limit)} ms | ${all.map((time) => time.toFixed(1)).join(' ')}`,
      );
      expect(median).toBeLessThanOrEqual(limitHere(limit, speed));
    }
  },
);
