// How the core and the service reach the projects on the disk
// (06-speicher.md, section 7). Files are passed as text; reading and writing
// their lines is the matter of the model.

import type { MigrationProblem } from '../engine/index.ts';
import type {
  Finding,
  Graph,
  Id,
  OpenProblem,
  ProjectFiles,
  RootReplacement,
  TextRef,
} from '../model/index.ts';

/**
 * Files to be written, by their names in ProjectFiles. undefined or an empty
 * text removes a data file. writeDataFile gives exactly this.
 */
export type ChangedFiles = Readonly<Record<string, string | undefined>>;

/** What a new project consists of: project.json with its id, schema.json and the data files. */
export interface ProjectInit {
  readonly files: ProjectFiles;
}

/** A project that is open here. Only the store that gave it can use it. */
export interface ProjectHandle {
  readonly projectId: Id;
}

export type BackupReason =
  /** Before the files were brought to a newer format. */
  | 'migration'
  /** The first time the project was opened on a day. */
  | 'daily'
  /** Before another backup was put in place. */
  | 'restore';

export interface BackupEntry {
  readonly id: string;
  /** In UTC, as the data files write it: "2026-12-21T20:15:00Z". */
  readonly time: string;
  readonly reason: BackupReason;
  /** Without links; damaged lines count as well. */
  readonly objectCount: number;
}

/** A project in the list. */
export interface ProjectEntry {
  /**
   * The id of the project. If project.json does not tell it and no backup does
   * either, the name of its folder; the functions of the store take both.
   */
  readonly id: string;
  /** The title. If project.json does not tell it, the name of the folder. */
  readonly name: string;
  readonly formatVersion?: number;
  /** Why the project cannot be opened; missing if it can. */
  readonly problem?: ListProblem;
  /** In UTC. Missing if the project was never opened on this computer. */
  readonly lastOpened?: string;
  /** Without links; damaged lines count as well. Missing if the project cannot be opened. */
  readonly objectCount?: number;
  /** The newest one first. */
  readonly backups: readonly BackupEntry[];
}

export interface OpenedProject {
  readonly handle: ProjectHandle;
  readonly files: ProjectFiles;
  /** What the core made of the files. */
  readonly graph: Graph;
  readonly findings: readonly Finding[];
  readonly rootReplacement?: RootReplacement;
  /** The project is open, but its daily backup could not be made. */
  readonly backupProblem?: DiskProblem;
}

interface Problem<Code extends string> {
  readonly code: Code;
  readonly message: TextRef;
}

/** The disk refused something: it is full, a file is held by another program, ... */
export interface DiskProblem extends Problem<'disk-failed'> {
  /** The answer of the system or of Node, such as "ENOSPC". */
  readonly system: string;
}

export interface MigrationFailure extends Problem<'migration-failed'> {
  readonly cause: MigrationProblem | OpenProblem;
  /** The copy from before the migration. */
  readonly backupId: string;
}

/** A mistake in the program. Nothing is known about it, but it does not escape either. */
export interface UnexpectedProblem extends Problem<'unexpected'> {
  /** For whoever looks for the mistake. It can name folders of the user, so nobody is shown it. */
  readonly cause: unknown;
}

export type ListProblem =
  | OpenProblem
  | DiskProblem
  | UnexpectedProblem
  | Problem<
      /** Another folder holds a project with the same id, and that one counts. */
      | 'duplicate-project'
      /** One of its folders is a link. What lies there is somebody else's and is left alone. */
      | 'linked-folder'
      /** The same for project.json, schema.json or a data file. */
      | 'linked-file'
    >;

export type StoreProblem =
  | ListProblem
  | MigrationFailure
  | Problem<
      | 'unknown-project'
      | 'unknown-backup'
      /** The project is open, here or in another running application. */
      | 'project-in-use'
      /** The handle was closed. */
      | 'project-not-open'
      /** Files were changed by somebody else. Nothing was written; "reload" comes first. */
      | 'changed-outside'
      /** The name of a file or of a setting is not one the store writes or removes. */
      | 'invalid-name'
      /** There is a project with this id already. */
      | 'project-exists'
    >;

export type StoreResult<T = void> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly problem: StoreProblem };

export type Unsubscribe = () => void;

/** Where the projects stand on this computer. */
export interface ProjectsFolder {
  /**
   * A path of this computer, for the settings to show and for nothing else: it
   * never appears in a message, a log or the diagnostics file.
   */
  readonly folder: string;
  /**
   * The folder the user has chosen is not there, such as on a drive that is not
   * connected. The list of projects is empty then, and none can be created.
   */
  readonly problem?: { readonly code: 'projects-folder-missing' };
}

