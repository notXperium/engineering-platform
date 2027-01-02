// How the service reaches the files of the user below "files" of a project
// (06-speicher.md, section 8). What they mean for the model is not known here:
// this is only about what lies on the disk.
//
// Two kinds of paths. A path of the project ("files/mechanical/case.step") has
// "/" between its parts and the normal form NFC, on every system. A path of the
// computer goes in, as the place of a project or as what the user has chosen,
// and never comes out: no result, no problem and no hint names one.

import type { Id } from '../model/index.ts';

/**
 * Why something did not happen. Everything is as it was before then. No text of
 * the system is passed on, because it could name a folder of the user.
 */
export type FilesProblem =
  /** Something lies there already, also if its name has other capital letters. */
  | { readonly code: 'target-exists'; readonly paths: readonly string[] }
  /** There is no such file or folder in the project. */
  | { readonly code: 'not-found'; readonly path: string }
  /** Two files have this path, so nobody can tell which one is meant. */
  | { readonly code: 'twin'; readonly path: string }
  /** A folder cannot be moved into itself. */
  | { readonly code: 'into-itself'; readonly path: string }
  /** The disk takes no such name, or the path leads out of "files". */
  | { readonly code: 'name-not-possible'; readonly path: string }
  /** What the user has chosen is gone, or cannot be read. */
  | { readonly code: 'source-missing' | 'source-not-readable'; readonly name: string }
  | { readonly code: 'disk-full' }
  | { readonly code: 'not-permitted' }
  /** Another program holds the file, as on Windows. */
  | { readonly code: 'in-use' }
  | { readonly code: 'cancelled' }
  /** The folder was closed. */
  | { readonly code: 'not-open' }
  /** Anything else. `system` is the code of the system, such as "EIO", or the kind of the error. */
  | { readonly code: 'disk-failed'; readonly system: string };

export type FilesResult<T = void> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly problem: FilesProblem };

/**
 * What the comparison with the model remembers from one run to the next
 * (01-datenschema.md, section 10). Here it is only kept; nobody looks into it
 * but for the number of the run.
 */
export interface RememberedFiles {
  /** How many runs there have been. */
  readonly scan: number;
  readonly artifacts: Readonly<
    Record<
      Id,
      {
        readonly seen: number;
        readonly fileId?: string | undefined;
        readonly lost?: true | undefined;
      }
    >
  >;
  readonly rejected: Readonly<
    Record<
      Id,
      readonly {
        readonly path?: string | undefined;
        readonly fileId?: string | undefined;
        readonly hash?: string | undefined;
      }[]
    >
  >;
}

export interface FoundFile {
  readonly path: string;
  readonly size: number;
  /**
   * "sha256:" and 64 hexadecimal digits. Missing while the file is being
   * written, and if it cannot be read just now: then nothing can be said about it.
   */
  readonly hash?: string;
  /** In UTC, to the second: "2026-12-27T10:15:00Z". */
  readonly modified: string;
  /**
   * What the file system calls it, whatever its name. A file that is made anew
   * never has the one of an earlier file: where the system gives a number again,
   * as Linux does at once, the moment at which the file was made belongs to it.
   * Missing where that cannot be promised.
   */
  readonly fileId?: string;
  /**
   * The run in which a file was first seen at this path. It stays as long as
   * there is one in every run, also if it is another one by now.
   */
  readonly first: number;
  /**
   * Where this very file lay in the last run that was kept, if that was another
   * path, and it was finished then: the one with the same identifier. Where there
   * are no identifiers, the one with the same content, if it has any and is gone
   * from there, and was not what lay here.
   */
  readonly from?: string;
  /** Another file has the same path, but for capital letters or the normal form. */
  readonly twin?: true;
}

export interface FoundFiles {
  /** In the order of their paths. */
  readonly files: readonly FoundFile[];
  /** All folders below "files", also empty ones, in the order of their paths. */
  readonly folders: readonly string[];
}

export interface FilesWatch {
  /**
   * false if changes outside are not noticed, as on some network drives. It can
   * become false later; the listener is called then.
   */
  readonly isRunning: boolean;
  stop(): Promise<void>;
}

/** A file of a selection. */
export interface SelectedFile {
  /** What the selection calls it. */
  readonly number: number;
  /**
   * Its name, for a file in a chosen folder with the folders above it, from the
   * chosen one on: "Bracket/parts/arm.step". Two files can have the same.
   */
  readonly name: string;
  readonly size: number;
}

/** What the user has chosen or dropped, to be copied. Only the folder that gave it can use it. */
export interface Selection {
  readonly files: readonly SelectedFile[];
  /** How many were left out: on the list of exceptions, symbolic links, no ordinary files. */
  readonly skipped: number;
  /** The names of those that cannot be read, in the same form. */
  readonly notReadable: readonly string[];
  /** The name of the folder, if exactly one was chosen and nothing else. */
  readonly folder?: string;
}

