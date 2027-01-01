// Only for one run at GitHub: how often a change right after the start is missed.

import { execFileSync } from 'node:child_process';
import { constants } from 'node:fs';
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

it('tries what a Mac takes along when Node asks it to copy', { timeout: 120_000 }, async () => {
  if (process.platform !== 'darwin') return;
  const folder = await newFolder();
  const at = (name: string) => path.join(folder, name);
  const run = (program: string, ...all: string[]) => {
    try {
      return execFileSync(program, all, { encoding: 'utf8' }).trim();
    } catch (error) {
      return `failed: ${String(error).split('\n')[0] ?? ''}`;
    }
  };
  const say = (what: string, ...more: unknown[]) => {
    console.log(`[mac copy] ${what} | ${more.map((one) => JSON.stringify(one)).join(' ')}`);
  };
  await fs.writeFile(at('source'), Buffer.alloc(200_000_000, 'x'));
  run('xattr', '-w', 'com.apple.quarantine', '0083;5f000000;Safari;1234', at('source'));
  for (const [name, flags] of [
    ['plain', constants.COPYFILE_EXCL],
    ['clone', constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE],
    ['clone or nothing', constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE_FORCE],
  ] as const) {
    const start = performance.now();
    const result = await fs.copyFile(at('source'), at(name), flags).then(
      () => 'copied',
      (error: unknown) => String(error),
    );
    const time = performance.now() - start;
    say(name, result, `${time.toFixed(1)} ms`, run('xattr', '-l', at(name)));
  }
  const image = at('stick.dmg');
  await fs.mkdir(at('stick'));
  run('hdiutil', 'create', '-size', '300m', '-fs', 'APFS', '-volname', 'STICK', image);
  run('hdiutil', 'attach', image, '-nobrowse', '-mountpoint', at('stick'));
  const other = path.join(at('stick'), 'other');
  const force = constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE_FORCE;
  const across = await fs.copyFile(at('source'), other, force).then(
    () => 'copied',
    (error: unknown) => String(error),
  );
  say('clone or nothing, to another drive', across);
  run('hdiutil', 'detach', at('stick'), '-force');
  // What the Finder calls "locked".
  run('chflags', 'uchg', at('source'));
  const locked = await fs.copyFile(at('source'), at('locked'), force).then(
    () => 'copied',
    (error: unknown) => String(error),
  );
  const removed = await fs.unlink(at('locked')).then(
    () => 'removed',
    (error: unknown) => String(error),
  );
  say('of a locked file', locked, run('ls', '-lO', at('locked')), removed);
  run('chflags', 'nouchg', at('source'), at('locked'));
});
