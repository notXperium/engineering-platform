// The real file system. Nothing else in this package touches it.

import { execFile } from 'node:child_process';
import { constants, type Dirent } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { systemCode, type Disk, type SurveyedEntry } from './disk.ts';
import { limitTo } from './limit.ts';

const missingCodes: ReadonlySet<string | undefined> = new Set(['ENOENT', 'ENOTDIR']);

/** The list of projects reads thousands of files, and a Mac lets a program open only 256. */
const limited = limitTo(32);
/** The same for the files of a write, which are forced to the disk together. */
const limitedForcing = limitTo(16);
/** Some file systems cannot force a folder to the disk. "/proc" on Linux is one of them. */
const cannotForceCodes: ReadonlySet<string | undefined> = new Set(['EINVAL', 'ENOTSUP']);

async function unlessMissing<T>(action: Promise<T>): Promise<T | undefined> {
  try {
    return await action;
  } catch (error) {
    if (missingCodes.has(systemCode(error))) return undefined;
    throw error;
  }
}

async function unlessThere(action: Promise<void>): Promise<boolean> {
  try {
    await action;
    return true;
  } catch (error) {
    if (systemCode(error) === 'EEXIST') return false;
    throw error;
  }
}

async function sync(path: string, flags: string): Promise<void> {
  const opened = await fs.open(path, flags);
  try {
    await opened.sync();
  } finally {
    await opened.close();
  }
}

const isWindows = process.platform === 'win32';

function kindOf(entry: Dirent): SurveyedEntry['kind'] | undefined {
  if (entry.isSymbolicLink()) return 'link';
  if (entry.isDirectory()) return 'folder';
  return entry.isFile() ? 'file' : undefined;
}

async function copyLink(from: string, to: string): Promise<void> {
  const leadsToFolder = (await unlessMissing(fs.stat(from)))?.isDirectory() ?? false;
  // Windows wants to know. For a "junction" nobody needs special rights there.
  await fs.symlink(await fs.readlink(from), to, leadsToFolder ? 'junction' : 'file');
}

/** Gives a copy the time of the original to the last digit: whoever compares both reads less. */
async function keepTime(from: string, to: string): Promise<void> {
  const { atimeNs, mtimeNs } = await fs.stat(from, { bigint: true });
  const isKept = async (): Promise<boolean> =>
    (await fs.stat(to, { bigint: true })).mtimeNs === mtimeNs;
  // Windows copies the time with the file.
  if (await isKept()) return;
  // Node only sets whole microseconds.
  if (!isWindows) {
    await promisify(execFile)('touch', ['-r', from, to]).catch(() => undefined);
    if (await isKept()) return;
  }
  await fs.utimes(to, Number(atimeNs) / 1e9, Number(mtimeNs) / 1e9);
}

async function copyContent(from: string, to: string): Promise<void> {
  await fs.copyFile(from, to, constants.COPYFILE_EXCL);
  await keepTime(from, to);
  // Others force a file that can only be read. Windows does not.
  if (!isWindows) return sync(to, 'r');
  const { mode } = await fs.stat(to);
  const isProtected = (mode & constants.S_IWUSR) === 0;
  if (isProtected) await fs.chmod(to, mode | constants.S_IWUSR);
  await sync(to, 'r+');
  if (isProtected) await fs.chmod(to, mode);
}

export const nodeDisk: Disk = {
  read: (file) => limited(() => unlessMissing(fs.readFile(file))),

  async stamp(file) {
    const stat = await unlessMissing(fs.stat(file, { bigint: true }));
    if (!stat?.isFile()) return undefined;
    // Programs can set the time of the last change back, but not ctime, the
    // time of the last change to the entry of the file.
    return [stat.size, stat.mtimeNs, stat.ctimeNs, stat.ino].join(' ');
  },

  async list(folder) {
    const entries = (await unlessMissing(fs.readdir(folder, { withFileTypes: true }))) ?? [];
    return entries
      .filter((entry) => entry.isFile() || entry.isDirectory())
      .map((entry) => ({ name: entry.name, isFolder: entry.isDirectory() }));
  },

  async survey(folder) {
    const entries = await unlessMissing(fs.readdir(folder, { withFileTypes: true }));
    const surveyed = entries?.map((entry) =>
      limited(async (): Promise<SurveyedEntry[]> => {
        const kind = kindOf(entry);
        if (!kind) return [];
        const stat = await fs.lstat(path.join(folder, entry.name), { bigint: true });
        const size = kind === 'file' ? Number(stat.size) : 0;
        return [{ name: entry.name, kind, size, modified: String(stat.mtimeNs) }];
      }),
    );
    return surveyed && (await Promise.all(surveyed)).flat();
  },

  async identify(folder) {
    const stat = await unlessMissing(fs.stat(folder, { bigint: true }));
    if (!stat?.isDirectory()) return undefined;
    return { path: await fs.realpath(folder), number: `${stat.dev} ${stat.ino}` };
  },

  makeFolder: (folder) => unlessThere(fs.mkdir(folder)),
  write: (file, content) => fs.writeFile(file, content),
  create: (file, content) => unlessThere(fs.writeFile(file, content, { flag: 'wx' })),
  async copyFile(from, to) {
    const isLink = (await fs.lstat(from)).isSymbolicLink();
    await (isLink ? copyLink(from, to) : copyContent(from, to));
  },

  rename: (from, to) => fs.rename(from, to),
  remove: (path) => fs.rm(path, { recursive: true, force: true }),

  // On a Mac, Node asks for F_FULLFSYNC here, which also empties the memory of the drive.
  syncFile: (file) => limitedForcing(() => sync(file, 'r+')),
  async syncFolder(folder) {
    try {
      // Windows forces a folder to the disk only for those who may write to it.
      // Linux and macOS open a folder only for reading.
      await sync(folder, isWindows ? 'r+' : 'r');
    } catch (error) {
      // Nothing better can be done there, and the files themselves are safe.
      if (!cannotForceCodes.has(systemCode(error))) throw error;
    }
  },
};
