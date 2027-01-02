// The real file system. Nothing else in this package touches it.

import { constants, type Dirent } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { linkError, systemCode, type Disk, type SurveyedEntry } from './disk.ts';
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

const isWindows = process.platform === 'win32';
/** A link leads nowhere, also if it has just taken the place of a file. 0: no such flag there. */
const NO_LINKS = isWindows ? 0 : constants.O_NOFOLLOW;

/**
 * Opens what lies there itself, and fails with ELOOP for a link. Without a flag for that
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
    throw linkError();
  } catch (error) {
    await handle.close();
    throw error;
  }
}

async function using<T>(
  opening: Promise<fs.FileHandle>,
  action: (handle: fs.FileHandle) => Promise<T>,
): Promise<T> {
  const handle = await opening;
  try {
    return await action(handle);
  } finally {
    await handle.close();
  }
}

const sync = (opening: Promise<fs.FileHandle>): Promise<void> =>
  using(opening, (handle) => handle.sync());

/** A link is no file, so there is none. */
async function readItself(file: string): Promise<Uint8Array | undefined> {
  try {
    return await using(openItself(file, constants.O_RDONLY), (handle) => handle.readFile());
  } catch (error) {
    if (systemCode(error) === 'ELOOP') return undefined;
    throw error;
  }
}

/** Fails with EEXIST if the name is taken. */
const writeNew = (file: string, content: Uint8Array): Promise<void> =>
  using(openItself(file, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL), (handle) =>
    handle.writeFile(content),
  );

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

/** Gives a copy the time of the original, as exactly as Node can: to the microsecond. */
async function keepTime(from: string, to: string): Promise<void> {
  const { atimeNs, mtimeNs } = await fs.stat(from, { bigint: true });
  // Windows copies the time with the file, and more exactly.
  if ((await fs.stat(to, { bigint: true })).mtimeNs === mtimeNs) return;
  await fs.utimes(to, Number(atimeNs) / 1e9, Number(mtimeNs) / 1e9);
}

async function copyContent(from: string, to: string): Promise<void> {
  await fs.copyFile(from, to, constants.COPYFILE_EXCL);
  await keepTime(from, to);
  // Others force a file that can only be read. Windows does not.
  if (!isWindows) return sync(openItself(to, constants.O_RDONLY));
  const { mode } = await fs.stat(to);
  const isProtected = (mode & constants.S_IWUSR) === 0;
  if (isProtected) await fs.chmod(to, mode | constants.S_IWUSR);
  await sync(openItself(to, constants.O_RDWR));
  if (isProtected) await fs.chmod(to, mode);
}

/**
 * On Windows a junction can name the volume and not the letter of the drive. Node takes that
 * for a folder like any other. But the system tells where the way really ends.
 */
async function liesThere(folder: string): Promise<boolean> {
  const above = path.dirname(folder);
  const [real, realAbove] = await Promise.all(
    [folder, above].map((place) => fs.realpath(place).catch(() => undefined)),
  );
  // Some drives do not tell it of any folder.
  if (realAbove === undefined) return true;
  const way = real && path.relative(realAbove, real);
  return way?.toLowerCase() === path.basename(folder).toLowerCase();
}

/** Windows lets no file take the place of a link to a folder. The link goes first there. */
async function renameTo(from: string, to: string): Promise<void> {
  try {
    await fs.rename(from, to);
  } catch (error) {
    if (!(await unlessMissing(fs.lstat(to)))?.isSymbolicLink()) throw error;
    await fs.unlink(to);
    await fs.rename(from, to);
  }
}

export const nodeDisk: Disk = {
  read: (file) => limited(() => unlessMissing(readItself(file))),
  readThroughLink: (file) => limited(() => unlessMissing(fs.readFile(file))),

  async stamp(file) {
    const stat = await unlessMissing(fs.lstat(file, { bigint: true }));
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

  async links(folder) {
    const entries = (await unlessMissing(fs.readdir(folder, { withFileTypes: true }))) ?? [];
    return entries.filter((entry) => entry.isSymbolicLink()).map(({ name }) => name);
  },

  async isLink(place) {
    const stat = await unlessMissing(fs.lstat(place));
    if (!stat) return false;
    return stat.isSymbolicLink() || (isWindows && stat.isDirectory() && !(await liesThere(place)));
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
  async write(file, content) {
    // Never into what is there: a link can have the name, or the file a second name elsewhere.
    await unlessMissing(fs.unlink(file));
    await writeNew(file, content);
  },
  async create(file, content) {
    // Where a link leads nowhere, Windows could make the file it names.
    if (await unlessMissing(fs.lstat(file))) return false;
    return unlessThere(writeNew(file, content));
  },
  async copyFile(from, to) {
    const isLink = (await fs.lstat(from)).isSymbolicLink();
    await (isLink ? copyLink(from, to) : copyContent(from, to));
  },

  rename: renameTo,
  remove: (path) => fs.rm(path, { recursive: true, force: true }),

  // On a Mac, Node asks for F_FULLFSYNC here, which also empties the memory of the drive.
  syncFile: (file) => limitedForcing(() => sync(openItself(file, constants.O_RDWR))),
  async syncFolder(folder) {
    try {
      // Windows forces a folder to the disk only for those who may write to it.
      // Linux and macOS open a folder only for reading.
      await sync(fs.open(folder, isWindows ? 'r+' : 'r'));
    } catch (error) {
      // Nothing better can be done there, and the files themselves are safe.
      if (!cannotForceCodes.has(systemCode(error))) throw error;
    }
  },
};
