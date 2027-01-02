// Backups are copies of ".platform" without "local", in a folder of their own
// beside the projects (06-speicher.md, section 6).

import path from 'node:path';
import type { BackupEntry, BackupReason } from '@platform/core/ports';
import { findState } from './atomic-write.ts';
import { forceNames, makeFolders, type Disk } from './disk.ts';
import { foldersOf, placeOf } from './model-files.ts';
import { countObjects } from './object-count.ts';
import { requireNoLink, unlessLinked } from './own-files.ts';
import { ifPossible } from './problems.ts';

/** So many daily backups stay. All others stay for good. */
const DAILY_BACKUPS = 14;
/** "backups" and the data folder stand above the folder with the backups of a project. */
const FOLDERS_ABOVE = 2;
/** The start of the name while a backup is made or removed. It does not count as one then. */
export const UNFINISHED = '.unfinished-';

const reasons: Readonly<Record<BackupReason, true>> = {
  migration: true,
  daily: true,
  restore: true,
};
const backupName = /^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)Z-([a-z]+)(?:-(\d+))?$/;

interface Backup extends Omit<BackupEntry, 'objectCount'> {
  /** Counts the backups made in the same second. */
  readonly number: number;
}

/** The newest one first. "folder" holds the backups of one project. */
export async function findBackups(disk: Disk, folder: string): Promise<Backup[]> {
  // The folder above, with the backups of all projects, can be a link of the user himself.
  await requireNoLink(disk, folder);
  const entries = await disk.list(folder);
  return entries
    .flatMap(({ name, isFolder }) => (isFolder ? (parseName(name) ?? []) : []))
    .sort((a, b) => (a.time === b.time ? b.number - a.number : a.time < b.time ? 1 : -1));
}

function parseName(id: string): Backup | undefined {
  const [, day, hours, minutes, seconds, reason = '', number = '1'] = backupName.exec(id) ?? [];
  if (!Object.hasOwn(reasons, reason)) return undefined;
  const time = `${day}T${hours}:${minutes}:${seconds}Z`;
  return { id, time, reason: reason as BackupReason, number: Number(number) };
}

export async function listBackups(disk: Disk, folder: string): Promise<BackupEntry[]> {
  const backups = await findBackups(disk, folder);
  const listed = backups.map(async ({ id, time, reason }): Promise<BackupEntry[]> => {
    // One with a link in it is not what the application has made.
    const state = await unlessLinked(findState(disk, path.join(folder, id)));
    if (!state) return [];
    return [{ id, time, reason, objectCount: await countObjects(disk, state.places) }];
  });
  return (await Promise.all(listed)).flat();
}

export async function hasDailyBackup(disk: Disk, folder: string, now: string): Promise<boolean> {
  const day = now.slice(0, 'yyyy-mm-dd'.length);
  const backups = await findBackups(disk, folder);
  return backups.some(({ time, reason }) => reason === 'daily' && time.startsWith(day));
}

/** Gives the id of the backup. It is there as a whole or not at all, and safe on the disk. */
export async function makeBackup(
  disk: Disk,
  root: string,
  folder: string,
  { reason, now }: { readonly reason: BackupReason; readonly now: string },
): Promise<string> {
  const sameSecond = (await findBackups(disk, folder)).filter(({ time }) => time === now);
  const number = (sameSecond[0]?.number ?? 0) + 1;
  const id = `${now.replaceAll(':', '-')}-${reason}${number > 1 ? `-${number}` : ''}`;

  const contents = await readBackup(disk, root);
  const unfinished = path.join(folder, UNFINISHED + id);
  await writeNewFolder(disk, unfinished, contents);
  await disk.rename(unfinished, path.join(folder, id));
  await forceNames(disk, folder, FOLDERS_ABOVE);
  // The backup is made. What cannot be tidied up now goes with the next one.
  await ifPossible(() => tidy(disk, folder));
  return id;
}

/**
 * The same for the reason "migration", but only once for the same files: a
 * migration that fails is tried again with every opening.
 */
export async function makeMigrationBackup(
  disk: Disk,
  root: string,
  folder: string,
  now: string,
): Promise<string> {
  const last = (await findBackups(disk, folder)).find(({ reason }) => reason === 'migration');
  if (last && (await areSame(disk, root, path.join(folder, last.id)))) {
    await forceNames(disk, folder, FOLDERS_ABOVE);
    return last.id;
  }
  return makeBackup(disk, root, folder, { reason: 'migration', now });
}

async function areSame(disk: Disk, root: string, otherRoot: string): Promise<boolean> {
  const files = await readBackup(disk, root);
  const others = await unlessLinked(readBackup(disk, otherRoot));
  if (!others) return false;
  const isSame = ([name, bytes]: [string, Uint8Array]): boolean => {
    const other = others.get(name);
    return other !== undefined && Buffer.compare(bytes, other) === 0;
  };
  return files.size === others.size && [...files].every(isSame);
}

/** The files of a backup or of a project, byte by byte. */
export async function readBackup(
  disk: Disk,
  root: string,
): Promise<ReadonlyMap<string, Uint8Array>> {
  const { places } = await findState(disk, root);
  const contents = new Map<string, Uint8Array>();
  for (const [name, place] of places) {
    const bytes = await disk.read(place);
    if (bytes) contents.set(name, bytes);
  }
  return contents;
}

/** Writes files into a folder nobody looks at yet and forces everything to the disk. */
export async function writeNewFolder(
  disk: Disk,
  target: string,
  contents: ReadonlyMap<string, Uint8Array>,
): Promise<void> {
  const folders = foldersOf(contents.keys());
  // An interruption can have left some of them there, and somebody else anything.
  await requireNoLink(disk, target, ...folders.map((folder) => placeOf(target, folder)));
  await makeFolders(disk, target);
  for (const folder of folders) await makeFolders(disk, placeOf(target, folder));
  for (const [name, bytes] of contents) {
    await disk.write(placeOf(target, name), bytes);
    await disk.syncFile(placeOf(target, name));
  }
  for (const folder of folders) await disk.syncFolder(placeOf(target, folder));
}

/** Removes old daily backups and what an interruption has left behind. */
async function tidy(disk: Disk, folder: string): Promise<void> {
  const daily = (await findBackups(disk, folder)).filter(({ reason }) => reason === 'daily');
  for (const { id } of daily.slice(DAILY_BACKUPS)) {
    // First the name, so that no half removed backup is offered to anybody.
    await disk.rename(path.join(folder, id), path.join(folder, UNFINISHED + id));
  }
  for (const { name } of await disk.list(folder)) {
    if (name.startsWith(UNFINISHED)) await disk.remove(path.join(folder, name));
  }
}
