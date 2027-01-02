// A computer with files of the user on it: what the service gets from outside for
// them. The trash, the programs, the dialogs and the clipboard only take notes, and
// the trash keeps what it was given. The files are on the disk that is only
// thought of, or on the one of this computer.

import path from 'node:path';
import type { FilesPlace, Hands } from './files-contract.ts';
import { ImaginaryDisk, type ImaginaryDiskOptions } from './imaginary-disk.ts';
import { createMemoryFiles } from './memory-files.ts';
import { handsInMemory, letPass } from './memory-hands.ts';
import { TestComputer } from './test-computer.ts';
import type { StandInProject } from './stand-in-projects.ts';

export interface FilesOnComputer extends Pick<FilesPlace, 'files' | 'outside' | 'settle'> {
  /** What somebody does in a folder of the computer. */
  handsIn(folder: string): Hands;
}

export interface FilesComputerOptions {
  /** Default: on a disk in memory, as on Linux. */
  readonly place?: FilesOnComputer;
  readonly computer?: TestComputer;
}

/** The desk of the user, from which he takes files. */
const DESK = '/computer/Ann/Desktop';

export function filesInMemory(
  options: ImaginaryDiskOptions = {},
  disk = new ImaginaryDisk(options),
): FilesOnComputer & { readonly disk: ImaginaryDisk } {
  return {
    disk,
    files: createMemoryFiles(disk),
    outside: handsInMemory(disk, DESK),
    handsIn: (folder) => handsInMemory(disk, folder),
    settle: () => letPass(disk),
  };
}

type Choice = 'files' | 'folder' | 'projects-folder';

export class FilesComputer {
  readonly computer: TestComputer;
  readonly place: FilesOnComputer;
  /** What went to the trash, with its content, in order. */
  readonly trash: { readonly path: string; readonly content: string }[] = [];
  readonly opened: string[] = [];
  readonly shown: string[] = [];
  readonly copied: string[] = [];
  /** What the user was asked to choose. */
  readonly asked: Choice[] = [];
  /** If set, the system refuses this from now on. Called with the path. */
  refuses: ((what: 'trash' | 'open' | 'copy' | 'choose', path: string) => boolean) | undefined;
  #chosen: readonly string[] | undefined;
  #choices = 0;
  readonly #dropped = new Map<string, readonly string[]>();

  constructor({
    place = filesInMemory(),
    computer = new TestComputer(),
  }: FilesComputerOptions = {}) {
    this.place = place;
    this.computer = computer;
  }

  /** The options of the service, with everything for files. */
  application(process = 1) {
    const application = this.computer.application(process);
    return {
      ...application,
      workFiles: this.place.files,
      shell: {
        ...application.shell,
        reveal: async (folder: string, inside?: string): Promise<void> => {
          await application.shell.reveal(folder, inside);
          if (inside?.startsWith('files')) this.shown.push(inside);
        },
        files: {
          trash: async (folder: string, inside: string): Promise<void> => {
            this.#check('trash', inside);
            const hands = this.place.handsIn(folder);
            const all = (await hands.list()).filter(
              (one) => one === inside || one.startsWith(`${inside}/`),
            );
            for (const one of all) {
              this.trash.push({ path: one, content: (await hands.read(one)) ?? '' });
            }
            await hands.remove(inside);
          },
          open: (_: string, inside: string): Promise<'program' | 'shown'> => {
            return this.#note('open', inside, () => {
              const isProgram = /\.(exe|sh|app)$/i.test(inside);
              (isProgram ? this.shown : this.opened).push(inside);
              return isProgram ? 'shown' : 'program';
            });
          },
          openAddress: (address: string): Promise<void> =>
            this.#note('open', address, () => {
              this.opened.push(address);
            }),
          copyPath: (_: string, inside: string): Promise<void> =>
            this.#note('copy', inside, () => {
              this.copied.push(inside);
            }),
          choose: (what: Choice): Promise<readonly string[] | undefined> =>
            this.#note('choose', what, () => {
              this.asked.push(what);
              const chosen = this.#chosen;
              this.#chosen = undefined;
              return chosen;
            }),
          takeDropped: (token: string): Promise<readonly string[] | undefined> =>
            this.#note('choose', token, () => {
              const places = this.#dropped.get(token);
              this.#dropped.delete(token);
              return places;
            }),
        },
      },
    };
  }

  #check(what: 'trash' | 'open' | 'copy' | 'choose', inside: string): void {
    if (this.refuses?.(what, inside)) throw new Error(`The system refuses ${inside} of Ann`);
  }

  #note<T>(
    what: 'trash' | 'open' | 'copy' | 'choose',
    inside: string,
    action: () => T,
  ): Promise<T> {
    return Promise.resolve().then(() => {
      this.#check(what, inside);
      return action();
    });
  }

  /** A number for the next folder from which the user takes something. */
  nextChoice(): number {
    return ++this.#choices;
  }

  /** The user chooses this in the next dialog: paths of the computer. Without it he cancels. */
  choose(places: readonly string[]): void {
    this.#chosen = places;
  }

  /** Gives the token that the bridge would give to the window. */
  drop(places: readonly string[]): string {
    const token = `dropped-${String(this.#dropped.size + this.asked.length + 1)}`;
    this.#dropped.set(token, places);
    return token;
  }

  /** Puts a project there, with its files. Gives the hands of whoever works in its folder. */
  async addProject({
    workFiles = {},
    ...project
  }: StandInProject & { readonly folder: string }): Promise<Hands> {
    await this.computer.addProject(project);
    const hands = this.handsInProject(project.folder);
    for (const [name, content] of Object.entries(workFiles)) await hands.write(name, content);
    return hands;
  }

  handsInProject(folder: string): Hands {
    return this.place.handsIn(path.dirname(this.computer.modelFolder(folder)));
  }
}
