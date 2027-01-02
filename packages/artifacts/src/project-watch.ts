// Makes one hint out of many changes: 150 ms after the last one, and while they go
// on at least every second (06-speicher.md, section 8).

import path from 'node:path';
import { compareText } from '@platform/core/model';
import type { FilesWatch } from '@platform/core/ports';
import { ifPossible, unlessMissing, type FileDisk } from './disk.ts';
import type { FolderChange, WatchFolder } from './folder-watch.ts';
import { leadsThroughLeftOut } from './left-out.ts';
import { FILES, MODEL_FOLDER } from './names.ts';
import { folderOf, isInside, normal } from './paths.ts';
import type { Time } from './time.ts';

export const QUIET_MS = 150;
export const LONGEST_WAIT_MS = 1000;
/** What the application and Git write there is no matter of the files. */
const IGNORED = [MODEL_FOLDER, '.git'];

export interface ProjectWatchOptions {
  readonly disk: FileDisk;
  readonly root: string;
  readonly time: Time;
  readonly watchFolder: WatchFolder;
  /** Called once it is quiet. */
  readonly listener: (folders: readonly string[]) => void;
  /** Called at once. */
  readonly onChange: (folders: readonly string[]) => void;
  /** Folders that have changed since they were read, whether the system has told it or not. */
  readonly findChanged: () => Promise<readonly string[]> | readonly string[];
  /** Default: this system. */
  readonly system?: typeof process.platform;
}

export class ProjectWatch implements FilesWatch {
  readonly #options: ProjectWatchOptions;
  #stopWatching: (() => Promise<void>) | undefined;
  #hasEnded = false;
  /** Folders to tell about, and since when the first of them waits. */
  readonly #folders = new Set<string>();
  #since: number | undefined;
  #callOff = (): void => undefined;
  #callOffLook = (): void => undefined;
  /** Places of what is new. On Linux a folder among them needs to be watched as well. */
  readonly #made = new Set<string>();
  #hasLostTrack = false;
  /** Only one thing at a time is done with the library. */
  #work: Promise<void> = Promise.resolve();

  constructor(options: ProjectWatchOptions) {
    this.#options = options;
  }

  get isRunning(): boolean {
    return this.#stopWatching !== undefined && !this.#hasEnded;
  }

  /** Afterwards it is running, or this is not possible here. */
  start(): Promise<void> {
    return this.#then(() => this.#begin());
  }

  async stop(): Promise<void> {
    this.#hasEnded = true;
    this.#callOff();
    this.#callOffLook();
    await this.#then(() => this.#end());
  }

  /** Files are being written there, so it is worth to look again after a while. */
  lookAgain(folders: readonly string[], milliseconds: number): void {
    this.#callOffLook();
    if (folders.length === 0 || !this.isRunning) return;
    this.#callOffLook = this.#options.time.after(milliseconds, () => {
      this.#gather(folders);
    });
  }

  /** Never fails. After a mistake in here nobody knows what was missed. */
  #then(action: () => Promise<void>): Promise<void> {
    this.#work = this.#work.then(action).catch(() => {
      this.#hasLostTrack = true;
    });
    return this.#work;
  }

  async #begin(): Promise<void> {
    const { root, watchFolder } = this.#options;
    try {
      this.#stopWatching = await watchFolder(root, IGNORED, (changes) => {
        if (!this.#hasEnded) this.#hear(changes);
      });
    } catch {
      // Whatever the reason is, the application works without it.
      this.#stopWatching = undefined;
    }
  }

  async #end(): Promise<void> {
    const stop = this.#stopWatching;
    this.#stopWatching = undefined;
    try {
      await stop?.();
    } catch {
      // The library complains about folders that are gone. It tells nothing more all the same.
    }
  }

  #hear(changes: readonly FolderChange[] | undefined): void {
    const { root, onChange } = this.#options;
    if (!changes) this.#hasLostTrack = true;
    const folders = new Set<string>(changes ? [] : [FILES]);
    for (const { place, isGone } of changes ?? []) {
      const inside = normal(path.relative(root, place).split(path.sep).join('/'));
      // The working copy itself: if it is gone or was renamed, nothing is told any more.
      if (inside === '') this.#hasLostTrack = true;
      if (inside === '' || inside === FILES) folders.add(FILES);
      else if (isInside(inside, FILES) && !leadsThroughLeftOut(inside, false)) {
        folders.add(folderOf(inside));
      }
      if (!isGone) this.#made.add(place);
    }
    onChange([...folders]);
    // Also if nothing of it is a matter of the files: the library can have left out something.
    this.#gather(folders);
  }

  #gather(folders: Iterable<string>): void {
    const { time } = this.#options;
    for (const folder of folders) this.#folders.add(folder);
    this.#since ??= time.now();
    this.#callOff();
    const wait = Math.min(QUIET_MS, this.#since + LONGEST_WAIT_MS - time.now());
    this.#callOff = time.after(Math.max(0, wait), () => {
      this.#since = undefined;
      return this.#then(() => this.#tell());
    });
  }

  async #tell(): Promise<void> {
    const { disk, system = process.platform } = this.#options;
    const made = [...this.#made];
    this.#made.clear();
    let hasLostTrack = this.#hasLostTrack;
    this.#hasLostTrack = false;
    // On Linux every folder is watched on its own, and the library leaves out those in a new
    // one and calls those in a renamed one by their old names.
    for (const place of system === 'linux' ? made : []) {
      if (hasLostTrack) break;
      await ifPossible(async () => {
        hasLostTrack = (await unlessMissing(disk.status(place)))?.kind === 'folder';
      });
    }
    if (hasLostTrack && !this.#hasEnded) {
      await this.#end();
      await this.#begin();
      // Only now nothing is missed any more.
      this.#folders.add(FILES);
    }
    if (this.#hasEnded) return;
    for (const folder of await this.#options.findChanged()) this.#folders.add(folder);
    const told = this.#folders.has(FILES) ? [FILES] : [...this.#folders].sort(compareText);
    this.#folders.clear();
    if (told.length > 0 && !this.#hasEnded) this.#tellListener(told);
  }

  /** A mistake of the listener ends nothing here. It is told the same again with the next hint. */
  #tellListener(folders: readonly string[]): void {
    const keep = () => {
      for (const folder of folders) this.#folders.add(folder);
    };
    try {
      // It may give a promise, although nobody waits for it.
      const given: unknown = this.#options.listener(folders);
      if (given instanceof Promise) given.catch(keep);
    } catch {
      keep();
    }
  }
}
