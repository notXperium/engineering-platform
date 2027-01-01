// The port "WorkFiles" of "core" on the disk of this computer.

import type {
  CopyControl,
  CopyRequest,
  FilePart,
  FilesResult,
  FilesWatch,
  FoundFiles,
  Move,
  NewFile,
  PreparedCopies,
  RememberedFiles,
  Selection,
  WorkFiles,
  WorkFolder,
} from '@platform/core/ports';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { prepareCopies, type Copying } from './copying.ts';
import { isMissing, readFrom, type FileDisk } from './disk.ts';
import { formatIndex, parseIndex, readIndex, writeIndex, type FilesIndex } from './files-index.ts';
import { watchFolder, type WatchFolder } from './folder-watch.ts';
import { foundFiles, indexedFiles } from './found-files.ts';
import { identifierAt, type Identify } from './identifier.ts';
import {
  checkFree,
  makeFolders,
  missingNow,
  moveAll,
  removeEmpty,
  syncFolders,
  type Step,
} from './moving.ts';
import { nodeDisk } from './node-disk.ts';
import { FILES } from './names.ts';
import { checkNewPath, checkPath, folded, folderOf, isInside } from './paths.ts';
import { Places } from './places.ts';
import { answer, naming, refuse } from './problems.ts';
import { ProjectWatch } from './project-watch.ts';
import {
  changedFolders,
  hashOf,
  named,
  readFolders,
  REST_MS,
  waitingIn,
  type Known,
} from './reading.ts';
import { Selections } from './selecting.ts';
import { realTime, type Time } from './time.ts';

export interface WorkFilesOptions {
  /** Default: the one of this computer. */
  readonly disk?: FileDisk;
  /** Default: the clock and the timers of this computer. */
  readonly time?: Time;
  /** Default: with the library. */
  readonly watchFolder?: WatchFolder;
}

const MOST_IN_A_PART = 512 * 1024;
/** So often a folder is read again because something changed in it meanwhile. */
const MOST_READINGS_AGAIN = 3;
const LONGEST_PAUSE_MS = 30_000;

export function createWorkFiles(options: WorkFilesOptions = {}): WorkFiles {
  const given = {
    disk: options.disk ?? nodeDisk,
    time: options.time ?? realTime,
    watchFolder: options.watchFolder ?? watchFolder,
  };
  return {
    open: (folder) =>
      answer(async () => {
        const { disk } = given;
        const root = await disk.realPlace(folder);
        return new FolderOnDisk({
          ...given,
          root,
          identify: await identifierAt(disk, root),
          index: await readIndex(disk, root),
        });
      }),
  };
}

interface Setup extends Required<WorkFilesOptions> {
  /** The working copy. */
  readonly root: string;
  readonly identify: Identify;
  readonly index: FilesIndex;
}

class FolderOnDisk implements WorkFolder {
  readonly #disk: FileDisk;
  readonly #time: Time;
  readonly #watchFolder: WatchFolder;
  readonly #root: string;
  readonly #identify: Identify;
  /** What was kept in the last run. */
  #index: FilesIndex;
  /** What was last read. undefined before the first time. */
  #known: Known | undefined;
  /** In which folders something has changed since the last reading began. */
  readonly #changed = new Set<string>();
  /** How often in a row there were files that cannot be read. */
  #failedReadings = 0;
  readonly #watches = new Set<ProjectWatch>();
  readonly #selections: Selections;
  readonly #copying: Copying;
  #isOpen = true;