export interface CopyRequest {
  /** The number in the selection. */
  readonly file: number;
  /** Folders on the way that are not there are made. */
  readonly to: string;
  /**
   * What happens if something lies there. Default: "refuse", and nothing is
   * copied at all. "number": the copy gets a free name, such as "case-2.step".
   * "replace": the copy waits until the caller has taken away what lies there.
   */
  readonly ifTaken?: 'refuse' | 'number' | 'replace';
}

export interface CopyProgress {
  /** Files that are complete. */
  readonly files: number;
  readonly bytes: number;
}

/** Whoever has files copied is told how far it is and can stop it. */
export interface CopyControl {
  /** Called at least after every file. */
  onProgress(progress: CopyProgress): void;
  /** Asked before every file and again and again within a large one. */
  isCancelled(): boolean;
}

/** A file that the project did not have before. */
export interface NewFile {
  readonly path: string;
  readonly size: number;
  readonly hash: string;
}

/**
 * Copies that are complete and safe on the disk, but under names of their own
 * that no reading shows. So whatever goes wrong before has changed nothing.
 */
export interface PreparedCopies {
  /** In the order of the requests, with the paths that they will have. */
  readonly files: readonly NewFile[];
  /** What has to be in the trash before "place" (`ifTaken: 'replace'`). */
  readonly inTheWay: readonly string[];
  /** Gives all of them their names, or none. After a failure it can be tried again. */
  place(): Promise<FilesResult>;
  /** Removes the copies and the folders that were made for them, unless they are placed. */
  discard(): Promise<void>;
}

export interface Move {
  readonly from: string;
  /** With its new name. Folders on the way that are not there are made. */
  readonly to: string;
}

export interface FilePart {
  readonly data: Uint8Array;
  /** Of the whole file, as it is now. */
  readonly size: number;
  /** Another one as soon as the file has changed. It is no hash. */
  readonly stamp: string;
  /** Nothing follows. */
  readonly isEnd: boolean;
}

/**
 * The files of one project. Whatever goes wrong comes back as a value; no
 * function throws or gives a promise that is rejected. The caller waits for one
 * call that changes something, or that reads the folders, before the next one.
 * "readPart" and "pathOnDisk" can be called at any time.
 */
export interface WorkFolder {
  /** Empty, with `scan: 0`, if nothing is remembered or it cannot be read. */
  remembered(): Promise<FilesResult<RememberedFiles>>;
  /**
   * Keeps it for the next run and the next start, together with what the last
   * "read" has found out about the files.
   */
  remember(memory: RememberedFiles): Promise<FilesResult>;
  /**
   * Everything below "files", but for the list of exceptions, symbolic links
   * and what is no ordinary file. With `folders` only these are read again, with
   * everything in them, and the rest stands as it was last read; the result is
   * always the whole. The first call after opening reads everything and removes
   * copies that were left behind unfinished.
   */
  read(folders?: readonly string[]): Promise<FilesResult<FoundFiles>>;
  /**
   * Tells in which folders something may have changed: once, a moment after the
   * last change, or while changes go on, at least every second. As long as the
   * last "read" has found files that are being written, it also tells when it is
   * time to look at them again. It does not tell what has changed.
   */
  watch(listener: (folders: readonly string[]) => void): Promise<FilesWatch>;

  /** Looks at what the user has chosen: paths of the computer, of files and folders. */
  select(sources: readonly string[]): Promise<FilesResult<Selection>>;
  /** The hash of a file before it is copied, to find out whether it is here already. */
  hashSelected(selection: Selection, file: number): Promise<FilesResult<string>>;
  /**
   * Copies without showing anything yet. Nothing that is found lying there is overwritten,
   * neither by a copy nor by "move". On the real disk of a Mac, and on file systems that
   * know no second name for a file, a moment is left between the last look and the new
   * name (06-speicher.md, section 8, "Umbenennen, ohne je zu ersetzen").
   */
  prepareCopies(
    selection: Selection,
    requests: readonly CopyRequest[],
    control: CopyControl,
  ): Promise<FilesResult<PreparedCopies>>;

  /** Makes an empty file. */
  createFile(path: string): Promise<FilesResult<NewFile>>;
  createFolder(path: string): Promise<FilesResult>;
  /**
   * Gives files and folders another name or place, all of them or none. Only
   * other capital letters are no reason to refuse.
   */
  move(moves: readonly Move[]): Promise<FilesResult>;

  /** A piece of a file, of 512 KiB at most, also if more is asked for. */
  readPart(
    path: string,
    part: { readonly offset: number; readonly length: number },
  ): Promise<FilesResult<FilePart>>;
  /**
   * The same path as the disk writes it, which can be another normal form, for
   * what only the system can do with a file (trash, opening, showing). It is
   * still a path of the project.
   */
  pathOnDisk(path: string): Promise<FilesResult<string>>;

  /** Ends the watch. Everything after that is refused with "not-open". */
  close(): Promise<void>;
}

/** The files of the projects on this computer. */
export interface WorkFiles {
  /** `folder` is the working copy, a path of the computer. "files" need not be there yet. */
  open(folder: string): Promise<FilesResult<WorkFolder>>;
}
