// Backups are copies of ".platform" without "local", in a folder of their own
// beside the projects (06-speicher.md, section 6).

import path from 'node:path';
import type { BackupEntry, BackupReason } from '@platform/core/ports';
import { findState } from './atomic-write.ts';
import { makeFolders, type Disk } from './disk.ts';
import { foldersOf, placeOf } from './model-files.ts';
import { countObjects } from './object-count.ts';
import { ifPossible } from './problems.ts';

/** So many daily backups stay. All others stay for good. */
const DAILY_BACKUPS = 14;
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
  return Promise.all(
    backups.map(async ({ id, time, reason }) => {
      const { places } = await findState(disk, path.join(folder, id));
      return { id, time, reason, objectCount: await countObjects(disk, places) };
    }),
  );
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
  await writeNewFolder(disk, path.join(folder, UNFINISHED + id), contents);
  await disk.rename(path.join(folder, UNFINISHED + id), path.join(folder, id));
  await disk.syncFolder(folder);
  // The backup is made. What cannot be tidied up now goes with the next one.
  await ifPossible(() => tidy(disk, folder));
  return id;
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
  await makeFolders(disk, target);
  const folders = foldersOf(contents.keys());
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
