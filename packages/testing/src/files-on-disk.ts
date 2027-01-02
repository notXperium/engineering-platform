// The place for the tests of files-contract.ts on the disk of this computer. What
// programs and people do is done with the system itself. The clock of the
// application is moved on by the test, so no test waits for time to pass; only what
// the system tells about changes has to be waited for.

import * as fs from 'node:fs/promises';
import path from 'node:path';
import type { WorkFiles } from '@platform/core/ports';
import type { FilesOnComputer } from './files-computer.ts';
import type { FilesPlace, Hands } from './files-contract.ts';

/** The same shapes as in "artifacts", which this package may not import. */
interface FolderChange {
  readonly place: string;
  readonly isGone: boolean;
}
type WatchFolder = (
  folder: string,
  ignored: readonly string[],
  listener: (changes: readonly FolderChange[] | undefined) => void,
) => Promise<() => Promise<void>>;

const MARKER = '.settled-';
/** Much longer than any system takes to tell a change. It is there for a test that hangs. */
const LONGEST_WAIT_MS = 45_000;

const pause = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

export function handsOn(folder: string): Hands {
  const locate = (inside: string): string => path.join(folder, ...inside.split('/'));
  const makeAbove = (inside: string) => fs.mkdir(path.dirname(locate(inside)), { recursive: true });
  return {
    write: async (inside, content) => {
      await makeAbove(inside);
      await fs.writeFile(locate(inside), content);
    },
    saveSafely: async (inside, content) => {
      await fs.writeFile(`${locate(inside)}.tmp`, content);
      await fs.rename(`${locate(inside)}.tmp`, locate(inside));
    },
    rename: async (from, to) => {
      await makeAbove(to);
      await fs.rename(locate(from), locate(to));
    },
    setModified: async (inside, time) => {
      await fs.utimes(locate(inside), new Date(time), new Date(time));
    },
    remove: (inside) => fs.rm(locate(inside), { recursive: true, maxRetries: 5 }),
    makeFolder: async (inside) => {
      await fs.mkdir(locate(inside), { recursive: true });
    },
    makeLink: async (inside) => {
      await makeAbove(inside);
      try {
        await fs.symlink(import.meta.filename, locate(inside), 'file');
        return true;
      } catch (error) {
        // On Windows most people are not allowed to.
        if (process.platform === 'win32' && codeOf(error) === 'EPERM') return false;
        throw error;
      }
    },
    read: async (inside) => {
      try {
        return await fs.readFile(locate(inside), 'utf8');
      } catch (error) {
        if (codeOf(error) === 'ENOENT') return undefined;
        throw error;
      }
    },
    list: async () => {
      const entries = await fs.readdir(folder, { recursive: true, withFileTypes: true });
      return entries
        .filter((entry) => !entry.isDirectory())
        .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)))
        .map((inside) => inside.split(path.sep).join('/'))
        .filter((inside) => !inside.startsWith('.platform/') && !inside.startsWith(MARKER))
        .sort();
    },
    locate,
  };
}

const codeOf = (error: unknown): unknown => (error as { readonly code?: unknown }).code;

/** A clock that goes ahead of the one of the computer, or stands still. */
export class AdvancingTime {
  #ahead = 0;
  #stoppedAt: number | undefined;
  #elapsed = 0;
  readonly #waiting = new Set<{ readonly at: number; readonly action: () => unknown }>();

  readonly now = (): number => this.#stoppedAt ?? Date.now() + this.#ahead;

