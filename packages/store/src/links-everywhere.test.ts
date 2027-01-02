// Is there any place at which the store follows a link and that nobody has thought of?
// The store tells it itself: everything it does is done once, and every path that it
// gives to the disk is noted. Then the same is done again and again, each time with a
// link at one of these paths. Whatever comes of it, nothing outside is touched.
// What the single cases have to give: links.test.ts.

import * as fs from 'node:fs/promises';
import path from 'node:path';
import type { ProjectStore } from '@platform/core/ports';
import { createFixedClock, loadEdgeCases, referenceSchema } from '@platform/testing';
import { quietly } from '@platform/testing/store-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';
import { ownFiles } from './packed-files.ts';
import { forEachTogether } from './together.ts';

const newFolder = temporaryFolders();
const files = loadEdgeCases();
const notes = 'data/notes.jsonl';
const ID = '01MA81NE40G4WXZ92EXJWH1MN6';
const SECRET = 'SECRET-OF-THE-USER\n';

/** The project that comes from elsewhere, and the one that the user makes. */
const FOLDER = 'project-000000';
const withId = (id: string) => ({
  ...files,
  'project.json': JSON.stringify({ ...(JSON.parse(files['project.json'] ?? '') as object), id }),
});

async function writeAll(root: string, contents: Readonly<Record<string, string>>): Promise<void> {
  for (const [name, text] of Object.entries(contents)) {
    const place = path.join(root, ...name.split('/'));
    await fs.mkdir(path.dirname(place), { recursive: true });
    await fs.writeFile(place, text);
  }
}

/** Calls "note" with every path on its way to the disk, and with what is to be done there. */
function noting(note: (action: string, place: string) => Promise<void>): Disk {
  const noted = async <T>(
    action: string,
    places: readonly string[],
    run: () => Promise<T>,
  ): Promise<T> => {
    for (const place of places) await note(action, place);
    return run();
  };
  return {
    read: (file) => noted('read', [file], () => nodeDisk.read(file)),
    readThroughLink: (file) => noted('read', [file], () => nodeDisk.readThroughLink(file)),
    stamp: (file) => noted('stamp', [file], () => nodeDisk.stamp(file)),
    list: (folder) => noted('list', [folder], () => nodeDisk.list(folder)),
    links: (folder) => noted('links', [folder], () => nodeDisk.links(folder)),
    isLink: (place) => noted('is link', [place], () => nodeDisk.isLink(place)),
    survey: (folder) => noted('survey', [folder], () => nodeDisk.survey(folder)),
    identify: (folder) => noted('identify', [folder], () => nodeDisk.identify(folder)),
    makeFolder: (folder) => noted('make', [folder], () => nodeDisk.makeFolder(folder)),
    write: (file, bytes) => noted('write', [file], () => nodeDisk.write(file, bytes)),
    create: (file, bytes) => noted('create', [file], () => nodeDisk.create(file, bytes)),
    copyFile: (from, to) => noted('copy', [from, to], () => nodeDisk.copyFile(from, to)),
    rename: (from, to) => noted('rename', [from, to], () => nodeDisk.rename(from, to)),
    remove: (place) => noted('remove', [place], () => nodeDisk.remove(place)),
    syncFile: (file) => noted('force', [file], () => nodeDisk.syncFile(file)),
    syncFolder: (folder) => noted('force folder', [folder], () => nodeDisk.syncFolder(folder)),
  };
}

/** Everything a user can have the store do. Whether it succeeds is no matter here. */
async function doEverything(store: ProjectStore, data: string, to: string): Promise<number> {
  let done = 0;
  const count = <T extends { readonly ok: boolean }>(result: T): T => {
    if (result.ok) done++;
    return result;
  };
  await store.list();
  const opened = count(await store.open(ID));
  if (opened.ok) {
    const { handle } = opened.value;
    count(await store.writeLocal(handle, 'ui', 'mine'));
    count(await store.readLocal(handle, 'ui'));
    count(await store.write(handle, { [notes]: undefined }));
    count(await store.write(handle, { [notes]: files[notes] }));
    count(await store.checkForChanges(handle));
    count(await store.reload(handle));
    count(await store.checkpoint(handle, 'daily'));
    await store.close(handle);
  }
  const ownId = (await store.list()).find(({ id }) => id === ID)?.backups[0]?.id ?? 'none';
  count(await store.restoreBackup(ID, ownId));
  count(await store.locate(ID));
  const created = count(await store.create({ files }));
  if (created.ok) await store.close(created.value);
  count(await store.useUsualFolder());
  await ownFiles(
    path.join(data, 'projects', FOLDER),
    noting(() => Promise.resolve()),
  ).catch(() => undefined);
  count(await store.moveProjects(to, quietly));
  return done;
}

