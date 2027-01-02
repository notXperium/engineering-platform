// Keeps a project from being open twice, here or in another running
// application. The lock is a file that names the process holding it. A lock
// whose process has ended is taken over.

import path from 'node:path';
import { makeFolders, systemCode, type Disk, type Pause } from './disk.ts';
import { jsonFile, parseRecord } from './json.ts';
import { isLocalReached, requireOwnFolders } from './own-files.ts';
import type { Processes } from './processes.ts';

export interface Lock {
  /** The folder "local" can have moved with its project since the lock was taken. */
  release(localFolder: string): Promise<void>;
}

export interface LockContext {
  readonly disk: Disk;
  readonly processes: Processes;
  readonly pause: Pause;
}

export const LOCK_FILE = 'lock';
/** Two sources tell when a process started, and they differ a little. */
const TOLERANCE = 10_000;
/** So often the lock can be gone when looked at and there again when taken. */
const ATTEMPTS = 5;

/** The numbers of the locks this process holds. */
const heldHere = new Set<number>();
let lastNumber = 0;

/** undefined if somebody else holds the lock. Refused if a folder of the project is a link. */
export async function takeLock(
  context: LockContext,
  localFolder: string,
): Promise<Lock | undefined> {
  const { disk, processes } = context;
  const file = path.join(localFolder, LOCK_FILE);
  const number = ++lastNumber;
  const { own, ownStart, boot } = processes;
  const content = jsonFile({ process: own, started: ownStart, boot, number });
  await requireOwnFolders(disk, path.dirname(localFolder));
  await makeFolders(disk, localFolder);
  // Before the file is there: whoever finds it must not take it for an abandoned one.
  heldHere.add(number);
  let isTaken = false;
  try {
    isTaken = await putLock(context, file, content, `${file}-${processes.own}-${number}`);
  } finally {
    if (!isTaken) heldHere.delete(number);
  }
  if (!isTaken) return undefined;
  return {
    async release(folder) {
      heldHere.delete(number);
      if (!(await isLocalReached(disk, folder))) return;
      const place = path.join(folder, LOCK_FILE);
      const found = await disk.read(place);
      if (found && isSame(found, content)) await disk.remove(place);
    },
  };
}

async function putLock(
  context: LockContext,
  file: string,
  content: Uint8Array,
  aside: string,
): Promise<boolean> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (await context.disk.create(file, content)) return true;
    if (!(await removeAbandoned(context, file, aside))) return false;
  }
  return false;
}

function isSame(a: Uint8Array, b: Uint8Array): boolean {
  return Buffer.compare(a, b) === 0;
}

/** A lock that is a link, or that lies behind one, is not the lock of this project. */
export async function isLocked(context: LockContext, localFolder: string): Promise<boolean> {
  if (!(await isLocalReached(context.disk, localFolder))) return false;
  return isHeld(context, await context.disk.read(path.join(localFolder, LOCK_FILE)));
}

/** true if the lock is gone. */
async function removeAbandoned(
  context: LockContext,
  file: string,
  aside: string,
): Promise<boolean> {
  const { disk, pause } = context;
  let found = await disk.read(file);
  if (found && parseRecord(found)['number'] === undefined) {
    // Perhaps the other process is just writing it.
    await pause(100);
    found = await disk.read(file);
  }
  // No process holds a link. It goes, and what it leads to stays as it is.
  if (!found && !(await disk.isLink(file))) return true;
  if (found && (await isHeld(context, found))) return false;
  // Another process can find the same abandoned lock at the same moment and
  // have its own in place by now. Moving the file shows which one it was.
  try {
    await disk.rename(file, aside);
  } catch (error) {
    if (systemCode(error) === 'ENOENT') return true;
    throw error;
  }
  const moved = await disk.read(aside);
  if (found ? moved && isSame(moved, found) : await disk.isLink(aside)) {
    await disk.remove(aside);
    return true;
  }
  await disk.rename(aside, file);
  return false;
}

async function isHeld(
  { processes }: LockContext,
  content: Uint8Array | undefined,
): Promise<boolean> {
  const { process, started, boot, number } = parseRecord(content);
  if (typeof process !== 'number' || typeof started !== 'number') return false;
  // No process outlives the computer it runs on. If one side does not know this start of the
  // computer, it says nothing, and the process is asked about.
  if (boot !== undefined && processes.boot !== undefined && boot !== processes.boot) return false;
  if (process === processes.own) {
    // Otherwise the lock is from an earlier process that had the same number.
    return started === processes.ownStart && typeof number === 'number' && heldHere.has(number);
  }
  const start = await processes.startOf(process);
  if (start === undefined || start === 'unknown') return start === 'unknown';
  // A process that started later has only been given the same number.
  return start <= started + TOLERANCE;
}
