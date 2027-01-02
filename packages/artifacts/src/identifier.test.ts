// What the port promises about the identifier of a file, on the file system of this
// computer: numbers of files and times are the matter of each system.

import * as fs from 'node:fs/promises';
import type { FoundFile } from '@platform/core/ports';
import { filesValueOf } from '@platform/testing/files-contract';
import { createFilesOnDisk } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import type { Status } from './disk.ts';
import { watchFolder } from './folder-watch.ts';
import { identifierAt } from './identifier.ts';
import { createWorkFiles } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

async function begin() {
  const place = await createFilesOnDisk(newFolder, watchFolder, createWorkFiles);
  const folder = filesValueOf(await place.files.open(place.inside.locate('')));
  const look = async (): Promise<ReadonlyMap<string, FoundFile>> => {
    await place.settle();
    const { files } = filesValueOf(await folder.read());
    return new Map(files.map((file) => [file.path, file]));
  };
  return {
    ...place,
    folder,
    look,
    /** Gives the one at the path, and fails if this computer has none. */
    idAt: async (path: string): Promise<string> => {
      const id = (await look()).get(path)?.fileId;
      if (id === undefined) throw new Error(`${path} has no identifier.`);
      return id;
    },
    run: async () => {
      const files = await look();
      const memory = filesValueOf(await folder.remembered());
      filesValueOf(await folder.remember({ ...memory, scan: memory.scan + 1 }));
      return files;
    },
  };
}

