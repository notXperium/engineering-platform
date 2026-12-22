// Writes several files so that after any interruption, also a power failure,
// either all of them are old or all of them are new (06-speicher.md, section 4).
//
// 1. Every new content goes into a file with the ending ".next" beside the old
//    one and is forced to the disk.
// 2. "pending.json" is put in place. From here on the new state counts.
// 3. The ".next" files take the place of the old ones, and removed files go.
// 4. "pending.json" goes.

import { contentOf, type Content } from './content.ts';
import { makeFolders, type Disk } from './disk.ts';
import { jsonFile, parseRecord, recordOf } from './json.ts';
import { findFiles, foldersOf, NEXT, PENDING_FILE, placeOf } from './model-files.ts';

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
  readonly hasPendingFile: boolean;
}

/** All four steps. Whatever goes wrong on the way, "settle" puts it in order. */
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
  const next = async (name: string, bytes: Uint8Array): Promise<void> => {
    await disk.write(placeOf(root, name) + NEXT, bytes);
    await disk.syncFile(placeOf(root, name) + NEXT);
  };
  for (const name of swap) await next(name, changes.get(name)?.bytes ?? new Uint8Array());
  // Otherwise "pending.json" could survive a power failure and the names of
  // these files not.
  for (const folder of folders) await disk.syncFolder(placeOf(root, folder));

  await next(PENDING_FILE, jsonFile({ files, removed } satisfies PendingWrite));
  await disk.rename(placeOf(root, PENDING_FILE) + NEXT, placeOf(root, PENDING_FILE));
  await disk.syncFolder(root);

  const remove = Object.keys(removed).sort();
  await finishWrite(disk, root, { swap, remove, discard: [], hasPendingFile: true });
}

/** Steps 3 and 4. They can be interrupted and started again as often as needed. */
async function finishWrite(disk: Disk, root: string, work: RemainingWork): Promise<void> {
  const { swap, remove, discard, hasPendingFile } = work;
  for (const name of swap) {
    await disk.rename(placeOf(root, name) + NEXT, placeOf(root, name));
  }
  for (const name of remove) await disk.remove(placeOf(root, name));
  if (hasPendingFile) {
    for (const folder of foldersOf([PENDING_FILE, ...swap, ...remove])) {
      await disk.syncFolder(placeOf(root, folder));
    }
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
  const { names, waiting } = await findFiles(disk, root);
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
  return { places, work: { swap, remove, discard, hasPendingFile: pendingFile !== undefined } };
}

/** Finishes an interrupted write, or clears away what it left before it counted. */
export async function settle(disk: Disk, root: string): Promise<void> {
  const { work } = await findState(disk, root);
  await finishWrite(disk, root, work);
}
