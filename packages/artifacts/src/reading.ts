// What lies below "files": listing it, and hashing what is new or has changed and
// is finished (06-speicher.md, section 8). A file whose size, time and identifier
// are still those of the last time is not read again.

import { createHash } from 'node:crypto';
import path from 'node:path';
import {
  ifPossible,
  isMissing,
  systemCode,
  unlessMissing,
  type Entry,
  type FileDisk,
  type Status,
} from './disk.ts';
import type { FilesIndex } from './files-index.ts';
import type { Identify } from './identifier.ts';
import { isLeftOut } from './left-out.ts';
import { removeMark } from './moving.ts';
import { FILES, PLACE_MARK, UNFINISHED_COPY } from './names.ts';
import { folderOf, isInside, normal } from './paths.ts';
import type { Places } from './places.ts';
import { forEachTogether } from './together.ts';

/** A file is finished when it has not changed for so long. */
export const REST_MS = 500;
/** More at a time is no quicker: Node does no more than four. */
const LOOKING = 16;
const HASHING = 3;
/** So much of a file is in memory at a time. */
export const PIECE = 1024 * 1024;

/** A file as it was last read. */
export interface KnownFile {
  readonly path: string;
  /** Where it lies, as the disk writes it. */
  readonly place: string;
  readonly size: number;
  readonly mtimeNs: bigint;
  readonly fileId?: string | undefined;
  readonly first: number;
  /** Missing if it is not finished or cannot be read just now. */
  readonly hash?: string | undefined;
  /** Since when it was seen like this. Only for files that are not finished. */
  readonly since?: number | undefined;
  /** Another program holds it, or nobody may read it. */
  readonly isClosed?: true | undefined;
}

/** A folder as it was last read, also "files" itself. */
export interface KnownFolder {
  readonly path: string;
  readonly place: string;
  /**
   * When a name in it was last made, changed or removed. Missing if that was just now: it
   * could have happened once more in the same step of the time.
   */
  readonly mtimeNs?: bigint | undefined;
}

export interface Known {
  readonly files: readonly KnownFile[];
  readonly folders: readonly KnownFolder[];
}

export interface Reading {
  readonly disk: FileDisk;
  readonly places: Places;
  readonly identify: Identify;
  readonly index: FilesIndex;
  readonly now: () => number;
  /** undefined the first time: then everything is read. */
  readonly known: Known | undefined;
  /** Copies that are not placed yet. Others were left behind and are removed the first time. */
  readonly isInWork: (place: string) => boolean;
  /** Ends the reading if the folder was closed in the meantime. */
  readonly checkOpen: () => void;
}

/** Reads the folders with everything in them. The rest stands as it is known. */
export async function readFolders(reading: Reading, wanted: readonly string[]): Promise<Known> {
  const { known, disk, places } = reading;
  const again = known
    ? [...new Set(wanted)].filter(
        (folder) => !wanted.some((one) => one !== folder && isInside(folder, one)),
      )
    : [FILES];
  const isKept = (one: string) => !again.some((folder) => isInside(one, folder));
  const folders = known?.folders.filter((folder) => isKept(folder.path)) ?? [];
  const kept = known?.files.filter((file) => isKept(file.path)) ?? [];
  const listed: Listed[] = [];
  /** What the system gives no answer for. */
  const silent: string[] = [];

  const walk = async (place: string, folder: string): Promise<void> => {
    let entries: readonly Entry[] = [];
    let mtimeNs: bigint | undefined;
    try {
      const age = BigInt(Math.floor(reading.now()) - REST_MS) * 1_000_000n;
      const status = await disk.status(place);
      if (status.mtimeNs <= age) ({ mtimeNs } = status);
      entries = await disk.list(place);
    } catch (error) {
      if (isMissing(error)) return;
      // Without an answer for "files" itself there is nothing to say at all.
      if (systemCode(error) === undefined || folder === FILES) throw error;
      silent.push(folder);
      const isBelow = (one: KnownFolder) => one.path !== folder && isInside(one.path, folder);
      folders.push(...(known?.folders.filter(isBelow) ?? []));
    }
    folders.push({ path: folder, place, mtimeNs });
    if (!known) await removeLeftBehind(reading, place, entries);
    for (const { name, kind } of entries) {
      const one = { place: path.join(place, name), path: `${folder}/${normal(name)}` };
      if (isLeftOut(name, kind === 'folder')) continue;
      if (kind === 'folder') await walk(one.place, one.path);
      else if (kind === 'file') listed.push(one);
    }
  };
  for (const folder of again) {
    for (const { kind, place } of await places.findAll(folder)) {
      if (kind === 'folder') await walk(place, folder);
    }
  }

  const files: KnownFile[] = [];
  const unread: { readonly file: KnownFile; readonly status: Status }[] = [];
  await forEachTogether(listed, LOOKING, async (one) => {
    const now = reading.now();
    let status: Status | undefined;
    try {
      status = await unlessMissing(disk.status(one.place));
    } catch (error) {
      if (systemCode(error) === undefined) throw error;
      silent.push(one.path);
    }
    if (status?.kind !== 'file') return;
    const file = describe(reading, one, status, now);
    if (file.hash === undefined && file.since === undefined) unread.push({ file, status });
    else files.push(file);
  });
  await forEachTogether(unread, HASHING, async ({ file, status }) => {
    files.push(...(await hashed(reading, file, status)));
  });
  return {
    files: [...kept, ...files, ...silent.flatMap((one) => lastKnownAt(reading, one))],
    folders,
  };
}

type Listed = Pick<KnownFile, 'place' | 'path'>;