describe(`the identifier of a file on ${process.platform}`, ON_REAL_DISK, () => {
  it.each<[string, string, (hands: Awaited<ReturnType<typeof begin>>['inside']) => Promise<void>]>([
    ['is renamed', 'files/b.step', (inside) => inside.rename('files/a.step', 'files/b.step')],
    ['is moved', 'files/sub/a.step', (inside) => inside.rename('files/a.step', 'files/sub/a.step')],
    [
      'gets other capitals',
      'files/A.step',
      (inside) => inside.rename('files/a.step', 'files/A.step'),
    ],
    ['is written', 'files/a.step', (inside) => inside.write('files/a.step', 'longer than before')],
    [
      'is moved along with its folder',
      'files/other/deep/c.step',
      (inside) => inside.rename('files/folder', 'files/other'),
    ],
  ])('stays when it %s', async (_, to, change) => {
    const { inside, idAt } = await begin();
    await inside.write('files/a.step', 'a');
    await inside.write('files/folder/deep/c.step', 'c');
    const before = await idAt(to.endsWith('c.step') ? 'files/folder/deep/c.step' : 'files/a.step');
    await change(inside);
    expect(await idAt(to)).toBe(before);
  });

  it('stays when the application moves it, and then it is known where it came from', async () => {
    const { inside, folder, run, look } = await begin();
    await inside.write('files/a.step', 'a');
    const before = (await run()).get('files/a.step')?.fileId;
    filesValueOf(await folder.move([{ from: 'files/a.step', to: 'files/new/b.step' }]));
    expect(before).toBeDefined();
    expect((await look()).get('files/new/b.step')).toMatchObject({
      fileId: before,
      from: 'files/a.step',
    });
  });

  // Windows gives a file that takes such a name the moment at which the one before was made.
  it.each(['removed', 'moved away'])(
    'stays when it gets the name of one that was just %s',
    async (how) => {
      const { inside, idAt } = await begin();
      await inside.write('files/old.step', 'old');
      const first = await idAt('files/old.step');
      await inside.write('files/new.step', 'new');
      const before = await idAt('files/new.step');
      const madeAt = async (path: string) =>
        (await fs.stat(inside.locate(path), { bigint: true })).birthtimeNs;
      const made = await madeAt('files/new.step');
      if (how === 'removed') await inside.remove('files/old.step');
      else await inside.rename('files/old.step', 'files/away.step');
      await inside.rename('files/new.step', 'files/old.step');
      const keepsTime = made === (await madeAt('files/old.step'));
      console.log(
        `[identifier] ${process.platform} | such as ${before} | name of one that was just ${how}: ` +
          `the moment it was made ${keepsTime ? 'stays' : 'changes'}`,
      );
      const after = await idAt('files/old.step');
      expect(after).toBe(before);
      expect(after).not.toBe(first);
    },
  );

  it('is another one after a program has saved with a new file', async () => {
    const { inside, idAt } = await begin();
    await inside.write('files/a.step', 'a');
    const before = await idAt('files/a.step');
    await inside.saveSafely('files/a.step', 'b');
    expect(await idAt('files/a.step')).not.toBe(before);
  });

  it('is another one for a new file at the old name', async () => {
    const { inside, idAt } = await begin();
    await inside.write('files/a.step', 'a');
    const seen = new Set<string>();
    for (let count = 0; count < 10; count++) {
      seen.add(await idAt('files/a.step'));
      await inside.remove('files/a.step');
      await inside.write('files/a.step', 'a');
    }
    expect(seen.size).toBe(10);
  });

  it('is another one for a new file at the name of one that was just moved away', async () => {
    const { inside, look } = await begin();
    await inside.write('files/a.step', 'a');
    const before = (await look()).get('files/a.step')?.fileId;
    await inside.rename('files/a.step', 'files/away.step');
    await inside.write('files/a.step', 'a');
    const after = await look();
    expect(before).toBeDefined();
    expect(after.get('files/away.step')?.fileId).toBe(before);
    expect(after.get('files/a.step')?.fileId).toBeDefined();
    expect(after.get('files/a.step')?.fileId).not.toBe(before);
  });

  it('is never one that a file had before, among many that come and go', async () => {
    const { inside, look } = await begin();
    const names = Array.from({ length: 200 }, (_, index) => `files/${String(index)}.step`);
    const seen = new Set<string>();
    const numbers: string[] = [];
    for (let round = 0; round < 4; round++) {
      for (const name of names) await inside.write(name, name);
      const files = [...(await look()).values()];
      expect(files).toHaveLength(names.length);
      for (const { path, fileId } of files) {
        expect(fileId).toBeDefined();
        expect(seen).not.toContain(fileId);
        seen.add(fileId ?? '');
        numbers.push(String((await fs.stat(inside.locate(path), { bigint: true })).ino));
      }
      for (const name of names) await inside.remove(name);
    }
    console.log(
      `[identifier] ${process.platform} | ${String(numbers.length)} files made, their numbers ` +
        `were given again ${String(numbers.length - new Set(numbers).size)} times`,
    );
  });

  // Here the clock of the application is that of the computer: what was seen in the very step
  // in which it was made has no identifier, because the next file could have the same.
  it('is not given while it could come again', async () => {
    const folder = await newFolder();
    const identify = await identifierAt(nodeDisk, folder);
    const seen = new Set<string>();
    let known = 0;
    for (let count = 0; count < 300; count++) {
      const file = `${folder}/a.step`;
      await fs.writeFile(file, '');
      if (count % 10 === 0) await new Promise((resolve) => setTimeout(resolve, 25));
      const now = Date.now();
      const id = identify(await nodeDisk.status(file), now, []);
      await fs.rm(file);
      if (id === undefined) continue;
      known += 1;
      expect(seen).not.toContain(id);
      seen.add(id);
    }
    expect(known).toBeGreaterThanOrEqual(30);
  });
});

