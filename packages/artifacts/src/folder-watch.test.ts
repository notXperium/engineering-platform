// The library that watches folders, as it is, on this system. Nothing here stands in
// for it, and time passes as it does.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { filesValueOf } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it, vi } from 'vitest';
import type { FileDisk } from './disk.ts';
import { onceItTells, watchFolder, watchWithLibrary, type WatchFolder } from './folder-watch.ts';
import { WATCH_MARK } from './names.ts';
import { nodeDisk } from './node-disk.ts';
import { createWorkFiles } from './index.ts';

const newFolder = temporaryFolders();
/** Much longer than any system takes. It is there for one that tells nothing. */
const PATIENTLY = { timeout: 45_000, interval: 5 };

const sourcesWith = (text: string): readonly string[] =>
  readdirSync(import.meta.dirname)
    .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
    .filter((name) => readFileSync(path.join(import.meta.dirname, name), 'utf8').includes(text));

describe('what reaches the system', () => {
  it('only one file uses the library', () => {
    expect(sourcesWith("'@parcel/watcher'")).toEqual(['folder-watch.ts']);
  });

  it('only one file reaches the file system', () => {
    expect(sourcesWith("'node:fs")).toEqual(['node-disk.ts']);
  });

  it('no other program is started', () => {
    expect(sourcesWith('child_process')).toEqual([]);
  });
});