/** What an application that ended in the middle of its work has left in a folder. */
async function removeLeftBehind(
  { disk, isInWork }: Reading,
  folder: string,
  entries: readonly Entry[],
): Promise<void> {
  const files = entries.filter(({ kind }) => kind === 'file').map(({ name }) => name);
  const places = (names: readonly string[]) => names.map((name) => path.join(folder, name));
  const isOurs = (name: string) => name.endsWith(UNFINISHED_COPY);
  const others = places(files.filter((name) => !isOurs(name)));
  for (const place of places(files.filter(isOurs))) {
    if (isInWork(place)) continue;
    const isMark = place.endsWith(PLACE_MARK);
    await ifPossible(() => (isMark ? removeMark(disk, place, others) : disk.removeFile(place)));
  }
}

/** With its hash if it is as it was, or with `since` if it has to rest. */
function describe(
  { known, index, identify }: Reading,
  one: Listed,
  status: Status,
  now: number,
): KnownFile {
  const { size, mtimeNs } = status;
  const kept = index.files.get(one.path);
  const last = known && knownAt(known).get(one.place);
  const fileId = identify(status, now, [kept?.fileId, last?.fileId]);
  const file = { ...one, size, mtimeNs, fileId, first: kept?.first ?? index.scan + 1 };
  const isAsBefore = (old: Pick<KnownFile, 'size' | 'mtimeNs' | 'fileId'>) =>
    old.size === size && old.mtimeNs === mtimeNs && old.fileId === fileId;

  const isAsLast = last !== undefined && isAsBefore(last);
  if (isAsLast && last.hash !== undefined) return { ...file, hash: last.hash };
  if (kept?.hash !== undefined && isAsBefore({ ...kept, mtimeNs: BigInt(kept.mtimeNs) })) {
    return { ...file, hash: kept.hash };
  }
  const age = now - Number(mtimeNs / 1_000_000n);
  if (age >= REST_MS) return file;
  // A time that is still to come, as after unpacking an archive from elsewhere, says nothing.
  // Such a file is finished when it was seen to stay as it is for so long.
  const since = isAsLast ? (last.since ?? now) : now;
  return age < 0 && now - since >= REST_MS ? file : { ...file, since };
}

const byPlace = new WeakMap<Known, ReadonlyMap<string, KnownFile>>();
function knownAt(known: Known): ReadonlyMap<string, KnownFile> {
  const map = byPlace.get(known) ?? new Map(known.files.map((file) => [file.place, file]));
  byPlace.set(known, map);
  return map;
}

/** Nothing if the file is gone by now. */
async function hashed(
  { disk, now, checkOpen }: Reading,
  file: KnownFile,
  before: Status,
): Promise<readonly KnownFile[]> {
  try {
    const hash = await hashOf(disk, file.place, checkOpen);
    const after = await disk.status(file.place);
    const isSame =
      after.kind === 'file' &&
      after.size === before.size &&
      after.mtimeNs === before.mtimeNs &&
      after.number === before.number;
    return [isSame ? { ...file, hash } : { ...file, since: now() }];
  } catch (error) {
    if (isMissing(error)) return [];
    if (systemCode(error) === undefined) throw error;
    return [{ ...file, isClosed: true }];
  }
}

/** `onPiece` is called before every piece, and can end it. */
export async function hashOf(disk: FileDisk, place: string, onPiece: () => void): Promise<string> {
  const hash = createHash('sha256');
  const reader = await disk.openToRead(place);
  try {
    const piece = Buffer.allocUnsafe(PIECE);
    for (let position = 0; ;) {
      onPiece();
      const length = await reader.read(piece, position);
      if (length === 0) return named(hash.digest('hex'));
      hash.update(piece.subarray(0, length));
      position += length;
    }
  } finally {
    await reader.close();
  }
}

/** As the model names the content of a file. */
export const named = (hash: string): string => `sha256:${hash}`;

/**
 * For a folder, or a single file, that nobody may look at just now. The files are not
 * gone; nothing can be said about them, as about a file that cannot be read.
 */
function lastKnownAt({ known, index }: Reading, path: string): readonly KnownFile[] {
  const files: readonly KnownFile[] =
    known?.files ??
    [...index.files].map(([one, { size, mtimeNs, fileId, first }]) => ({
      ...{ path: one, place: one, size, mtimeNs: BigInt(mtimeNs), fileId, first },
    }));
  return files
    .filter((file) => isInside(file.path, path))
    .map((file) => ({ ...file, hash: undefined, isClosed: true }));
}

/**
 * The folders in which a name has come or gone since they were read. The library that
 * watches them leaves out a file that was replaced and then removed, or moved away, in
 * the same moment.
 */
export async function changedFolders(
  disk: FileDisk,
  { folders }: Known,
): Promise<readonly string[]> {
  const changed: string[] = [];
  await forEachTogether(folders, LOOKING, async ({ path: one, place, mtimeNs }) => {
    let now: bigint | undefined;
    await ifPossible(async () => {
      now = (await disk.status(place)).mtimeNs;
    });
    if (now === undefined || now !== mtimeNs) changed.push(one);
  });
  return changed;
}

/** When to look again at files that nothing can be said about, if any, and in which folders. */
export function waitingIn(
  { files }: Known,
  now: number,
): { readonly folders: readonly string[]; readonly resting: number; readonly hasClosed: boolean } {
  const folders = new Set<string>();
  let [resting, hasClosed] = [0, false];
  for (const { path: one, hash, since = now, mtimeNs, isClosed } of files) {
    if (hash !== undefined) continue;
    folders.add(folderOf(one));
    const rested = now - Math.min(since, Number(mtimeNs / 1_000_000n));
    resting = Math.max(resting, REST_MS - rested);
    if (isClosed) hasClosed = true;
  }
  return { folders: [...folders], resting, hasClosed };
}
