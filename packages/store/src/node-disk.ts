// The real file system. Nothing else in this package touches it.

import * as fs from 'node:fs/promises';
import { systemCode, type Disk } from './disk.ts';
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

  makeFolder: (folder) => unlessThere(fs.mkdir(folder)),
  write: (file, content) => fs.writeFile(file, content),
  create: (file, content) => unlessThere(fs.writeFile(file, content, { flag: 'wx' })),

  rename: (from, to) => fs.rename(from, to),
  remove: (path) => fs.rm(path, { recursive: true, force: true }),

  // On a Mac, Node asks for F_FULLFSYNC here, which also empties the memory of the drive.
  syncFile: (file) => limitedForcing(() => sync(file, 'r+')),
  async syncFolder(folder) {
    try {
      // Windows forces a folder to the disk only for those who may write to it.
      // Linux and macOS open a folder only for reading.
      await sync(folder, process.platform === 'win32' ? 'r+' : 'r');
    } catch (error) {
      // Nothing better can be done there, and the files themselves are safe.
      if (!cannotForceCodes.has(systemCode(error))) throw error;
    }
  },
};