describe(`watching a folder on ${process.platform} ${process.arch}`, ON_REAL_DISK, () => {
  it('uses the finished binary of the library, which was never built here', () => {
    const library = path.dirname(
      createRequire(import.meta.url).resolve('@parcel/watcher/package.json'),
    );
    expect(existsSync(path.join(library, 'build'))).toBe(false);
    const binaries = readdirSync(path.dirname(library)).filter((name) =>
      name.startsWith(`watcher-${process.platform}-${process.arch}`),
    );
    expect(binaries).not.toEqual([]);
  });

  it('starts and tells what has changed, until it is stopped', async () => {
    const folder = await newFolder();
    await fs.mkdir(path.join(folder, 'deep'));
    const heard: string[] = [];
    const stop = await watchFolder(folder, [], (changes) => {
      for (const { place, isGone } of changes ?? []) heard.push(`${String(isGone)} ${place}`);
    });
    const file = path.join(folder, 'deep', 'a.step');
    await fs.writeFile(file, 'a');
    await vi.waitFor(() => {
      expect(heard).toContain(`false ${file}`);
    }, PATIENTLY);
    await fs.rm(file);
    await vi.waitFor(() => {
      expect(heard).toContain(`true ${file}`);
    }, PATIENTLY);
    await stop();
  });

  // As the library does it on Windows, only longer.
  it('comes back when nothing is missed any more, although it begins late', async () => {
    const folder = await newFolder();
    const late: WatchFolder = (watched, ignored, listener) => {
      const begin = performance.now() + 300;
      return watchWithLibrary(watched, ignored, (changes) => {
        if (performance.now() > begin) listener(changes);
      });
    };
    const heard: string[] = [];
    const stop = await onceItTells(late)(folder, [], (changes) => {
      for (const { place } of changes ?? []) heard.push(place);
    });
    const file = path.join(folder, 'a.step');
    await fs.writeFile(file, 'a');
    await vi.waitFor(() => {
      expect(heard).toContain(file);
    }, PATIENTLY);
    // What makes it sure is nobody's business.
    expect(heard).not.toContain(path.join(folder, WATCH_MARK));
    expect(await fs.readdir(folder)).toEqual(['a.step']);
    await stop();
  });

  // Where the library begins in time, nothing else would show that this was left out.
  it('makes sure of it with a file of its own, which somebody beside it can see', async () => {
    const folder = await newFolder();
    const seen: string[] = [];
    const beside = await watchWithLibrary(folder, ['ignored'], (changes) => {
      for (const { place } of changes ?? []) seen.push(place);
    });
    // On Windows the one beside can begin late, too.
    await vi.waitFor(async () => {
      await (
        await watchFolder(folder, [], () => undefined)
      )();
      expect(seen).toContain(path.join(folder, WATCH_MARK));
    }, PATIENTLY);
    await beside();
  });

  /** What lies in the folder at the place of the file that the start of the watch changes. */
  const lying: readonly (readonly [string, (place: string, elsewhere: string) => Promise<void>])[] =
    [
      ['a link to a file', (place, elsewhere) => fs.symlink(elsewhere, place, 'file')],
      [
        'a link that leads nowhere',
        (place, elsewhere) => fs.symlink(`${elsewhere}-none`, place, 'file'),
      ],
      [
        'a link to a folder',
        (place, elsewhere) => fs.symlink(path.dirname(elsewhere), place, 'junction'),
      ],
      ['a second name of a file', (place, elsewhere) => fs.link(elsewhere, place)],
      ['a file that is only as long', (place) => fs.writeFile(place, 'y')],
      ['a file of somebody else', (place) => fs.writeFile(place, 'content of somebody else')],
      [
        'a folder',
        async (place) => {
          await fs.mkdir(place);
        },
      ],
    ];
  it.each(lying)('fails at once and touches nothing if %s lies there', async (_, put) => {
    const folder = await newFolder();
    const aside = await newFolder();
    const elsewhere = path.join(aside, 'key.txt');
    await fs.writeFile(elsewhere, 'content of the user');
    const place = path.join(folder, WATCH_MARK);
    await put(place, elsewhere);
    const before = await fs.lstat(place, { bigint: true });
    const contentOf = () => fs.readFile(place, 'utf8').catch((error: unknown) => String(error));
    const content = await contentOf();
    const start = performance.now();
    await expect(watchFolder(folder, [], () => undefined)).rejects.toThrow('somebody else');
    // Far less than it waits where nothing is told.
    expect(performance.now() - start).toBeLessThan(5000);
    expect(await fs.readFile(elsewhere, 'utf8')).toBe('content of the user');
    expect(await fs.readdir(aside)).toEqual(['key.txt']);
    const after = await fs.lstat(place, { bigint: true });
    expect([after.ino, after.mtimeNs]).toEqual([before.ino, before.mtimeNs]);
    expect(await contentOf()).toBe(content);
  });

  it('writes into nothing that took the place of its file at the last moment', async () => {
    const folder = await newFolder();
    const elsewhere = path.join(await newFolder(), 'x.txt');
    // Exactly what the mark has in it, so only the number tells them apart.
    await fs.writeFile(elsewhere, 'x');
    const long = new Date('2026-05-01T10:00:00Z');
    await fs.utimes(elsewhere, long, long);
    const silent: WatchFolder = () => Promise.resolve(() => Promise.resolve());
    const disk: FileDisk = {
      ...nodeDisk,
      // Opens what lies there by then, and follows a link, as Windows does.
      openToChange: async (file) => {
        await fs.rm(file);
        await fs.symlink(elsewhere, file, 'file');
        return nodeDisk.openToChange(elsewhere);
      },
    };
    const watch = onceItTells(silent, { disk, pauseMs: 1, longestMs: 2000 });
    await expect(watch(folder, [], () => undefined)).rejects.toThrow('somebody else');
    expect((await fs.stat(elsewhere)).mtime).toEqual(long);
  });

  it.each([
    ['after the first change', 'x'],
    ['before it', ''],
  ])('begins where an application has left its file that ended %s', async (_, content) => {
    const folder = await newFolder();
    await fs.writeFile(path.join(folder, WATCH_MARK), content);
    const stop = await watchFolder(folder, [], () => undefined);
    expect(await fs.readdir(folder)).toEqual([]);
    await stop();
  });

  it('two can begin at the same time in one folder', async () => {
    const folder = await newFolder();
    const starts = Array.from({ length: 4 }, () => watchFolder(folder, [], () => undefined));
    for (const stop of await Promise.all(starts)) await stop();
    expect(await fs.readdir(folder)).toEqual([]);
  });

  it('fails where nothing is told, and leaves nothing behind', async () => {
    const folder = await newFolder();
    let isStopped = false;
    const silent: WatchFolder = () =>
      Promise.resolve(() => {
        isStopped = true;
        return Promise.resolve();
      });
    const watch = onceItTells(silent, { pauseMs: 1, longestMs: 20 });
    await expect(watch(folder, [], () => undefined)).rejects.toThrow('tells no changes');
    expect(isStopped).toBe(true);
    expect(await fs.readdir(folder)).toEqual([]);
  });

  it('fails where there is no such folder', async () => {
    const folder = path.join(await newFolder(), 'none');
    await expect(watchFolder(folder, [], () => undefined)).rejects.toThrow();
  });

  it('a file that was renamed is told soon, through the port with the clock of the computer', async () => {
    const hands = handsOn(await newFolder());
    await hands.write('files/0.step', 'a');
    const folder = filesValueOf(await createWorkFiles().open(hands.locate('')));
    await folder.read();
    let told = 0;
    const watch = await folder.watch(() => {
      told = performance.now();
    });
    expect(watch.isRunning).toBe(true);
    const times: number[] = [];
    for (let count = 0; count < 5; count++) {
      told = 0;
      const start = performance.now();
      await hands.rename(`files/${String(count)}.step`, `files/${String(count + 1)}.step`);
      await vi.waitFor(() => {
        expect(told).toBeGreaterThan(0);
      }, PATIENTLY);
      times.push(told - start);
      const { files } = filesValueOf(await folder.read(['files']));
      expect(files.map((file) => file.path)).toEqual([`files/${String(count + 1)}.step`]);
    }
    console.log(
      `[watch] ${process.platform} ${process.arch} | renamed until told, in ms: ` +
        times.map((time) => time.toFixed(0)).join(' '),
    );
    await folder.close();
  });
});