describe('where a file came from', ON_REAL_DISK, () => {
  it('is told if a file of the project was moved over another one', async () => {
    const { inside, run, look } = await begin();
    await inside.write('files/a.step', 'content of a');
    await inside.write('files/sub/b.step', 'content of b');
    await run();
    await inside.rename('files/sub/b.step', 'files/a.step');
    const found = await look();
    expect([...found.keys()]).toEqual(['files/a.step']);
    expect(found.get('files/a.step')?.from).toBe('files/sub/b.step');
  });

  it('is not told for a file from outside, a new one, one saved anew and a copy', async () => {
    const { inside, outside, run, look } = await begin();
    for (const name of ['replaced', 'copied', 'saved', 'made anew']) {
      await inside.write(`files/${name}.step`, name);
    }
    await outside.write('a.step', 'from outside');
    await run();
    await fs.copyFile(outside.locate('a.step'), inside.locate('files/replaced.step'));
    await fs.copyFile(outside.locate('a.step'), inside.locate('files/outside.step'));
    await fs.copyFile(inside.locate('files/copied.step'), inside.locate('files/copy.step'));
    await inside.saveSafely('files/saved.step', 'saved again');
    await inside.remove('files/made anew.step');
    await inside.write('files/made anew.step', 'another');
    const found = await look();
    expect([...found.values()].map(({ path, from }) => [path, from])).toEqual(
      ['copied', 'copy', 'made anew', 'outside', 'replaced', 'saved'].map((name) => [
        `files/${name}.step`,
        undefined,
      ]),
    );
  });

  it('is not told for the second name of a file that lies where it was', async () => {
    const { inside, run, look } = await begin();
    await inside.write('files/b.step', 'b');
    await fs.link(inside.locate('files/b.step'), inside.locate('files/c.step'));
    await run();
    expect([...(await look()).values()].map(({ from }) => from)).toEqual([undefined, undefined]);
  });
});

describe('where a file system cannot promise it', () => {
  const status: Status = {
    kind: 'file',
    size: 1,
    mtimeNs: 1n,
    birthtimeNs: 1_766_945_000_123_456_789n,
    number: 4_301_873n,
    drive: 1n,
  };
  const later = 1_766_945_001_000;
  const diskWith = (numbers: Readonly<Record<string, number>>) => ({
    ...nodeDisk,
    fileSystemAt: (place: string) => Promise.resolve(numbers[place] ?? 0),
  });
  const failing = {
    ...nodeDisk,
    fileSystemAt: () => Promise.reject(Object.assign(new Error(), { code: 'ENOSYS' })),
  };

  it.each<[string, typeof process.platform, Readonly<Record<string, number>>]>([
    ['FAT on Linux', 'linux', { '/stick': 0x4d44 }],
    ['a network drive on Linux', 'linux', { '/stick': 0x6969 }],
    ['anything but the file system of the Mac itself', 'darwin', { '/stick': 28, '/': 26 }],
  ])('there is none: %s', async (_, system, numbers) => {
    const identify = await identifierAt(diskWith(numbers), '/stick', system);
    expect(identify(status, later, [])).toBeUndefined();
  });

  it('there is none if the system does not tell of what kind it is', async () => {
    expect((await identifierAt(failing, '/', 'linux'))(status, later, [])).toBeUndefined();
  });

  it('there is none on Windows without the count that NTFS keeps', async () => {
    const identify = await identifierAt(nodeDisk, '/', 'win32');
    expect(identify(status, later, [])).toBeUndefined();
    const number = (7n << 48n) + 4_301_873n;
    expect(identify({ ...status, number }, later, [])).toBe(String(number));
  });

  it('there is none without the moment at which the file was made', async () => {
    const identify = await identifierAt(diskWith({ '/': 0xef53 }), '/', 'linux');
    expect(identify({ ...status, birthtimeNs: 0n }, later, [])).toBeUndefined();
    expect(identify(status, later, [])).toBe('4301873-1766945000123456789');
  });

  it('a file keeps the one it had, also if the clock was put back', async () => {
    const identify = await identifierAt(diskWith({ '/': 0xef53 }), '/', 'linux');
    const earlier = later - 3_600_000;
    expect(identify(status, earlier, [])).toBeUndefined();
    const id = '4301873-1766945000123456789';
    expect(identify(status, earlier, [id])).toBe(id);
  });
});