interface Run {
  /** Every path given to the disk, from the data folder on. */
  readonly places: ReadonlySet<string>;
  readonly done: number;
}

/** Does everything in a new data folder, and fails if the folder outside was touched. */
async function run(planted?: readonly [place: string, kind: 'file' | 'junction']): Promise<Run> {
  const [data, outside, elsewhere] = [await newFolder(), await newFolder(), await newFolder()];
  await writeAll(path.join(data, 'projects', FOLDER, '.platform'), withId(ID));
  // Outside, everything lies that the store could look for behind a link.
  const local = { 'state.json': SECRET, 'ui.json': SECRET, lock: SECRET };
  for (const place of [
    '',
    '.platform',
    FOLDER + '/.platform',
    ID,
    `${ID}/2025-12-31T00-00-00Z-daily`,
  ]) {
    await writeAll(path.join(outside, place), { ...files, ...local });
    await writeAll(path.join(outside, place, 'local'), local);
  }
  const stateOutside = async (): Promise<readonly string[]> => {
    const names = ['', ...(await fs.readdir(outside, { recursive: true })).sort()];
    return Promise.all(
      names.map(async (name) => {
        const { ino, mtimeNs, ctimeNs } = await fs.lstat(path.join(outside, name), {
          bigint: true,
        });
        return [name, ino, mtimeNs, ctimeNs].join(' ');
      }),
    );
  };
  if (planted) {
    const [name, kind] = planted;
    const place = path.join(data, name);
    await fs.rm(place, { recursive: true, force: true });
    await fs.mkdir(path.dirname(place), { recursive: true });
    await fs.symlink(kind === 'file' ? path.join(outside, 'project.json') : outside, place, kind);
  }
  const before = await stateOutside();
  const places = new Set<string>();
  const wentOutside: string[] = [];
  const disk = noting(async (action, place) => {
    if (place.startsWith(data + path.sep)) places.add(path.relative(data, place));
    // Asking what lies at a path is allowed, and forcing names to the disk changes nothing.
    if (['is link', 'identify', 'force folder'].includes(action)) return;
    const isWhole = ['list', 'links', 'survey'].includes(action);
    const folder = isWhole ? place : path.dirname(place);
    const real = await fs.realpath(folder).catch(() => folder);
    if (real === outside || real.startsWith(outside + path.sep))
      wentOutside.push(`${action} ${place}`);
  });
  const store = createProjectStore({
    folder: data,
    format: currentFormat(referenceSchema),
    clock: createFixedClock(),
    disk,
  });
  const done = await doEverything(store, data, path.join(elsewhere, 'new place'));
  expect(wentOutside, planted?.join(' ')).toEqual([]);
  expect(await stateOutside(), planted?.join(' ')).toEqual(before);
  return { places, done };
}

describe('wherever a link lies to which the store gives the path', () => {
  it.each(['file', 'junction'] as const)(
    'nothing outside is touched: %s',
    { timeout: 600_000 },
    async (kind) => {
      const { places, done } = await run();
      // Everything has worked, so nothing is missing among the paths.
      expect(done).toBe(13);
      // Beside the projects, these may be links of the user himself. No project brings them along.
      const own = new Set(['projects', 'backups', 'settings.json']);
      const chosen = [...places].filter((place) => !own.has(place)).sort();
      console.log(`${process.platform}: a link (${kind}) at each of ${chosen.length} places`);
      await forEachTogether(chosen, 4, async (place) => void (await run([place, kind])));
      const inProject = chosen.map((place) => place.split(path.sep).join('/'));
      for (const known of [
        `projects/${FOLDER}/.platform/local/lock`,
        `projects/${FOLDER}/.platform/pending.json.next`,
        `projects/${FOLDER}/.platform/${notes}.next`,
        `backups/${ID}/.unfinished-2026-01-01T00-00-00Z-daily/data`,
      ]) {
        expect(inProject).toContain(known);
      }
    },
  );
});
