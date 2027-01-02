// The projects of the service for tests. They live in memory, as files, and go
// through the same reading and writing as the ones on a disk.

import type { ModelState } from '@platform/core/engine';
import {
  dataFileName,
  LINKS_FILE,
  readFormatVersion,
  isId,
  readProject,
  type ProjectFiles,
  type Schema,
} from '@platform/core/model';
import type { BackupEntry, MethodMap, ProjectEntry } from '@platform/protocol';
import { FilesOfProject } from './stand-in-files.ts';

export interface StandInBackup extends Pick<BackupEntry, 'id' | 'time' | 'reason'> {
  readonly files: ProjectFiles;
}

/** A project that is there from the start. It may be damaged. */
export interface StandInProject {
  readonly files: ProjectFiles;
  /** Stands in the list if project.json tells no title or no id. */
  readonly folder?: string;
  readonly lastOpened?: string;
  /** The newest one first. */
  readonly backups?: readonly StandInBackup[];
  /** Opening it says that the daily backup could not be made, and why. */
  readonly backupProblem?: BackupProblem;
  /**
   * The files of the user, by their paths: "files/mechanical/case.step". Without
   * them nobody looks after files, and the calls about them are refused.
   */
  readonly workFiles?: Readonly<Record<string, string>>;
}

type BackupProblem = NonNullable<MethodMap['projects.open']['result']['backupProblem']>;

/** A project as it is right now. */
export interface KeptProject {
  readonly id: string;
  readonly folder: string;
  /** What would stand on the disk. Every change is in here at once. */
  files: ProjectFiles;
  lastOpened: string | undefined;
  backups: readonly StandInBackup[];
  /** false once the user has taken it off the list. Its files are still there. */
  isListed: boolean;
  readonly backupProblem: BackupProblem | undefined;
  /** Settings of this computer. */
  readonly settings: Map<string, MethodMap['local.get']['result']>;
  readonly workFiles: FilesOfProject | undefined;
  /** While it is open. */
  session:
    | {
        readonly id: string;
        state: ModelState;
        /** How the window knows it to stand with the files, as text. */
        fileStatus: string | undefined;
        /** The same for the findings. */
        findings: string | undefined;
      }
    | undefined;
}

export function keepProject(project: StandInProject, number: number): KeptProject {
  const {
    files,
    folder = `project-${String(number)}`,
    lastOpened,
    backups = [],
    backupProblem,
    workFiles,
  } = project;
  return {
    id: idIn(files) ?? idFromBackups(folder, backups) ?? folder,
    folder,
    files,
    lastOpened,
    backups,
    backupProblem,
    isListed: true,
    settings: new Map(),
    workFiles: workFiles && new FilesOfProject(workFiles),
    session: undefined,
  };
}

function idIn(files: ProjectFiles): string | undefined {
  const { id } = contentOf(files);
  return isId(id) ? id : undefined;
}

/** The end of the id ends the name of the folder, and the backups know the whole id. */
function idFromBackups(folder: string, backups: readonly StandInBackup[]): string | undefined {
  return backups
    .map(({ files }) => idIn(files))
    .find((id) => id !== undefined && folder.endsWith(`-${id.slice(-6)}`));
}

/** Puts a copy of the present files in front of the others, with a name like that of the store. */
export function backUp(project: KeptProject, reason: BackupEntry['reason'], time: string): void {
  const name = `${time.replaceAll(':', '-')}-${reason}`;
  const isTaken = (id: string) => project.backups.some((backup) => backup.id === id);
  let id = name;
  for (let number = 2; isTaken(id); number++) id = `${name}-${String(number)}`;
  project.backups = [{ id, time, reason, files: project.files }, ...project.backups];
}

/** What stands in project.json, as far as it can be read. */
function contentOf(files: ProjectFiles): Readonly<Record<string, unknown>> {
  const version = readFormatVersion(files);
  return version.ok ? version.content : {};
}

export function describeProject(project: KeptProject, schema: Schema): ProjectEntry {
  const { files } = project;
  const { title, formatVersion } = contentOf(files);
  const read = readProject(files, schema);
  return {
    id: project.id,
    name: typeof title === 'string' && title !== '' ? title : project.folder,
    ...(typeof formatVersion === 'number' && { formatVersion }),
    ...(project.lastOpened !== undefined && { lastOpened: project.lastOpened }),
    ...(read.ok
      ? { objectCount: countObjects(files) }
      : { problem: { code: read.problem.code, message: read.problem.message } }),
    ...(project.session && { isOpen: true as const }),
    backups: project.backups.map(({ id, time, reason, files: copy }) => ({
      id,
      time,
      reason,
      objectCount: countObjects(copy),
    })),
  };
}

/** The lines of all data files except the one with the links (02-befehle.md, section 8). */
function countObjects(files: ProjectFiles): number {
  return Object.entries(files)
    .filter(([path]) => ![undefined, LINKS_FILE].includes(dataFileName(path)))
    .reduce((sum, [, text]) => sum + linesIn(text), 0);
}

/** Only a line of spaces, tabs and CR is empty, as for the store. */
function linesIn(text: string): number {
  const content = text.startsWith('\uFEFF') ? text.slice(1) : text;
  return content.split('\n').filter((line) => !/^[ \t\r]*$/.test(line)).length;
}
