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
import { watchFolder } from './folder-watch.ts';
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
