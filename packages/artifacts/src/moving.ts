// Giving files and folders names without ever replacing anything. The system has no
// such call for Node: renaming takes the place of what lies there. A second name for
// a file does not: if the name is taken, it fails, also when somebody was quicker
// than the check before. Then the old name goes. Whatever stops the work in between,
// the whole file is there, under one of the two names or under both.
//
// On a Mac nobody would hear any more that such a file was removed. There an empty file
// keeps the place, and the whole one takes it. What somebody puts there between the last
// look and the new name would be lost; these are two calls, one right after the other.

import { randomUUID } from 'node:crypto';
import path from 'node:path';
import {
  ifPossible,
  isMissing,
  systemCode,
  unlessMissing,
  type FileDisk,
  type Status,
} from './disk.ts';
import { PLACE_MARK } from './names.ts';
import { folded } from './paths.ts';
import { Places, type Target } from './places.ts';
import { naming, refusal, refuse } from './problems.ts';

/** Looks like the answer of the system. */
class NameTaken extends Error {
  readonly code = 'EEXIST';
}

/**
 * Gives a file its new name. Afterwards it can still have the old one as well:
 * that is the case if the result is true.
 */
export async function claimName(disk: FileDisk, from: string, to: string): Promise<boolean> {
  if (!disk.tellsAfterSecondName) {
    if (await isSameEntry(disk, from, to)) await disk.rename(from, to);
    else await takeReserved(disk, from, to);
    return false;
  }
  try {
    await disk.addName(from, to);
    return true;
  } catch (error) {
    if (isMissing(error)) throw error;
    if (await isSameEntry(disk, from, to)) await disk.rename(from, to);
    else if (systemCode(error) === 'EEXIST') throw error;
    else await takeReserved(disk, from, to);
    return false;
  }
}

/**
 * Where only the capital letters change, a disk that does not see them finds something
 * at the new name already: the file itself.
 */
async function isSameEntry(disk: FileDisk, from: string, to: string): Promise<boolean> {
  if (folded(from) !== folded(to)) return false;
  const there = await unlessMissing(disk.status(to));
  return there?.number === (await disk.status(from)).number;
}

/**
 * For files on a Mac, for folders on Windows, and for file systems that know no second
 * name, such as that of most memory sticks. An empty file keeps the place until the other
 * one comes.
 */
async function takeReserved(disk: FileDisk, from: string, to: string): Promise<void> {
  const mark = path.join(path.dirname(to), `${randomUUID()}${PLACE_MARK}`);
  try {
    await createEmpty(disk, mark);
    const isOwn = await keepPlace(disk, mark, to);
    try {
      // Nothing may come between these two.
      if (!(await isOwn())) throw new NameTaken();
      await disk.rename(from, to);
    } catch (error) {
      await ifPossible(async () => {
        if (await isOwn()) await disk.removeFile(to);
      });
      throw error;
    }
  } finally {
    await ifPossible(() => disk.removeFile(mark));
  }
}

/**
 * The empty file is a second name of the mark. If the application ends in between, the
 * next one finds the mark and knows by it that the empty file is nobody else's. Without
 * second names nothing tells that, and then the empty file stays.
 *
 * Gives the question whether that file still lies there, and nobody has written into it.
 */
async function keepPlace(
  disk: FileDisk,
  mark: string,
  to: string,
): Promise<() => Promise<boolean>> {
  const isEmpty = ({ kind, size }: Status) => kind === 'file' && size === 0;
  const { number, drive } = await disk.status(mark);
  try {
    await disk.addName(mark, to);
  } catch (error) {
    if (systemCode(error) === 'EEXIST') throw error;
    await createEmpty(disk, to);
    // Without second names the numbers can be made up, and change.
    return async () => isEmpty(await disk.status(to));
  }
  return async () => {
    const there = await unlessMissing(disk.status(to));
    return (
      there !== undefined && isEmpty(there) && there.number === number && there.drive === drive
    );
  };
}

/** Leaves nothing behind if it fails. */
async function createEmpty(disk: FileDisk, file: string): Promise<void> {
  const writer = await disk.create(file);
  try {
    await writer.close();
  } catch (error) {
    await ifPossible(() => disk.removeFile(file));
    throw error;
  }
}

/** Removes an empty file that kept a place when the application ended, with its mark. */
export async function removeMark(
  disk: FileDisk,
  mark: string,
  others: readonly string[],
): Promise<void> {
  const { number } = await disk.status(mark);
  for (const file of others) {
    const status = await unlessMissing(disk.status(file));
    // Once somebody has written into it, it is a file like any other.
    if (status?.number === number && status.size === 0) await disk.removeFile(file);
  }
  await disk.removeFile(mark);
}