  constructor({ disk, time, watchFolder: watch, root, identify, index }: Setup) {
    this.#disk = disk;
    this.#time = time;
    this.#watchFolder = watch;
    this.#root = root;
    this.#identify = identify;
    this.#index = index;
    this.#selections = new Selections(disk);
    const checkOpen = () => {
      if (!this.#isOpen) refuse({ code: 'not-open' });
    };
    this.#copying = { disk, root, inWork: new Set(), checkOpen };
  }

  remembered(): Promise<FilesResult<RememberedFiles>> {
    return this.#do(() => {
      const { scan, artifacts, rejected } = this.#index;
      return { scan, artifacts, rejected };
    });
  }

  remember({ scan, artifacts, rejected }: RememberedFiles): Promise<FilesResult> {
    return this.#do(async () => {
      const files = this.#known ? indexedFiles(this.#known.files) : this.#index.files;
      const text = formatIndex({ scan, artifacts, rejected, files });
      await writeIndex(this.#disk, this.#root, text);
      this.#index = parseIndex(text);
    });
  }

  read(folders: readonly string[] = [FILES]): Promise<FilesResult<FoundFiles>> {
    return this.#do(async () => {
      for (const folder of folders) if (folder !== FILES) checkPath(folder);
      let again: readonly string[] = folders;
      for (let count = 0; again.length > 0 && count <= MOST_READINGS_AGAIN; count++) {
        this.#changed.clear();
        this.#known = await this.#readOnce(again);
        // Something could have moved from a folder not read yet to one that was.
        again = [...this.#changed];
      }
      const known = this.#known ?? (await this.#readOnce([]));
      this.#known = known;
      const { hasClosed } = waitingIn(known, this.#time.now());
      this.#failedReadings = hasClosed ? this.#failedReadings + 1 : 0;
      for (const watch of this.#watches) this.#askToLookAgain(watch);
      return foundFiles(known, this.#index);
    });
  }

  #readOnce(folders: readonly string[]): Promise<Known> {
    const reading = {
      disk: this.#disk,
      places: new Places(this.#disk, this.#root),
      identify: this.#identify,
      index: this.#index,
      now: () => this.#time.now(),
      known: this.#known,
      isInWork: (place: string) => this.#copying.inWork.has(place),
      checkOpen: this.#copying.checkOpen,
    };
    return readFolders(reading, folders);
  }

  /** If the last reading has found files that nothing can be said about yet. */
  #askToLookAgain(watch: ProjectWatch): void {
    if (!this.#known) return;
    const { folders, resting, hasClosed } = waitingIn(this.#known, this.#time.now());
    // Nobody tells when another program lets go of a file, so the pauses become longer.
    const pause = Math.min(LONGEST_PAUSE_MS, REST_MS * 2 ** (this.#failedReadings - 1));
    watch.lookAgain(folders, hasClosed ? Math.min(pause, resting || pause) : resting);
  }

  async watch(listener: (folders: readonly string[]) => void): Promise<FilesWatch> {
    const watch = new ProjectWatch({
      disk: this.#disk,
      root: this.#root,
      time: this.#time,
      watchFolder: this.#watchFolder,
      listener,
      onChange: (folders) => {
        for (const folder of folders) this.#changed.add(folder);
      },
      findChanged: () => (this.#known ? changedFolders(this.#disk, this.#known) : []),
    });
    if (this.#isOpen) {
      this.#watches.add(watch);
      await watch.start();
      this.#askToLookAgain(watch);
    }
    return {
      get isRunning() {
        return watch.isRunning;
      },
      stop: async () => {
        this.#watches.delete(watch);
        await watch.stop();
      },
    };
  }

  select(sources: readonly string[]): Promise<FilesResult<Selection>> {
    return this.#do(() => this.#selections.select(sources));
  }

  hashSelected(selection: Selection, file: number): Promise<FilesResult<string>> {
    return this.#do(() => {
      const source = this.#selections.sourceOf(selection, file);
      return source.reading(() => hashOf(this.#disk, source.place, this.#copying.checkOpen));
    });
  }

  prepareCopies(
    selection: Selection,
    requests: readonly CopyRequest[],
    control: CopyControl,
  ): Promise<FilesResult<PreparedCopies>> {
    return this.#do(() => {
      const sourceOf = (file: number) => this.#selections.sourceOf(selection, file);
      return prepareCopies(this.#copying, sourceOf, requests, control);
    });
  }

  createFile(wanted: string): Promise<FilesResult<NewFile>> {
    return this.#do(async () => {
      const made = await this.#makeNew(wanted, false, async (place) => {
        const writer = await this.#disk.create(place);
        await writer.close();
      });
      return { path: made, size: 0, hash: named(createHash('sha256').digest('hex')) };
    });
  }

  createFolder(wanted: string): Promise<FilesResult> {
    return this.#do(async () => {
      await this.#makeNew(wanted, true, (place) => this.#disk.makeFolder(place));
    });
  }

  /** Gives the path that it has now. */
  async #makeNew(
    wanted: string,
    isFolder: boolean,
    make: (place: string) => Promise<void>,
  ): Promise<string> {
    checkNewPath(wanted, isFolder);
    const places = new Places(this.#disk, this.#root);
    const target = await places.targetAt(wanted);
    if ((await places.at(target)).length > 0) refuse({ code: 'target-exists', paths: [wanted] });
    const made = await makeFolders(this.#disk, target);
    try {
      await naming(wanted, () => make(target.place));
    } catch (error) {
      await removeEmpty(this.#disk, made);
      throw error;
    }
    await syncFolders(this.#disk, [...made, target.place]);
    return target.path;
  }

  move(moves: readonly Move[]): Promise<FilesResult> {
    return this.#do(async () => {
      const places = new Places(this.#disk, this.#root);
      const steps: Step[] = [];
      for (const { from, to } of moves) {
        const { place, kind } = await places.need(from);
        const isFolder = kind === 'folder';
        checkNewPath(to, isFolder);
        if (isInside(folded(folderOf(to)), folded(from))) {
          refuse({ code: 'into-itself', path: from });
        }
        const target = await places.targetAt(to);
        steps.push({ from: place, isFolder, path: from, target, wanted: to });
      }
      await checkFree(places, steps);
      const made: string[] = [];
      try {
        for (const [index, step] of steps.entries()) {
          const target = await missingNow(this.#disk, this.#root, step.wanted, step.target);
          made.push(...(await makeFolders(this.#disk, target)));
          steps[index] = { ...step, target };
        }
        await moveAll(this.#disk, steps);
      } catch (error) {
        await removeEmpty(this.#disk, made);
        throw error;
      }
      const changed = steps.flatMap(({ from, target }) => [from, target.place]);
      await syncFolders(this.#disk, [...made, ...changed]);
    });
  }

  readPart(
    wanted: string,
    { offset, length }: { readonly offset: number; readonly length: number },
  ): Promise<FilesResult<FilePart>> {
    return this.#do(async () => {
      const { place, kind } = await new Places(this.#disk, this.#root).need(wanted);
      if (kind !== 'file') refuse({ code: 'not-found', path: wanted });
      try {
        const reader = await this.#disk.openToRead(place);
        try {
          const { size, mtimeNs, number } = await reader.status();
          const start = Math.max(0, offset);
          const most = Math.min(length, MOST_IN_A_PART, size - start);
          const data = await readFrom(reader, start, Math.max(0, most));
          const stamp = [size, mtimeNs, number].join('-');
          return { data, size, stamp, isEnd: start + data.length >= size };
        } finally {
          await reader.close();
        }
      } catch (error) {
        if (isMissing(error)) refuse({ code: 'not-found', path: wanted });
        throw error;
      }
    });
  }

  pathOnDisk(wanted: string): Promise<FilesResult<string>> {
    return this.#do(async () => {
      const { place } = await new Places(this.#disk, this.#root).need(wanted);
      return path.relative(this.#root, place).split(path.sep).join('/');
    });
  }

  async close(): Promise<void> {
    this.#isOpen = false;
    const watches = [...this.#watches];
    this.#watches.clear();
    for (const watch of watches) await watch.stop();
  }

  #do<T>(work: () => T | Promise<T>): Promise<FilesResult<T>> {
    return answer(() => {
      this.#copying.checkOpen();
      return work();
    });
  }
}
