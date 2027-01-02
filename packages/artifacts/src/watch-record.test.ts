// Writes down what a system tells about a file that comes and goes while its folder is
// watched, and what becomes of it in a hint. It claims nothing, so it never fails: what
// it writes into the log is there to be read (docs/plan/v0.1b/ap06a-messwerte.md). One
// line for each case, all times in ms since the file was there:
//
//   [watch] darwin arm64 | <case> | library: 12 made a.step, … | hints: 163 files/a | …

import * as fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import type { WorkFolder } from '@platform/core/ports';
import { filesValueOf } from '@platform/testing/files-contract';
import { createFilesForService } from '@platform/testing/files-on-disk';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { afterAll, it } from 'vitest';
import { onceItTells, watchWithLibrary, type WatchFolder } from './folder-watch.ts';
import { createWorkFiles } from './index.ts';

const newFolder = temporaryFolders();
/** So long is waited for a hint after the file is gone. */
const PATIENCE_MS = 3000;
const PAUSES = [0, 200, 1000, 3000];

const lines: string[] = [];
afterAll(() => {
  // Together, so nothing stands in between.
  console.log(lines.join('\n'));
});

interface Heard {
  readonly at: number;
  readonly what: string;
}

/** A project that is watched, and everything that is heard about it. */
async function begin(folders: readonly string[], hasTestClock: boolean) {
  const root = await newFolder();
  const outside = await newFolder();
  for (const folder of ['files', ...folders]) await fs.mkdir(path.join(root, folder));
  const told: Heard[] = [];
  const hints: Heard[] = [];
  const listening: WatchFolder = (folder, ignored, listener) =>
    watchWithLibrary(folder, ignored, (changes) => {
      const at = performance.now();
      if (!changes) told.push({ at, what: 'LOST TRACK' });
      const names = (changes ?? []).map(
        ({ place, isGone }) => `${isGone ? 'gone' : 'made'} ${nameOf(root, place)}`,
      );
      if (names.length > 0) told.push({ at, what: names.join(' + ') });
      listener(changes);
    });
  // With the clock of the tests of the service, or with that of the computer.
  const watchFolder = onceItTells(listening);
  const place = await createFilesForService(newFolder, ({ time }) =>
    createWorkFiles({ watchFolder, time }),
  );
  const files = hasTestClock ? place.files : createWorkFiles({ watchFolder });
  const wait = async (ms: number) => {
    const end = performance.now() + ms;
    while (performance.now() < end) await (hasTestClock ? place.settle() : pause(20));
  };
  const folder = filesValueOf(await files.open(root));
  await folder.read();
  const watch = await folder.watch((where) => {
    hints.push({ at: performance.now(), what: where.join(' + ') });
  });
  // As the service does it.
  await folder.read();
  // What the beginning has caused is over.
  await wait(1000);
  const before = `${String(told.length)}/${String(hints.length)}`;
  return { root, outside, folder, watch, told, hints, before, wait };
}

const nameOf = (root: string, place: string): string =>
  path
    .relative(root, place)
    .split(path.sep)
    .join('/')
    .replace(/[0-9a-f-]{36}/, '<copy>');

/** The application puts a file there, as it does when the user adds one. */
async function addFile({ outside, folder }: { outside: string; folder: WorkFolder }, to: string) {
  const source = path.join(outside, 'source.step');
  await fs.writeFile(source, 'content');
  const old = new Date('2026-05-01T10:00:00Z');
  await fs.utimes(source, old, old);
  const selection = filesValueOf(await folder.select([source]));
  const quiet = { onProgress: () => undefined, isCancelled: () => false };
  const copies = filesValueOf(await folder.prepareCopies(selection, [{ file: 0, to }], quiet));
  filesValueOf(await copies.place());
  await folder.read();
}

const ways: Readonly<
  Record<string, (begun: Awaited<ReturnType<typeof begin>>, to: string) => Promise<unknown>>
> = {
  'written directly': async ({ root, folder }, to) => {
    await fs.mkdir(path.join(root, path.dirname(to)), { recursive: true });
    await fs.writeFile(path.join(root, to), 'content');
    await folder.read();
  },
  'written aside and renamed': async ({ root, folder }, to) => {
    const aside = path.join(root, `${to}.platform-part`);
    await fs.mkdir(path.join(root, path.dirname(to)), { recursive: true });
    const file = await fs.open(aside, 'wx');
    await file.writeFile('content');
    await file.sync();
    await file.close();
    await fs.rename(aside, path.join(root, to));
    await folder.read();
  },
  'added by the application': addFile,
  'there before, and renamed here': async ({ root, folder }, to) => {
    await folder.move([{ from: 'files/there.step', to }]);
    await folder.read();
    return root;
  },
};

const folders = ['a new folder', 'a folder that is there'];
const cases = [
  ...Object.keys(ways).flatMap((way) =>
    folders.flatMap((where) => PAUSES.map((after) => ({ way, where, after, clock: 'real' }))),
  ),
  // As in the tests of the service: time passes only between the steps of the test.
  ...folders.flatMap((where) =>
    [0, 1000].map((after) => ({ way: 'added by the application', where, after, clock: 'test' })),
  ),
];

it.each(cases)(
  '$way in $where, removed after $after ms, $clock clock',
  { timeout: 60_000 },
  async (one) => {
    const { way, where, after, clock } = one;
    const begun = await begin(where === 'a new folder' ? [] : ['files/a'], clock === 'test');
    const { root, folder, told, hints, watch, before, wait } = begun;
    const to = 'files/a/case.step';
    if (way.startsWith('there before')) {
      await fs.writeFile(path.join(root, 'files/there.step'), 'content');
      await wait(1000);
    }
    const [firstTold, firstHint] = [told.length, hints.length];
    await ways[way]?.(begun, to);
    const start = performance.now();
    await pause(after);
    if (clock === 'test') await wait(1);
    const hintsBefore = hints.length;
    const removed = performance.now();
    await fs.rm(path.join(root, to));
    await wait(PATIENCE_MS);

    const show = (heard: readonly Heard[], from: number) =>
      heard
        .slice(from)
        .map(({ at, what }) => `${(at - start).toFixed(0)} ${what}`)
        .join(', ') || 'nothing';
    // Is it told when something else happens in the project?
    const [toldUntilNow, hintsUntilNow] = [told.length, hints.length];
    const shown = [show(told, firstTold), show(hints, firstHint)];
    await fs.writeFile(path.join(root, 'files/other.txt'), 'other');
    await wait(1000);
    const { files } = filesValueOf(await folder.read(['files/a']));
    lines.push(
      [
        `[watch] ${process.platform} ${process.arch} | ${way}, ${where}, removed after ${String(after)} ms, ${clock} clock`,
        `removed at ${(removed - start).toFixed(0)}`,
        `library: ${shown[0] ?? ''}`,
        `hints: ${shown[1] ?? ''}`,
        `hints after it was removed: ${String(hintsUntilNow - hintsBefore)}`,
        `then another file: ${show(told, toldUntilNow)}; ${show(hints, hintsUntilNow)}`,
        `read once more: ${files.map((file) => file.path).join(' ') || 'none'}`,
        `watching ${String(watch.isRunning)}, heard at the beginning ${before}`,
      ].join(' | '),
    );
    await folder.close();
  },
);
