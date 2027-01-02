// What the store needs from a file system. Only node-disk.ts talks to the real
// one, so a test can stop the work at every single step.

import path from 'node:path';

export interface DiskEntry {
  readonly name: string;
  readonly isFolder: boolean;
}

/** What there is to copy. A link is a name that stands for a file or a folder elsewhere. */
export interface SurveyedEntry {
  readonly name: string;
  readonly kind: 'file' | 'folder' | 'link';
  /** In bytes; 0 for anything but a file. */
  readonly size: number;
  /** The time of the last change, as exactly as the system tells it. */
  readonly modified: string;
}

/** The same for every way to write the path of a folder. */
export interface FolderIdentity {
  /** Without links on the way. */
  readonly path: string;
  readonly number: string;
}

/**
 * All paths are absolute. A failure throws an error with the "code" of the system.
 * A link that lies at the path itself is never followed: it is no file. Whether a
 * folder on the way is one has to be asked with "isLink".
 */
export interface Disk {
  /** undefined if there is no such file. */
  read(file: string): Promise<Uint8Array | undefined>;
  /**
   * The only exception: reads what a link leads to. For a file that the user himself
   * keeps, and that no project can bring along.
   */
  readThroughLink(file: string): Promise<Uint8Array | undefined>;
  /**
   * Changes whenever the file is written or replaced; found without reading it.
   * undefined if there is no such file.
   */
  stamp(file: string): Promise<string | undefined>;
  /** Files and folders, nothing else. Empty if there is no such folder. */
  list(folder: string): Promise<readonly DiskEntry[]>;
  /** The names of the links that "list" leaves out. */
  links(folder: string): Promise<readonly string[]>;
  /** true if the path itself is a link, also if it leads nowhere. false if nothing is there. */
  isLink(place: string): Promise<boolean>;
  /**
   * Like "list", but with links and with what tells whether a copy is complete.
   * undefined if there is no such folder. Pipes and the like have no content and
   * are left out.
   */
  survey(folder: string): Promise<readonly SurveyedEntry[] | undefined>;
  /** undefined if there is no such folder. */
  identify(folder: string): Promise<FolderIdentity | undefined>;

  /** The folder above has to be there. false if the folder is there already. */
  makeFolder(folder: string): Promise<boolean>;
  /**
   * Makes a new file with this name; the file or the link that had it goes. A
   * power failure can still undo it.
   */
  write(file: string, content: Uint8Array): Promise<void>;
  /** Like "write", but gives false and changes nothing if the name is taken already. */
  create(file: string, content: Uint8Array): Promise<boolean>;
  /**
   * Copies a file with the time of its last change, or a link as a link, and
   * forces the copy to the disk. Fails with EEXIST if the new name is taken.
   */
  copyFile(from: string, to: string): Promise<void>;
  /** A file takes the place of the file that has the new name. */
  rename(from: string, to: string): Promise<void>;
  /** A file, or a folder with everything in it. Fine if there is none. */
  remove(path: string): Promise<void>;
  /** Forces the content of a file to the disk, so it survives a power failure. */
  syncFile(file: string): Promise<void>;
  /** The same for the names in a folder: what was created, renamed or removed there. */
  syncFolder(folder: string): Promise<void>;
}

/**
 * The code of the system or of Node, such as "ENOSPC"; undefined if the error
 * is a mistake in the program. The message is never passed on: it names the
 * folders of the user.
 */
export function systemCode(error: unknown): string | undefined {
  const code = error instanceof Error && 'code' in error ? error.code : undefined;
  return typeof code === 'string' ? code : undefined;
}

/** As the system says it when it is to open a link and not to follow it. */
export function linkError(): Error {
  return Object.assign(new Error('A link'), { code: 'ELOOP' });
}

/** With all the folders above it. Their names survive a power failure. */
export async function makeFolders(disk: Disk, folder: string): Promise<void> {
  const above = path.dirname(folder);
  let isNew: boolean;
  try {
    isNew = await disk.makeFolder(folder);
  } catch (error) {
    // At the top there is nothing above: the drive is missing.
    if (systemCode(error) !== 'ENOENT' || above === folder) throw error;
    await makeFolders(disk, above);
    isNew = await disk.makeFolder(folder);
  }
  if (isNew) await disk.syncFolder(above);
}

/**
 * Forces the names in a folder to the disk, and those of the folder itself and
 * of so many above it. An application that crashed can have made them without
 * getting as far as that.
 */
export async function forceNames(disk: Disk, folder: string, above: number): Promise<void> {
  await disk.syncFolder(folder);
  if (above > 0) await forceNames(disk, path.dirname(folder), above - 1);
}

/** A single file that is either old or new, also after a power failure. */
export async function replaceFile(disk: Disk, file: string, content: Uint8Array): Promise<void> {
  await makeFolders(disk, path.dirname(file));
  await disk.write(`${file}.next`, content);
  await disk.syncFile(`${file}.next`);
  await disk.rename(`${file}.next`, file);
}

/** Waits for so many milliseconds. */
export type Pause = (milliseconds: number) => Promise<void>;

const pauses = [20, 50, 100, 200, 400];
/** What Windows says while a virus scanner or the search index holds a file. */
const heldCodes: ReadonlySet<string | undefined> = new Set([
  'EPERM',
  'EACCES',
  'EBUSY',
  'ENOTEMPTY',
]);

/** Renames and removes again, up to five times, while another program holds the file. */
export function patientDisk(disk: Disk, pause: Pause): Disk {
  const patiently = async (action: () => Promise<void>): Promise<void> => {
    for (const milliseconds of pauses) {
      try {
        return await action();
      } catch (error) {
        if (!heldCodes.has(systemCode(error))) throw error;
        await pause(milliseconds);
      }
    }
    return action();
  };
  return {
    read: (file) => disk.read(file),
    readThroughLink: (file) => disk.readThroughLink(file),
    stamp: (file) => disk.stamp(file),
    list: (folder) => disk.list(folder),
    links: (folder) => disk.links(folder),
    isLink: (place) => disk.isLink(place),
    survey: (folder) => disk.survey(folder),
    identify: (folder) => disk.identify(folder),
    makeFolder: (folder) => disk.makeFolder(folder),
    write: (file, content) => disk.write(file, content),
    create: (file, content) => disk.create(file, content),
    copyFile: (from, to) => disk.copyFile(from, to),
    rename: (from, to) => patiently(() => disk.rename(from, to)),
    remove: (path) => patiently(() => disk.remove(path)),
    syncFile: (file) => disk.syncFile(file),
    syncFolder: (folder) => disk.syncFolder(folder),
  };
}
