// What the service gets from outside, for tests: a clock that stands still,
// timers that a test lets run out, a trash, a file manager and a dialog that
// only take notes. The projects stand on a disk in memory or on the real one.

import { readdir, readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ProjectFiles } from '@platform/core/model';
import type { IdSource, ProjectStore } from '@platform/core/ports';
import { createProjectStore, type Disk, type ProjectFormat } from '@platform/store';
import { createFixedClock, createFixedIds, type FixedClock } from './fixed-ports.ts';
import { MemoryDisk } from './memory-disk.ts';
import { fixedProcesses, memoryFolder } from './memory-store.ts';
import type { StandInProject } from './stand-in-projects.ts';

export interface PackedTestFile {
  readonly name: string;
  readonly content: Uint8Array;
}

/** Timers that run out only when a test says so. */
export class ManualTimer {
  #now = 0;
  readonly #waiting = new Set<{ readonly at: number; readonly action: () => void }>();

  readonly elapsed = (): number => this.#now;

  readonly after = (milliseconds: number, action: () => void): (() => void) => {
    const entry = { at: this.#now + milliseconds, action };
    this.#waiting.add(entry);
    return () => {
      this.#waiting.delete(entry);
    };
  };

  /** How long until each of them runs out, the next one first. */
  get waiting(): readonly number[] {
    return [...this.#waiting].map(({ at }) => at - this.#now).sort((a, b) => a - b);
  }

  /** Lets time pass, and calls what runs out on the way. */
  pass(milliseconds: number): void {
    const end = this.#now + milliseconds;
    for (;;) {
      const [next] = [...this.#waiting].filter(({ at }) => at <= end).sort((a, b) => a.at - b.at);
      if (!next) break;
      this.#waiting.delete(next);
      this.#now = next.at;
      next.action();
    }
    this.#now = end;
  }
}

/** The part of a disk that a test needs to prepare projects and to look at them. */
type Files = Pick<Disk, 'read' | 'write' | 'list' | 'makeFolder' | 'remove'>;

/** Without the care that the store takes; it is only for what tests put there. */
const realFiles: Files = {
  read: async (file) => new Uint8Array(await readFile(file)),
  write: (file, content) => writeFile(file, content),
  list: async (folder) => {
    const entries = await readdir(folder, { withFileTypes: true }).catch(() => []);
    return entries.map((entry) => ({ name: entry.name, isFolder: entry.isDirectory() }));
  },
  makeFolder: async (folder) => (await mkdir(folder, { recursive: true })) !== undefined,
  remove: (target) => rm(target, { recursive: true }),
};

export interface TestComputerOptions {
  /** Everything stands in here. Default: a folder on the disk in memory. */
  readonly folder?: string;
  /** Default: an empty one in memory. "real" is the one of this computer. */
  readonly disk?: Disk | 'real';
  /** What the store works on, if it is to be another one, such as one that fails. */
  readonly storeDisk?: Disk;
  readonly ids?: IdSource;
}

export class TestComputer {
  readonly folder: string;
  readonly files: Files;
  readonly clock: FixedClock = createFixedClock();
  readonly timer = new ManualTimer();
  readonly ids: IdSource;
  /** The folders that were moved to the trash. */
  readonly trashed: string[] = [];
  /** What was shown in the file manager: relative to the folder "projects". */
  readonly revealed: string[] = [];
  /** The diagnostics files that were saved. */
  readonly diagnostics: (readonly PackedTestFile[])[] = [];
  /** The lines of the log. */
  readonly log: string[] = [];
  /** What the user does in the dialog for the place of the diagnostics file. */
  diagnosticsAnswer: 'save' | 'cancel' | Error = 'save';
  /** If the system refuses the trash or the file manager. */
  systemFailure: Error | undefined;
  readonly #storeDisk: Disk | undefined;

  constructor({ folder, disk = new MemoryDisk(), storeDisk, ids }: TestComputerOptions = {}) {
    this.folder = folder ?? memoryFolder;
    this.files = disk === 'real' ? realFiles : disk;
    this.#storeDisk = storeDisk ?? (disk === 'real' ? undefined : disk);
    this.ids = ids ?? createFixedIds(700_000);
  }

  /** What an application gets when it starts here: the options of the service. */
  application(process = 1) {
    return {
      appVersion: '1.2.3',
      os: { platform: 'linux', version: '6.18', arch: 'x64' },
      openStore: (format: ProjectFormat): ProjectStore =>
        createProjectStore({
          folder: this.folder,
          format,
          clock: this.clock,
          ...(this.#storeDisk && {
            disk: this.#storeDisk,
            processes: fixedProcesses(process),
            pause: () => Promise.resolve(),
          }),
        }),
      clock: this.clock,
      ids: this.ids,
      timer: this.timer,
      shell: {
        moveToTrash: async (folder: string): Promise<void> => {
          if (this.systemFailure) throw this.systemFailure;
          this.trashed.push(path.relative(this.#projects, folder));
          await this.files.remove(folder);
        },
        reveal: (folder: string, file?: string): Promise<void> => {
          if (this.systemFailure) return Promise.reject(this.systemFailure);
          this.revealed.push([path.relative(this.#projects, folder), file ?? ''].join('/'));
          return Promise.resolve();
        },
        modelFiles: async (folder: string) => {
          const root = path.join(folder, '.platform');
          const names = (await this.#namesIn(root)).filter((name) => !name.startsWith('local/'));
          return names.map((name) => ({ name, read: () => this.#read(path.join(root, name)) }));
        },
        saveDiagnostics: async (
          collect: () => Promise<readonly PackedTestFile[]>,
        ): Promise<boolean> => {
          if (this.diagnosticsAnswer === 'cancel') return false;
          const files = await collect();
          if (this.diagnosticsAnswer instanceof Error) throw this.diagnosticsAnswer;
          this.diagnostics.push(files);
          return true;
        },
      },
      log: {
        add: (line: string): void => {
          this.log.push(line);
        },
        read: (): Promise<readonly PackedTestFile[]> =>
          Promise.resolve([
            { name: 'service.log', content: new TextEncoder().encode(this.log.join('\n')) },
          ]),
      },
    };
  }

  get #projects(): string {
    return path.join(this.folder, 'projects');
  }

  async #read(file: string): Promise<Uint8Array> {
    const content = await this.files.read(file);
    if (!content) throw new Error(`${file} is not there.`);
    return content;
  }

  async #namesIn(folder: string, above = ''): Promise<string[]> {
    const entries = [...(await this.files.list(folder))];
    const names = entries.map(async ({ name, isFolder }) =>
      isFolder ? this.#namesIn(path.join(folder, name), `${above}${name}/`) : [`${above}${name}`],
    );
    return (await Promise.all(names)).flat().sort();
  }

  /** Puts a project on the disk, as if it had always been there. */
  async addProject(project: StandInProject & { readonly folder: string }): Promise<void> {
    const { files, folder, lastOpened, backups = [] } = project;
    await this.#writeAll(path.join(this.#projects, folder, '.platform'), {
      ...files,
      ...(lastOpened !== undefined && { 'local/state.json': JSON.stringify({ lastOpened }) }),
    });
    for (const { id, files: copy } of backups) {
      const projectId = idIn(copy) ?? idIn(files) ?? folder;
      await this.#writeAll(path.join(this.folder, 'backups', projectId, id), copy);
    }
  }

  async #writeAll(root: string, files: ProjectFiles): Promise<void> {
    for (const [name, text] of Object.entries(files)) {
      await this.write(path.join(root, name), text);
    }
  }

  /** Writes a file, and the folders it needs, behind the back of the store. */
  async write(file: string, text: string): Promise<void> {
    const folders: string[] = [];
    // The top one is always there, and Windows does not let anybody make it.
    for (
      let folder = path.dirname(file);
      folder !== path.dirname(folder);
      folder = path.dirname(folder)
    ) {
      folders.unshift(folder);
    }
    for (const folder of folders) await this.files.makeFolder(folder);
    await this.files.write(file, new TextEncoder().encode(text));
  }

  /** The folder ".platform" of a project. */
  modelFolder(folder: string): string {
    return path.join(this.#projects, folder, '.platform');
  }

  /** Changes a file of a project the way another program does it. */
  async edit(folder: string, name: string, change: (text: string) => string): Promise<void> {
    const file = path.join(this.modelFolder(folder), ...name.split('/'));
    await this.write(file, change(new TextDecoder().decode(await this.files.read(file))));
  }

  /** The names of the folders of all projects. */
  async projectFolders(): Promise<string[]> {
    return (await this.files.list(this.#projects)).map(({ name }) => name).sort();
  }

  /** What stands on the disk, without what belongs to this computer only. */
  async projectFiles(folder: string): Promise<ProjectFiles> {
    const root = this.modelFolder(folder);
    const names = (await this.#namesIn(root)).filter((name) => !name.startsWith('local/'));
    const read = async (name: string) =>
      [
        name,
        new TextDecoder('utf-8', { ignoreBOM: true }).decode(
          await this.#read(path.join(root, name)),
        ),
      ] as const;
    return Object.fromEntries(await Promise.all(names.map(read)));
  }
}

function idIn(files: ProjectFiles): string | undefined {
  try {
    const { id } = JSON.parse(files['project.json'] ?? '') as { readonly id?: unknown };
    return typeof id === 'string' ? id : undefined;
  } catch {
    return undefined;
  }
}
