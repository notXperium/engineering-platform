// Writes down what a system tells about a file that comes and goes while its folder is
// watched, and what becomes of it in a hint. It claims nothing, so it never fails: what
// it writes into the log is there to be read (docs/plan/v0.1b/ap06a-messwerte.md). One
// line for each case, all times in ms since something was done with it:
//
//   [watch] darwin arm64 | <case> | library: 12 made a.step, … | hints: 163 files/a | …
//
// The first round has shown that a Mac never tells that a file is gone which the
// application has put there. This one asks what such a file has of its own (it has had a
// second name for a moment), what else is not told of it, and whether that stays so.

import * as fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import type { WorkFolder } from '@platform/core/ports';
import { filesValueOf } from '@platform/testing/files-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { afterAll, it } from 'vitest';
import { onceItTells, watchWithLibrary, type WatchFolder } from './folder-watch.ts';
import { createWorkFiles } from './index.ts';

const newFolder = temporaryFolders();
/** So long is waited for a hint after the file is gone. */
const PATIENCE_MS = 3000;
const AFTER_MS = 1000;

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
async function begin() {
  const root = await newFolder();
  const outside = await newFolder();
  await fs.mkdir(path.join(root, 'files/a'), { recursive: true });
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
  const files = createWorkFiles({ watchFolder: onceItTells(listening) });
  /** As each start of the application. */
  const open = async () => {
    const folder = filesValueOf(await files.open(root));
    await folder.read();
    await folder.watch((where) => {
      hints.push({ at: performance.now(), what: where.join(' + ') });
    });
    // As the service does it.
    await folder.read();
    // What the beginning has caused is over.
    await pause(1000);
    return folder;
  };
  return { root, outside, told, hints, open };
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

const TO = 'files/a/case.step';

interface Begun {
  readonly root: string;
  readonly outside: string;
  readonly folder: WorkFolder;
}

/** Ways in which a whole file gets its name without taking the place of another one. */
const origins: Readonly<Record<string, (begun: Begun) => Promise<unknown>>> = {
  'put there by the application': (begun) => addFile(begun, TO),
  'renamed by the system': async ({ root }) => {
    await fs.rename(await writeAside(root), path.join(root, TO));
  },
  'had a second name for a moment': async ({ root }) => {
    const aside = await writeAside(root);
    await fs.link(aside, path.join(root, TO));
    await fs.unlink(aside);
  },
  'took the place of an empty file': async ({ root }) => {
    const aside = await writeAside(root);
    await (await fs.open(path.join(root, TO), 'wx')).close();
    await fs.rename(aside, path.join(root, TO));
  },
  'took the place of an empty file with a mark': async ({ root }) => {
    const aside = await writeAside(root);
    const mark = path.join(root, 'files/a/x.place.platform-part');
    await (await fs.open(mark, 'wx')).close();
    await fs.link(mark, path.join(root, TO));
    await fs.rename(aside, path.join(root, TO));
    await fs.unlink(mark);
  },
};

async function writeAside(root: string): Promise<string> {
  const aside = path.join(root, 'files/a/x.platform-part');
  const file = await fs.open(aside, 'wx');
  await file.writeFile('content');
  await file.sync();
  await file.close();
  return aside;
}

/** What somebody else does with it. */
const actions: Readonly<Record<string, (begun: Begun) => Promise<unknown>>> = {
  removed: ({ root }) => fs.rm(path.join(root, TO)),
  // As the trash of the system.
  'moved out of the project': ({ root, outside }) =>
    fs.rename(path.join(root, TO), path.join(outside, 'case.step')),
  renamed: ({ root }) => fs.rename(path.join(root, TO), path.join(root, 'files/a/other.step')),
  'written into': ({ root }) => fs.writeFile(path.join(root, TO), 'other content'),
  'saved with a new file': async ({ root }) => {
    await fs.writeFile(path.join(root, 'files/a/new'), 'other content');
    await fs.rename(path.join(root, 'files/a/new'), path.join(root, TO));
  },
};

const cases = Object.keys(origins).flatMap((origin) => [
  ...Object.keys(actions).map((action) => ({ origin, action, isLater: false })),
  { origin, action: 'removed', isLater: true },
]);

it.each(cases)(
  'a file that $origin is $action, after a new start: $isLater',
  { timeout: 60_000 },
  async ({ origin, action, isLater }) => {
    const { root, outside, told, hints, open } = await begin();
    let folder = await open();
    await origins[origin]?.({ root, outside, folder });
    await folder.read();
    await pause(AFTER_MS);
    if (isLater) {
      await folder.close();
      folder = await open();
    }
    const [firstTold, firstHint] = [told.length, hints.length];
    const start = performance.now();
    await actions[action]?.({ root, outside, folder });
    await pause(PATIENCE_MS);
    const show = (heard: readonly Heard[], from: number) =>
      heard
        .slice(from)
        .map(({ at, what }) => `${(at - start).toFixed(0)} ${what}`)
        .join(', ') || 'NOTHING';
    lines.push(
      [
        `[watch] ${process.platform} ${process.arch} | a file that ${origin}`,
        `${action}${isLater ? ' after a new start' : ''}`,
        `library: ${show(told, firstTold)}`,
        `hints: ${show(hints, firstHint)}`,
      ].join(' | '),
    );
    await folder.close();
  },
);
