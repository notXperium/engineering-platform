// How long it takes to read the files of a project when nothing has changed, and to
// hear of a file that was renamed: two lines of 05-teststrategie.md, section 6, as far
// as the disk is concerned. Comparing them with the model is measured in
// reconcile-speed.test.ts.

import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createWorkFiles } from '@platform/artifacts';
import type { FilesResult, WorkFolder } from '@platform/core/ports';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { speedOf, startComparison, type Comparison } from './computer-speed.ts';
import { holdAgainstLimits, type Measured } from './time-limits.ts';

const FILES = 2000;
const FOLDERS = 40;
/** 200 MB in all: from 20 to 180 KB each. */
const SMALLEST = 20_000;
const STEP = 80;
const RUNS = 15;
const RENAMES = 11;
const LIMIT = 1000;
const LONG = { timeout: 300_000 };

let comparison: Comparison;
let project: string;
beforeAll(async () => {
  comparison = await startComparison();
  project = await mkdtemp(path.join(await realpath(tmpdir()), 'files-speed-'));
});
afterAll(async () => {
  await comparison.stop();
  await rm(project, { recursive: true, force: true, maxRetries: 5 });
}, LONG.timeout);

const valueOf = <T>(result: FilesResult<T>): T => {
  if (!result.ok) throw new Error(JSON.stringify(result.problem));
  return result.value;
};
const placeOf = (index: number): string =>
  path.join(project, 'files', `folder-${String(index % FOLDERS)}`, `part-${String(index)}.step`);

/** Always the same bytes, and no two files alike. */
function contentOf(index: number): Buffer {
  const block = createHash('shake256', { outputLength: 4096 }).update(String(index)).digest();
  const size = SMALLEST + ((index * 7919) % FILES) * STEP;
  return Buffer.alloc(size, block);
}

const open = async (): Promise<WorkFolder> => valueOf(await createWorkFiles().open(project));

it('2,000 files: read when nothing has changed, and a renamed one told', LONG, async () => {
  let bytes = 0;
  for (let index = 0; index < FOLDERS; index++) {
    await mkdir(path.dirname(placeOf(index)), { recursive: true });
  }
  for (let index = 0; index < FILES; index++) {
    const content = contentOf(index);
    bytes += content.length;
    await writeFile(placeOf(index), content);
  }
  await new Promise((resolve) => setTimeout(resolve, 600));

  const first = await open();
  const start = performance.now();
  const before = valueOf(await first.read());
  const hashing = performance.now() - start;
  expect(before.files).toHaveLength(FILES);
  expect(before.files.every(({ hash }) => hash !== undefined)).toBe(true);
  const rate = bytes / 1e6 / (hashing / 1000);
  console.log(
    `[files] ${process.platform} ${process.arch} | ${(bytes / 1e6).toFixed(0)} MB hashed in ` +
      `${hashing.toFixed(0)} ms, ${rate.toFixed(0)} MB/s`,
  );
  valueOf(await first.remember({ scan: 1, artifacts: {}, rejected: {} }));
  await first.close();

  const times = { start: [] as number[], again: [] as number[], remember: [] as number[] };
  const writing: number[] = [];
  const timed = async <T>(into: number[], work: () => Promise<T>): Promise<T> => {
    const begun = performance.now();
    const result = await work();
    into.push(performance.now() - begun);
    return result;
  };
  for (let run = 0; run < RUNS; run++) {
    writing.push(await comparison.write());
    // As at the start of the application: only the index knows the files.
    const folder = await timed(times.start, async () => {
      const opened = await open();
      expect(valueOf(await opened.read()).files).toEqual(before.files);
      return opened;
    });
    expect(valueOf(await timed(times.again, () => folder.read())).files).toEqual(before.files);
    await timed(times.remember, () =>
      folder.remember({ scan: run + 2, artifacts: {}, rejected: {} }),
    );
    await folder.close();
  }

  const folder = await open();
  valueOf(await folder.read());
  let onTold: (folders: readonly string[]) => void = () => undefined;
  const watch = await folder.watch((folders) => {
    onTold(folders);
  });
  expect(watch.isRunning).toBe(true);
  const renamed: number[] = [];
  const moved: number[] = [];
  let place = placeOf(0);
  for (let run = 0; run < RENAMES; run++) {
    writing.push(await comparison.write());
    const to = path.join(path.dirname(placeOf(run + 1)), `renamed-${String(run)}.step`);
    const told = new Promise<readonly string[]>((resolve) => {
      onTold = resolve;
    });
    const begun = performance.now();
    await rename(place, to);
    const folders = await told;
    renamed.push(performance.now() - begun);
    onTold = () => undefined;
    const found = await timed(moved, () => folder.read(folders));
    const name = `files/${path.basename(path.dirname(to))}/${path.basename(to)}`;
    expect(valueOf(found).files.find((file) => file.path === name)?.hash).toBe(
      before.files.find((file) => file.path === 'files/folder-0/part-0.step')?.hash,
    );
    place = to;
  }
  await folder.close();

  const speed = speedOf('writing', writing);
  const line = (what: string, all: number[], limit: number | undefined): Measured => ({
    what: `2,000 files, ${what}`,
    times: all,
    limit,
    speed,
  });
  holdAgainstLimits([
    line('open and read, nothing has changed', times.start, LIMIT),
    line('read again, nothing has changed', times.again, LIMIT),
    line('keep what was found', times.remember, undefined),
    line('one renamed outside, until it is told', renamed, LIMIT),
    line('read the folders that were told', moved, undefined),
  ]);
});
