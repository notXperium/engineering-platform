// What the service needs from outside (04-code-aufbau.md, section 3): it has no
// files, no clock, no chance and no windows of its own. apps/desktop gives all
// of it at the start; tests put something fixed in its place.

import type { Clock, IdSource, ProjectStore, WorkFiles } from '@platform/core/ports';
import type { OsInfo } from '@platform/protocol';
import type { ProjectFormat } from '@platform/store';

export interface HostOptions {
  readonly appVersion: string;
  readonly os: OsInfo;
  /** The projects of this computer. The service knows the format, because it knows the modules. */
  readonly openStore: (format: ProjectFormat) => ProjectStore;
  readonly clock: Clock;
  readonly ids: IdSource;
  readonly timer: Timer;
  readonly shell: Shell;
  readonly log: LogFile;
  /**
   * The files of the user. Without them, or without `shell.files`, no service for
   * files runs, and its calls are refused.
   */
  readonly workFiles?: WorkFiles;
}

export interface Timer {
  /** Milliseconds since some moment. Only the difference between two calls means something. */
  elapsed(): number;
  /** Runs the action once after this time, unless the function that this gives is called first. */
  after(milliseconds: number, action: () => void): () => void;
}

/**
 * What only the system of this computer can do. The folders are those that the
 * store has named; they stand in no message and in no log. A function that
 * fails rejects.
 */
export interface Shell {
  /** Moves a folder to the trash of the system, as a whole or not at all. */
  moveToTrash(folder: string): Promise<void>;
  /** Shows a folder in the file manager, or a file by its name in it: ".platform/schema.json". */
  reveal(folder: string, file?: string): Promise<void>;
  /** The files in the folder ".platform" of a project, without "local". */
  modelFiles(folder: string): Promise<readonly ModelFile[]>;
  /**
   * Asks the user where the diagnostics file goes, packs what `collect` gives
   * and writes it there. false if the user has cancelled: then nothing is
   * collected or written.
   */
  saveDiagnostics(collect: () => Promise<readonly PackedFile[]>): Promise<boolean>;
  /** What the files of the user need besides. */
  readonly files?: FilesShell;
}

/**
 * For the files of the user. `folder` is the working copy of a project, `path`
 * something in it: "files/mechanical/case.step", written as the disk writes it.
 * Whoever carries it out checks for himself that it lies where projects do.
 */
export interface FilesShell {
  /** A file or a folder into the trash of the system, never removed for good. */
  trash(folder: string, path: string): Promise<void>;
  /** In the program that the system has for it. One that is a program itself is only shown. */
  open(folder: string, path: string): Promise<'program' | 'shown'>;
  /** In the browser of the user, and only "https://" and "http://". */
  openAddress(address: string): Promise<void>;
  /** The full path on this computer, as text into the clipboard. */
  copyPath(folder: string, path: string): Promise<void>;
  /** Asks the user. Paths of this computer, or undefined if he cancels. */
  choose(what: 'files' | 'folder' | 'projects-folder'): Promise<readonly string[] | undefined>;
  /** What was dropped into the window, once for each token. undefined if it is not known. */
  takeDropped(token: string): Promise<readonly string[] | undefined>;
}

export interface ModelFile {
  /** Relative to ".platform", with "/" on every system: "data/elements.jsonl". */
  readonly name: string;
  read(): Promise<Uint8Array>;
}

export interface PackedFile {
  readonly name: string;
  readonly content: Uint8Array;
}

/** The log of the service. It keeps its size within its limits by itself. */
export interface LogFile {
  /** Adds one line. Never throws; a log that cannot be written stops nobody. */
  add(line: string): void;
  /** Everything that is still there, by the names of the files, the oldest first. */
  read(): Promise<readonly PackedFile[]>;
}
