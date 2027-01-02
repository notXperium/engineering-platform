// The real file system. Nothing else in this package touches it, but for the
// library that watches folders (folder-watch.ts).

import { constants, type BigIntStats, type Dirent } from 'node:fs';
import * as fs from 'node:fs/promises';
import { setTimeout as pause } from 'node:timers/promises';
import {
  systemCode,
  unlessMissing,
  type EntryKind,
  type FileDisk,
  type Reader,
  type Status,
  type Writer,
} from './disk.ts';

const isWindows = process.platform === 'win32';
/** A link leads nowhere, also if it has just taken the place of a file. 0: no such flag there. */
const NO_LINKS = isWindows ? 0 : constants.O_NOFOLLOW;

/**
 * Opens the file that lies there, and fails with ELOOP for a link. Without a flag for that
 * the system opens what the link leads to, and that has another number than the link, or
 * lies on another drive, which counts for itself.
 */
export async function openItself(
  file: string,
  flags: number,
  noLinks: number = NO_LINKS,
): Promise<fs.FileHandle> {
  const handle = await fs.open(file, flags | noLinks);
  if (noLinks !== 0) return handle;
  try {
    const opened = await handle.stat({ bigint: true });
    const there = await fs.lstat(file, { bigint: true });
    if (opened.ino === there.ino && opened.dev === there.dev) return handle;
    throw Object.assign(new Error('A link'), { code: 'ELOOP' });
  } catch (error) {
    await handle.close();
    throw error;
  }
}

function kindOf(entry: Dirent | BigIntStats): EntryKind {
  if (entry.isDirectory()) return 'folder';
  return entry.isFile() ? 'file' : 'other';
}

const statusOf = (stat: BigIntStats): Status => ({
  kind: kindOf(stat),
  size: Number(stat.size),
  mtimeNs: stat.mtimeNs,
  birthtimeNs: stat.birthtimeNs,
  number: stat.ino,
  drive: stat.dev,
});

const readerOf = (handle: fs.FileHandle): Reader => ({
  status: async () => statusOf(await handle.stat({ bigint: true })),
  read: async (into, position) => (await handle.read(into, 0, into.byteLength, position)).bytesRead,
  close: () => handle.close(),
});

const writerOf = (handle: fs.FileHandle): Writer => ({
  write: (data) => handle.writeFile(data),
  setTime: (mtimeNs) => handle.utimes(Number(mtimeNs) / 1e9, Number(mtimeNs) / 1e9),
  // On a Mac, Node asks for F_FULLFSYNC here, which also empties the memory of the drive.
  sync: () => handle.sync(),
  close: () => handle.close(),
});

/** What browsers and mail programs write on Windows, and what Office and the system ask for. */
const ORIGIN = ':Zone.Identifier';

const pauses = [20, 50, 100, 200, 400];
/** What Windows says while a virus scanner or the search index holds a file. */
const heldCodes: ReadonlySet<string | undefined> = new Set(['EPERM', 'EACCES', 'EBUSY']);

/** Tries again, up to five times, while another program holds the file. Only Windows knows that. */
async function patiently<T>(action: () => Promise<T>): Promise<T> {
  for (const milliseconds of isWindows ? pauses : []) {
    try {
      return await action();
    } catch (error) {
      if (!heldCodes.has(systemCode(error))) throw error;
      await pause(milliseconds);
    }
  }
  return action();
}

export const nodeDisk: FileDisk = {
  tellsAfterSecondName: process.platform !== 'darwin',

  realPlace: (path) => fs.realpath(path),

  async list(folder) {
    const entries = await fs.readdir(folder, { withFileTypes: true });
    return entries.map((entry) => ({ name: entry.name, kind: kindOf(entry) }));
  },

  status: async (place) => statusOf(await fs.lstat(place, { bigint: true })),
  fileSystemAt: async (place) => (await fs.statfs(place)).type,

  openToRead: async (file) => readerOf(await openItself(file, constants.O_RDONLY)),
  create: async (file) => writerOf(await patiently(() => fs.open(file, 'wx'))),
  async openToChange(file) {
    const handle = await patiently(() => openItself(file, constants.O_RDWR));
    return { ...readerOf(handle), ...writerOf(handle) };
  },

  async copyOrigin(from, to) {
    // On NTFS it is a second content of the file. A Mac keeps its note where Node cannot reach.
    if (!isWindows) return;
    const note = await unlessMissing(fs.readFile(`${from}${ORIGIN}`));
    if (note) await fs.writeFile(`${to}${ORIGIN}`, note);
  },

  makeFolder: (folder) => fs.mkdir(folder),
  addName: (file, name) => patiently(() => fs.link(file, name)),
  rename: (from, to) => patiently(() => fs.rename(from, to)),
  removeFile: (file) => patiently(() => fs.unlink(file)),
  removeFolder: (folder) => patiently(() => fs.rmdir(folder)),

  async syncFolder(folder) {
    // Windows forces a folder only for those who may write to it, others open it only for reading.
    const handle = await fs.open(folder, isWindows ? 'r+' : 'r');
    try {
      await handle.sync();
    } finally {
      await handle.close();
    }
  },
};
