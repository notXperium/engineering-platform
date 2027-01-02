// Writes several files so that after any interruption, also a power failure,
// either all of them are old or all of them are new (06-speicher.md, section 4).
//
// 1. Every new content goes into a file with the ending ".next" beside the old
//    one and is forced to the disk, all of them at the same time.
// 2. "pending.json" is put in place. From here on the new state counts.
// 3. The ".next" files take the place of the old ones, and removed files go.
// 4. "pending.json" goes.

import { contentOf, type Content } from './content.ts';
import { makeFolders, type Disk } from './disk.ts';
import { jsonFile, parseRecord, recordOf } from './json.ts';
import { foldersOf, NEXT, PENDING_FILE, placeOf } from './model-files.ts';
import { findOwnFiles } from './own-files.ts';

/** New content by the name of the file. undefined removes the file. */
export type FileChanges = ReadonlyMap<string, Content | undefined>;

/** The content of pending.json. */
interface PendingWrite {
  /** Checksum of the new content of each file that is written. */
  readonly files: Readonly<Record<string, string>>;
  /** Checksum of the old content of each file that is removed. */
  readonly removed: Readonly<Record<string, string>>;
}

/** What is left to do. */
interface RemainingWork {
  /** The ".next" files of these take the place of their originals. */
  readonly swap: readonly string[];
  readonly remove: readonly string[];
  /** The ".next" files of these belong to no write that counts. */
  readonly discard: readonly string[];
  /** Where names change, or have been changed already without being forced to the disk. */
  readonly folders: readonly string[];
  readonly hasPendingFile: boolean;
}

/**
 * All four steps. Whatever goes wrong on the way, "settle" puts it in order. Whoever
 * calls it has just looked at the files, so the folders are those of the project itself.
 */
export async function writeFiles(disk: Disk, root: string, changes: FileChanges): Promise<void> {
  const files: Record<string, string> = {};
  const removed: Record<string, string> = {};
  for (const [name, content] of changes) {
    const old = content ? undefined : await disk.read(placeOf(root, name));
    if (content) files[name] = content.hash;
    else if (old) removed[name] = contentOf(old).hash;
  }
  const swap = Object.keys(files).sort();

  const folders = foldersOf(swap);
  for (const folder of folders) await makeFolders(disk, placeOf(root, folder));
  await writeNext(disk, root, new Map(swap.map((name) => [name, changes.get(name)?.bytes])));
  // Otherwise "pending.json" could survive a power failure and the names of
  // these files not.
  for (const folder of folders) await disk.syncFolder(placeOf(root, folder));

  const pending = jsonFile({ files, removed } satisfies PendingWrite);
  await writeNext(disk, root, new Map([[PENDING_FILE, pending]]));
  await disk.rename(placeOf(root, PENDING_FILE) + NEXT, placeOf(root, PENDING_FILE));
  await disk.syncFolder(root);

  const remove = Object.keys(removed).sort();
  const changing = foldersOf([...swap, ...remove]);
  const work = { swap, remove, discard: [], folders: changing, hasPendingFile: true };
  await finishWrite(disk, root, work);
}

/**
 * Writes the ".next" files one after the other and forces them to the disk at the same time,
 * because that takes longest. It ends only when no file is being forced any more, also if it
 * fails: whoever puts things in order afterwards removes these files.
 */
async function writeNext(
  disk: Disk,
  root: string,
  contents: ReadonlyMap<string, Uint8Array | undefined>,
): Promise<void> {
  const forcing: Promise<void>[] = [];
  try {
    for (const [name, bytes = new Uint8Array()] of contents) {
      const file = placeOf(root, name) + NEXT;
      await disk.write(file, bytes);
      const forced = disk.syncFile(file);
      // It can fail while the next file is written. That is told below.
      forced.catch(() => undefined);
      forcing.push(forced);
    }
  } finally {
    await Promise.allSettled(forcing);
  }
  await Promise.all(forcing);
}

/** Steps 3 and 4. They can be interrupted and started again as often as needed. */
async function finishWrite(disk: Disk, root: string, work: RemainingWork): Promise<void> {
  const { swap, remove, discard, folders, hasPendingFile } = work;
  for (const name of swap) {
    await disk.rename(placeOf(root, name) + NEXT, placeOf(root, name));
  }
  for (const name of remove) await disk.remove(placeOf(root, name));
  if (hasPendingFile) {
    for (const folder of folders) await disk.syncFolder(placeOf(root, folder));
  }
  for (const name of discard) await disk.remove(placeOf(root, name) + NEXT);
  if (hasPendingFile) {
    await disk.remove(placeOf(root, PENDING_FILE));
    await disk.syncFolder(root);
  }
}

/** The files of a project, as if an interrupted write had been finished already. */
export interface FileState {
  /** Where to read each file. */
  readonly places: ReadonlyMap<string, string>;
  /** What an interrupted write has left to do. */
  readonly work: RemainingWork;
}

/** Changes nothing. */
export async function findState(disk: Disk, root: string): Promise<FileState> {
  const { names, waiting, folders } = await findOwnFiles(disk, root);
  const pendingFile = await disk.read(placeOf(root, PENDING_FILE));
  const pending = parseRecord(pendingFile);
  const files = new Map(Object.entries(recordOf(pending['files'])));
  const removed = new Map(Object.entries(recordOf(pending['removed'])));

  // Only a file with the right content is touched. After a power failure an old
  // "pending.json" could come back and meet the files of a later write.
  const holds = async (file: string, hash: unknown): Promise<boolean> => {
    const bytes = hash === undefined ? undefined : await disk.read(file);
    return bytes !== undefined && contentOf(bytes).hash === hash;
  };
  const places = new Map(names.map((name) => [name, placeOf(root, name)]));
  const remove: string[] = [];
  for (const name of names) {
    if (!(await holds(placeOf(root, name), removed.get(name)))) continue;
    remove.push(name);
    places.delete(name);
  }
  const swap: string[] = [];
  const discard: string[] = [];
  for (const name of waiting) {
    const file = placeOf(root, name) + NEXT;
    const isPart = await holds(file, files.get(name));
    (isPart ? swap : discard).push(name);
    if (isPart) places.set(name, file);
  }
  // Some files can have got their place before the interruption. Nothing tells which, so all
  // folders are forced to the disk before "pending.json" goes.
  const hasPendingFile = pendingFile !== undefined;
  return { places, work: { swap, remove, discard, folders, hasPendingFile } };
}

/** Finishes an interrupted write, or clears away what it left before it counted. */
export async function settle(disk: Disk, root: string): Promise<void> {
  const { work } = await findState(disk, root);
  // The interruption can have come before the name "pending.json" was safe on the disk. If it
  // got lost after the first file has its new place, old and new files would be mixed.
  if (work.hasPendingFile) await disk.syncFolder(root);
  await finishWrite(disk, root, work);
}