  readonly after = (milliseconds: number, action: () => unknown): (() => void) => {
    const entry = { at: this.#elapsed + milliseconds, action };
    this.#waiting.add(entry);
    return () => {
      this.#waiting.delete(entry);
    };
  };

  /** It shows what the computer does, and stays there. */
  stop(): void {
    this.#stoppedAt = Date.now();
  }

  /** Waits for the work of everything that runs out on the way. */
  async pass(milliseconds: number): Promise<void> {
    this.#stoppedAt = undefined;
    this.#ahead = Math.max(this.#ahead, milliseconds);
    const end = this.#elapsed + milliseconds;
    for (;;) {
      const [next] = [...this.#waiting].filter(({ at }) => at <= end).sort((a, b) => a.at - b.at);
      if (!next) break;
      this.#waiting.delete(next);
      this.#elapsed = Math.max(this.#elapsed, next.at);
      await next.action();
    }
    this.#elapsed = end;
  }
}

/** Knows when everything that has happened in the folders that are watched has been told. */
export class ListeningWatch {
  readonly #watched = new Map<object, string>();
  readonly #heard = new Set<string>();
  #count = 0;
  readonly watchFolder: WatchFolder;

  constructor(watchFolder: WatchFolder) {
    this.watchFolder = async (folder, ignored, listener) => {
      const stop = await watchFolder(folder, ignored, (changes) => {
        for (const { place } of changes ?? []) this.#heard.add(path.basename(place));
        listener(changes);
      });
      const key = {};
      this.#watched.set(key, folder);
      return async () => {
        this.#watched.delete(key);
        await stop();
      };
    };
  }

  /** A system tells changes in their order. So once this one is told, all before it are. */
  async catchUp(): Promise<void> {
    for (const folder of new Set(this.#watched.values())) await this.#mark(folder);
  }

  async #mark(folder: string): Promise<void> {
    const end = Date.now() + LONGEST_WAIT_MS;
    while (Date.now() < end) {
      const name = `${MARKER}${String(++this.#count)}`;
      await fs.writeFile(path.join(folder, name), '');
      // The watch can begin anew just now, and then nobody hears this one.
      for (let wait = 0; wait < 200 && !this.#heard.has(name); wait++) await pause(10);
      await fs.rm(path.join(folder, name), { maxRetries: 5 });
      if (this.#heard.has(name)) return;
    }
    throw new Error('The watch tells nothing any more.');
  }
}

/** The times of files move on in steps. Comes back when a file written now has a later one. */
async function nextStep(folder: string): Promise<void> {
  const file = path.join(folder, 'clock');
  const write = async () => {
    await fs.writeFile(file, 'x');
    return (await fs.stat(file, { bigint: true })).mtimeNs;
  };
  const first = await write();
  while ((await write()) === first) await pause(1);
}

/**
 * For whoever does not see what the system tells, such as a test of the service:
 * then nobody knows whether everything was told, and the test waits until it finds
 * what it expects. Each time some of it comes in, and the clock goes on.
 */
export async function createFilesForService(
  newFolder: () => Promise<string>,
  createFiles: (given: { time: AdvancingTime }) => WorkFiles,
): Promise<FilesOnComputer> {
  const time = new AdvancingTime();
  return {
    files: createFiles({ time }),
    outside: handsOn(await newFolder()),
    handsIn: handsOn,
    settle: async () => {
      await pause(30);
      await time.pass(2000);
    },
  };
}

export interface FilesOnDisk extends FilesPlace {
  readonly time: AdvancingTime;
}

export async function createFilesOnDisk(
  newFolder: () => Promise<string>,
  watchFolder: WatchFolder,
  createFiles: (given: { time: AdvancingTime; watchFolder: WatchFolder }) => WorkFiles,
): Promise<FilesOnDisk> {
  const [project, desk, aside] = [await newFolder(), await newFolder(), await newFolder()];
  const time = new AdvancingTime();
  const watch = new ListeningWatch(watchFolder);
  return {
    files: createFiles({ time, watchFolder: watch.watchFolder }),
    inside: handsOn(project),
    outside: handsOn(desk),
    time,
    settle: async () => {
      await watch.catchUp();
      await nextStep(aside);
      await time.pass(2000);
    },
    pass: async () => {
      await pause(30);
      await time.pass(2000);
    },
    stopTime: () => {
      time.stop();
      return Promise.resolve();
    },
  };
}
