import { constants, readdirSync, readFileSync } from 'node:fs';
import {
  chmod,
  lstat,
  open,
  readFile,
  readlink,
  stat,
  symlink,
  utimes,
  type FileHandle,
} from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';
import { describeDiskContract } from '@platform/testing/disk-contract';
import { describeOn } from '@platform/testing/systems';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it, vi } from 'vitest';
import { makeFolders, patientDisk } from './disk.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

it('is the only part of the store that reaches the file system', () => {
  const sources = readdirSync(import.meta.dirname).filter(
    (name) => name.endsWith('.ts') && !name.endsWith('.test.ts'),
  );
  expect(sources).toContain('node-disk.ts');
  const reaching = sources.filter((name) =>
    /from 'node:fs/.test(readFileSync(path.join(import.meta.dirname, name), 'utf8')),
  );
  // "processes.ts" reads the table of processes on Linux, never a file of a project.
  expect(reaching).toEqual(['node-disk.ts', 'processes.ts']);
});

describeDiskContract(
  'of this computer',
  async () => ({ disk: nodeDisk, folder: await newFolder() }),
  ON_REAL_DISK,
);

/** Notes every file and folder for which the system has carried out "sync" without a failure. */
async function noteForced(action: () => Promise<void>): Promise<bigint[]> {
  const some = await open(import.meta.filename, 'r');
  // All handles have it in common.
  const handles = Object.getPrototypeOf(some) as { sync: (this: FileHandle) => Promise<void> };
  await some.close();
  const forced: bigint[] = [];
  const { sync } = handles;
  const spy = vi.spyOn(handles, 'sync').mockImplementation(async function (this: FileHandle) {
    await sync.call(this);
    forced.push((await this.stat({ bigint: true })).ino);
  });
  try {
    await action();
  } finally {
    spy.mockRestore();
  }
  return forced;
}

describe('the disk of this computer', ON_REAL_DISK, () => {
  it('has the system force exactly the file or folder that is meant, and that succeeds', async () => {
    const folder = await newFolder();
    const file = path.join(folder, 'a file');
    await nodeDisk.write(file, Buffer.from('x'));
    const numberOf = async (name: string) => (await stat(name, { bigint: true })).ino;
    expect(await noteForced(() => nodeDisk.syncFile(file))).toEqual([await numberOf(file)]);
    expect(await noteForced(() => nodeDisk.syncFolder(folder))).toEqual([await numberOf(folder)]);
  });

  it('forces files and folders to the disk without complaint', async () => {
    const folder = await newFolder();
    const file = path.join(folder, 'a file');
    await nodeDisk.write(file, Buffer.from('x'));
    await nodeDisk.syncFile(file);
    await nodeDisk.syncFolder(folder);
    await expect(nodeDisk.syncFile(path.join(folder, 'none'))).rejects.toThrow('ENOENT');
    await expect(nodeDisk.syncFolder(path.join(folder, 'none'))).rejects.toThrow('ENOENT');
  });

  it('gives nothing for what is not there', async () => {
    const folder = path.join(await newFolder(), 'none');
    const file = path.join(folder, 'none');
    expect(await nodeDisk.read(file)).toBeUndefined();
    expect(await nodeDisk.stamp(file)).toBeUndefined();
    expect(await nodeDisk.list(folder)).toEqual([]);
    await nodeDisk.remove(file);
  });

  it('puts a file in the place of another one', async () => {
    const folder = await newFolder();
    const [from, to] = [path.join(folder, 'from'), path.join(folder, 'to')];
    await nodeDisk.write(from, Buffer.from('new'));
    await nodeDisk.write(to, Buffer.from('old'));
    const before = await nodeDisk.stamp(to);
    await nodeDisk.rename(from, to);
    expect(await nodeDisk.read(to)).toEqual(Buffer.from('new'));
    expect(await nodeDisk.stamp(to)).not.toBe(before);
    expect(await nodeDisk.list(folder)).toEqual([{ name: 'to', isFolder: false }]);
  });

  it('creates a file only if there is none', async () => {
    const file = path.join(await newFolder(), 'file');
    expect(await nodeDisk.create(file, Buffer.from('first'))).toBe(true);
    expect(await nodeDisk.create(file, Buffer.from('second'))).toBe(false);
    expect(await nodeDisk.read(file)).toEqual(Buffer.from('first'));
  });

  it('makes no folder below a file, and gives up', async () => {
    const file = path.join(await newFolder(), 'file');
    await nodeDisk.write(file, Buffer.from('x'));
    await expect(makeFolders(nodeDisk, path.join(file, 'a', 'b'))).rejects.toThrow();
    expect(await nodeDisk.read(file)).toEqual(Buffer.from('x'));
  });
});