/** How far the projects have been copied. */
export interface MoveProgress {
  readonly files: number;
  readonly bytes: number;
  readonly totalFiles: number;
  readonly totalBytes: number;
}

/** Whoever has the projects moved is told how far it is and can stop it. */
export interface MoveControl {
  /** Called at the beginning and after every file. */
  onProgress(progress: MoveProgress): void;
  /** Asked before every file, while copying and while checking. A file is never left halfway. */
  isCancelled(): boolean;
}

/** Why the projects stay where they are. It names no folder. */
export type MoveProblem =
  | DiskProblem
  | UnexpectedProblem
  | {
      readonly code:
        /** A project is open, here or in another running application. */
        | 'project-open'
        /** The present folder is not there, so there is nothing to copy. */
        | 'projects-folder-missing'
        | 'folder-not-empty'
        /** It is the present one, lies in it, has it inside, or belongs to the application. */
        | 'folder-overlaps'
        /** It is no folder, or nothing can be written into it. */
        | 'folder-not-usable'
        /** Another program has changed files of the projects in the meantime. */
        | 'projects-changed'
        /** The copy is not what it should be. */
        | 'copy-incomplete'
        | 'cancelled';
    };

export type MoveResult = (
  | { readonly ok: true }
  /** Everything is as it was before. */
  | { readonly ok: false; readonly problem: MoveProblem }
) & {
  /**
   * What the caller has to put into the trash, because the store removes
   * nothing: the folders at the old place once the new one counts, otherwise the
   * copies that were begun. Files that lie beside the folders are named as well.
   */
  readonly forTrash: readonly string[];
};

/**
 * The projects on this computer. Whatever goes wrong comes back as a value; no
 * function throws or gives a promise that is rejected. Calls for the same
 * project are carried out one after the other.
 */
export interface ProjectStore {
  /**
   * Writes nothing. A project that cannot be read is in the list, with the reason.
   * If the whole folder is not there, the list is empty and "projectsFolder" tells why.
   */
  list(): Promise<readonly ProjectEntry[]>;
  /** The project is open afterwards. It exists as a whole or not at all. */
  create(init: ProjectInit): Promise<StoreResult<ProjectHandle>>;
  open(projectId: string): Promise<StoreResult<OpenedProject>>;
  /**
   * All files or none, also if the application or the computer stops in
   * between. After a failure the same call can be made again.
   */
  write(handle: ProjectHandle, changed: ChangedFiles): Promise<StoreResult>;
  /** Makes a backup. */
  checkpoint(handle: ProjectHandle, reason: BackupReason): Promise<StoreResult>;
  /**
   * The listener is called once when "write" or "checkForChanges" finds files
   * that somebody else has changed, and then not again until "reload".
   */
  onExternalChange(handle: ProjectHandle, listener: () => void): Unsubscribe;
  /** true if somebody else has changed files since they were last read or written here. */
  checkForChanges(handle: ProjectHandle): Promise<StoreResult<boolean>>;
  /** Reads the files again, like "open". If it fails, the project stays open as it was. */
  reload(handle: ProjectHandle): Promise<StoreResult<OpenedProject>>;
  close(handle: ProjectHandle): Promise<void>;

  /** Puts a backup in place of the present files, after making a backup of those. */
  restoreBackup(projectId: string, backupId: string): Promise<StoreResult>;
  /** Takes a project off the list or puts it back. Its files stay. */
  setListed(projectId: string, isListed: boolean): Promise<StoreResult>;
  /** The folder of a project that is not open, for the trash. It never appears in a message. */
  locate(projectId: string): Promise<StoreResult<{ readonly folder: string }>>;

  projectsFolder(): Promise<StoreResult<ProjectsFolder>>;
  /**
   * Copies everything in the folder of the projects to another one, which is
   * empty or not there yet, checks the copy, and has it count from then on.
   * A call that creates or locates a project, changes the list or puts a backup
   * in place waits for the end; one that opens a project is refused.
   */
  moveProjects(folder: string, control: MoveControl): Promise<MoveResult>;
  /**
   * The usual folder counts again, for when the chosen one is gone for ever. Only
   * the setting changes: nothing is copied, made or removed. Refused with
   * "project-in-use" while a project is open or the projects are being moved.
   */
  useUsualFolder(): Promise<StoreResult>;

  /**
   * Settings of this computer for the project, such as "ui". They stand in the
   * folder "local", which is never backed up. undefined if there are none.
   */
  readLocal(handle: ProjectHandle, name: string): Promise<StoreResult<string | undefined>>;
  writeLocal(handle: ProjectHandle, name: string, text: string): Promise<StoreResult>;
}
