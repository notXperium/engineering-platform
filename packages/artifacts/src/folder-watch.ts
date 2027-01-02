// The only file that uses the library which watches folders. It says that something
// has changed and where; what has changed, the next reading finds out.

import path from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import {
  ifPossible,
  readFrom,
  systemCode,
  unlessMissing,
  type FileDisk,
  type Status,
  type Writer,
} from './disk.ts';
import { WATCH_MARK } from './names.ts';
import { nodeDisk } from './node-disk.ts';

export interface FolderChange {
  /** The path of the computer, as the disk writes it. */
  readonly place: string;
  /** false if something is there now that was made, renamed or written. */
  readonly isGone: boolean;
}

/**
 * Watches a folder with everything in it, but for the folders directly in it that are
 * to be ignored. Fails if that is not possible there. Once it has succeeded no change is
 * missed. After a call with undefined changes may have been missed, and perhaps nothing
 * is told any more. Gives the function that ends it.
 */
export type WatchFolder = (
  folder: string,
  ignored: readonly string[],
  listener: (changes: readonly FolderChange[] | undefined) => void,
) => Promise<() => Promise<void>>;

/** Without this the library looks for another program, "watchman", and starts it. */
const backends = { darwin: 'fs-events', linux: 'inotify', win32: 'windows' } as const;
type Supported = keyof typeof backends;
const isSupported = (system: string): system is Supported => Object.hasOwn(backends, system);

/** As the library does it. On Windows it says that it watches before it does. */
export const watchWithLibrary: WatchFolder = async (folder, ignored, listener) => {
  const { platform } = process;
  if (!isSupported(platform)) throw new Error(`Nothing watches folders on ${platform}`);
  // Loaded only here: where its binary is missing the application works without it.
  const { subscribe } = await import('@parcel/watcher');
  const subscription = await subscribe(
    folder,
    (error, events) => {
      listener(
        error
          ? undefined
          : events.map(({ path: place, type }) => ({ place, isGone: type === 'delete' })),
      );
    },
    { backend: backends[platform], ignore: [...ignored] },
  );
  return () => subscription.unsubscribe();
};

export interface MarkOptions {
  readonly disk?: FileDisk;
  /** How long to wait for a mark before the next one. */
  readonly pauseMs?: number;
  /** After so long nothing is told there, as on some network drives. */
  readonly longestMs?: number;
}

/**
 * Makes sure that a watch has begun: changes a file of its own until that is told. From
 * then on everything else is told as well.
 */
export const onceItTells =
  (
    watch: WatchFolder,
    { disk = nodeDisk, pauseMs = 50, longestMs = 10_000 }: MarkOptions = {},
  ): WatchFolder =>
  async (folder, ignored, listener) => {
    const mark = path.join(folder, WATCH_MARK);
    let isTelling = false;
    let onTelling = (): void => undefined;
    const stop = await watch(folder, ignored, (changes) => {
      const others = changes?.filter(({ place }) => place !== mark);
      if (changes && others?.length !== changes.length) {
        isTelling = true;
        onTelling();
      }
      listener(others);
    });
    try {
      const end = performance.now() + longestMs;
      while (!isTelling) {
        if (performance.now() > end) throw new Error('This folder tells no changes');
        const told = new Promise<void>((resolve) => {
          onTelling = resolve;
        });
        await changeMark(disk, mark);
        await Promise.race([told, pause(pauseMs)]);
      }
    } catch (error) {
      await stop();
      throw error;
    } finally {
      await ifPossible(() => removeMark(disk, mark));
    }
    return stop;
  };

/** All that is ever in the mark. */
const CONTENT = Buffer.from('x');

/**
 * Makes the mark, or writes into the one that is there. Anybody can have put something
 * with this name into the folder, such as a link to a file elsewhere. So nothing is
 * written before it is sure that it is the mark. Another watch can begin at the same
 * time and make or remove it in between; then the next try does it.
 */
async function changeMark(disk: FileDisk, mark: string): Promise<void> {
  const there = await unlessMissing(disk.status(mark));
  if (there && !isEmptyFile(there)) {
    await unlessMissing(withMark(disk, mark, there, (file) => file.write(CONTENT)));
    return;
  }
  if (there) await unlessMissing(disk.removeFile(mark));
  try {
    const writer = await disk.create(mark);
    try {
      await writer.write(CONTENT);
    } finally {
      await writer.close();
    }
  } catch (error) {
    if (systemCode(error) !== 'EEXIST') throw error;
  }
}

/** So it is if an application has ended between making and writing it. */
const isEmptyFile = ({ kind, size }: Status): boolean => kind === 'file' && size === 0;

async function removeMark(disk: FileDisk, mark: string): Promise<void> {
  try {
    await withMark(disk, mark, await disk.status(mark), () => Promise.resolve());
  } catch (error) {
    if (error instanceof NotTheMark) return;
    throw error;
  }
  await disk.removeFile(mark);
}

/** Fails if it is not the mark. Everything is asked of the one file that is open. */
async function withMark(
  disk: FileDisk,
  mark: string,
  there: Status,
  action: (file: Writer) => Promise<void>,
): Promise<void> {
  if (there.kind !== 'file') throw new NotTheMark();
  const file = await disk.openToChange(mark);
  try {
    const { number, size } = await file.status();
    const isMark =
      number === there.number &&
      size === CONTENT.length &&
      CONTENT.equals(await readFrom(file, 0, size));
    if (!isMark) throw new NotTheMark();
    await action(file);
  } finally {
    await file.close();
  }
}

class NotTheMark extends Error {
  constructor() {
    super('Something of somebody else has the name of the mark');
  }
}

export const watchFolder: WatchFolder = onceItTells(watchWithLibrary);