describe('a copy', ON_REAL_DISK, () => {
  it('can be made of a file that is only for reading, and is only for reading as well', async () => {
    const folder = await newFolder();
    const [from, to] = [path.join(folder, 'from'), path.join(folder, 'to')];
    await nodeDisk.write(from, Buffer.from('x'));
    await chmod(from, 0o444);
    const forced = await noteForced(() => nodeDisk.copyFile(from, to));
    const copied = await stat(to, { bigint: true });
    expect(forced).toEqual([copied.ino]);
    expect(copied.mode & 0o222n).toBe(0n);
    expect(copied.mtimeNs).toBe((await stat(from, { bigint: true })).mtimeNs);
    // Windows removes nothing that is only for reading.
    for (const file of [from, to]) await chmod(file, 0o644);
  });

  it('of a link is a link, whatever it leads to', async () => {
    const folder = await newFolder();
    const at = (...names: string[]): string => path.join(folder, ...names);
    for (const name of ['inside', 'copies']) await nodeDisk.makeFolder(at(name));
    await nodeDisk.write(at('inside', 'file'), Buffer.from('x'));
    // Everybody may make this kind on Windows. Elsewhere it is a link like any other.
    await symlink(at('inside'), at('link'), 'junction');
    await nodeDisk.copyFile(at('link'), at('copies', 'link'));
    expect((await lstat(at('copies', 'link'))).isSymbolicLink()).toBe(true);
    expect(await readlink(at('copies', 'link'))).toBe(await readlink(at('link')));
    expect(await readFile(at('copies', 'link', 'file'), 'utf8')).toBe('x');
    await expect(nodeDisk.copyFile(at('link'), at('copies', 'link'))).rejects.toThrow('EEXIST');
    const [entry] = (await nodeDisk.survey(at('copies'))) ?? [];
    expect(entry).toMatchObject({ name: 'link', kind: 'link', size: 0 });
    // Everywhere else the store sees no links.
    expect(await nodeDisk.list(at('copies'))).toEqual([]);
  });
});

describeOn(['linux', 'darwin'], 'copies where files have rights and links lead anywhere', () => {
  it('has the same link, also if it leads nowhere or only from its own folder', async () => {
    const folder = await newFolder();
    for (const [name, target] of Object.entries({ nowhere: '/none/at all', near: './file' })) {
      await symlink(target, path.join(folder, name));
      await nodeDisk.copyFile(path.join(folder, name), path.join(folder, `${name} copy`));
      expect(await readlink(path.join(folder, `${name} copy`))).toBe(target);
    }
  });

  it('has nearly the same time if the system has no "touch"', async () => {
    const folder = await newFolder();
    const [from, to] = [path.join(folder, 'from'), path.join(folder, 'to')];
    await nodeDisk.write(from, Buffer.from('x'));
    await utimes(from, 1_700_000_000, 1_700_000_000.25);
    vi.stubEnv('PATH', folder);
    try {
      await nodeDisk.copyFile(from, to);
    } finally {
      vi.unstubAllEnvs();
    }
    expect(Math.abs((await stat(to)).mtimeMs - (await stat(from)).mtimeMs)).toBeLessThan(1);
  });

  it('is not made of what has no content', async () => {
    const folder = await newFolder();
    const server = createServer();
    await new Promise<void>((resolve) => server.listen(path.join(folder, 's'), resolve));
    expect(await nodeDisk.survey(folder)).toEqual([]);
    await new Promise((resolve) => server.close(resolve));
  });
});

// Elsewhere these are two different folders.
describeOn(['darwin', 'win32'], 'a folder whose name is written in capital letters', () => {
  it('is the same folder', async () => {
    const folder = path.join(await newFolder(), 'visible');
    await nodeDisk.makeFolder(folder);
    const capital = path.join(path.dirname(folder), 'VISIBLE');
    expect((await nodeDisk.identify(capital))?.number).toBe(
      (await nodeDisk.identify(folder))?.number,
    );
  });
});

describeOn(['linux'], 'a file system that cannot force a folder to the disk', () => {
  it('is used all the same', async () => {
    const folder = await open('/proc', 'r');
    await expect(folder.sync()).rejects.toThrow('EINVAL');
    await folder.close();
    await nodeDisk.syncFolder('/proc');
  });
});

// Elsewhere a program cannot keep others from renaming a file.
describeOn(['win32'], 'a file that another program holds for itself', () => {
  /** What libuv calls UV_FS_O_EXLOCK: nobody else may open, rename or delete the file. */
  const FOR_ITSELF = 0x10000000;

  it('is replaced as soon as the program lets go of it', async () => {
    const folder = await newFolder();
    const [from, to] = [path.join(folder, 'from'), path.join(folder, 'to')];
    await nodeDisk.write(from, Buffer.from('new'));
    await nodeDisk.write(to, Buffer.from('old'));
    const held = await open(to, constants.O_RDWR | FOR_ITSELF);
    await expect(nodeDisk.rename(from, to)).rejects.toThrow(/EPERM|EACCES|EBUSY/);

    const pauses: number[] = [];
    const disk = patientDisk(nodeDisk, async (milliseconds) => {
      pauses.push(milliseconds);
      if (pauses.length === 3) await held.close();
    });
    await disk.rename(from, to);
    expect(pauses).toEqual([20, 50, 100]);
    expect(await nodeDisk.read(to)).toEqual(Buffer.from('new'));
  });
});