/** Takes the new name away again, if it is still the same file. */
export async function giveBack(disk: FileDisk, from: string, to: string): Promise<void> {
  const [one, other] = [await disk.status(from), await disk.status(to)];
  if (one.number === other.number) await disk.removeFile(to);
}

async function moveFile(disk: FileDisk, from: string, to: string): Promise<void> {
  // Windows gives a second name also to a file that another program holds, but does not take
  // the old one away. Renaming it to the name that it has changes nothing and fails then.
  if (isWindows) await disk.rename(from, from);
  if (!(await claimName(disk, from, to))) return;
  try {
    await disk.removeFile(from);
  } catch (error) {
    await ifPossible(() => giveBack(disk, from, to));
    throw error;
  }
}

/**
 * A folder has no second name. Linux and macOS put it only in the place of an empty
 * folder, so nothing is lost if one came there since the check. Windows also puts it in
 * the place of a file; there an empty one of its own keeps the place.
 */
async function moveFolder(disk: FileDisk, from: string, to: string): Promise<void> {
  if (await isSameEntry(disk, from, to)) return disk.rename(from, to);
  const isTaken = async () => (await unlessMissing(disk.status(to))) !== undefined;
  if (await isTaken()) throw new NameTaken();
  try {
    await (isWindows ? takeReserved(disk, from, to) : disk.rename(from, to));
  } catch (error) {
    if (await isTaken()) throw new NameTaken();
    // Windows says so if another program holds something in it.
    throw isWindows && heldCodes.has(systemCode(error)) ? refusal({ code: 'in-use' }) : error;
  }
}
const isWindows = process.platform === 'win32';
const heldCodes: ReadonlySet<string | undefined> = new Set(['EPERM', 'EACCES']);

export interface Step {
  readonly from: string;
  readonly isFolder: boolean;
  /** The path of the project that `from` has. */
  readonly path: string;
  readonly target: Target;
  /** As the caller has given it. */
  readonly wanted: string;
}

/** Nothing may lie at a target, but for the very file that gets other capital letters. */
export async function checkFree(
  places: Places,
  steps: readonly Pick<Step, 'target' | 'wanted' | 'from'>[],
): Promise<void> {
  const given = new Set<string>();
  const taken: string[] = [];
  for (const { target, wanted, from } of steps) {
    const isTwice = given.has(folded(target.path));
    given.add(folded(target.path));
    const there = await places.at(target);
    if (isTwice || there.some(({ place }) => place !== from)) taken.push(wanted);
  }
  if (taken.length > 0) refuse({ code: 'target-exists', paths: taken });
}

/** All of them or none. */
export async function moveAll(disk: FileDisk, steps: readonly Step[]): Promise<void> {
  const done: (() => Promise<void>)[] = [];
  const moveOne = (isFolder: boolean, from: string, to: string) =>
    isFolder ? moveFolder(disk, from, to) : moveFile(disk, from, to);
  try {
    for (const { from, isFolder, path: old, target, wanted } of steps) {
      if (from === target.place) continue;
      // It can have gone along with its folder in an earlier step.
      if (!(await unlessMissing(disk.status(from)))) refuse({ code: 'not-found', path: old });
      await naming(wanted, () => moveOne(isFolder, from, target.place));
      done.unshift(() => moveOne(isFolder, target.place, from));
    }
  } catch (error) {
    for (const undo of done) await ifPossible(undo);
    throw error;
  }
}

/** The same target, after something before it can have brought the folders that it needs. */
export const missingNow = async (
  disk: FileDisk,
  root: string,
  wanted: string,
  target: Target,
): Promise<Target> =>
  target.missing.length > 0 ? new Places(disk, root).targetAt(wanted) : target;

/** Gives those that it has made. If one cannot be made, the others are removed again. */
export async function makeFolders(disk: FileDisk, target: Target): Promise<readonly string[]> {
  const made: string[] = [];
  try {
    for (const folder of target.missing) {
      await naming(target.path, () => disk.makeFolder(folder));
      made.push(folder);
    }
  } catch (error) {
    await removeEmpty(disk, made);
    throw error;
  }
  return made;
}

/** The inner folders first. One in which something lies by now stays. */
export async function removeEmpty(disk: FileDisk, folders: readonly string[]): Promise<void> {
  for (const folder of folders.toReversed()) await ifPossible(() => disk.removeFolder(folder));
}

/** So the names survive a power failure. Some file systems cannot do that for a folder. */
export async function syncFolders(disk: FileDisk, places: Iterable<string>): Promise<void> {
  const folders = new Set([...places].map((place) => path.dirname(place)));
  for (const folder of folders) await ifPossible(() => disk.syncFolder(folder));
}
