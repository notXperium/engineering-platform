// The projects of the service for tests. They live in memory, as files, and go
// through the same reading and writing as the ones on a disk.

import type { ModelState } from '@platform/core/engine';
import {
  createGraph,
  dataFileName,
  dataFilePath,
  FORMAT_VERSION,
  formatKey,
  LINKS_FILE,
  objectViolations,
  projectViolations,
  readFormatVersion,
  isId,
  readProject,
  ROOT_TYPE,
  schemaIndex,
  writeProject,
  type Graph,
  type ProjectFiles,
  type Schema,
} from '@platform/core/model';
import type { IdSource } from '@platform/core/ports';
import type { BackupEntry, MethodMap, ProjectEntry } from '@platform/protocol';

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
}

type BackupProblem = NonNullable<MethodMap['projects.open']['result']['backupProblem']>;

/** A project as it is right now. */
export interface KeptProject {
  readonly id: string;
  readonly folder: string;
  files: ProjectFiles;
  lastOpened: string | undefined;
  backups: readonly StandInBackup[];
  /** false once the user has taken it off the list. Its files are still there. */
  isListed: boolean;
  readonly backupProblem: BackupProblem | undefined;
  /** Settings of this computer. */
  readonly settings: Map<string, MethodMap['local.get']['result']>;
  /** While it is open. */
  session: { readonly id: string; state: ModelState } | undefined;
}

export function keepProject(project: StandInProject, number: number): KeptProject {
  const {
    files,
    folder = `project-${String(number)}`,
    lastOpened,
    backups = [],
    backupProblem,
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
  const files = currentFiles(project);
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
    backups: project.backups.map(({ id, time, reason, files: copy }) => ({
      id,
      time,
      reason,
      objectCount: countObjects(copy),
    })),
  };
}

export function currentFiles({ session, files }: KeptProject): ProjectFiles {
  // Opening alone writes nothing.
  if (!session || session.state.rev === 0) return files;
  const { graph } = session.state;
  // Nobody touches a file that belongs to no type.
  const unknown = graph.notes.unknownFiles.map(dataFilePath);
  const untouched = Object.entries(files).filter(([name]) => unknown.includes(name));
  return { ...Object.fromEntries(untouched), ...writeProject(graph) };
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

/**
 * A new project: the root element with the title of the project, and a first
 * graph view. If the core would have something to say about it from the start,
 * this gives the field of the input that is to blame instead.
 */
export function newProject(
  { title, description, viewTitle, phases }: MethodMap['projects.create']['params'],
  schema: Schema,
  ids: IdSource,
): { readonly graph: Graph } | { readonly wrongField: string } {
  const root = ids.next();
  const prefix = schemaIndex(schema).types.get(ROOT_TYPE)?.keyPrefix;
  const graph = createGraph({
    schema,
    project: {
      formatVersion: FORMAT_VERSION,
      id: ids.next(),
      title,
      ...(description !== undefined && { description }),
      root,
      phases: phases.map((phase) => ({ ...phase })),
      ...(prefix !== undefined && { counters: { [prefix]: 1 } }),
    },
    objects: [
      {
        id: root,
        type: ROOT_TYPE,
        ...(prefix !== undefined && { key: formatKey(prefix, 1) }),
        title,
      },
      { id: ids.next(), type: 'view', title: viewTitle, props: { kind: 'graph' } },
    ],
  });
  const [inProject] = projectViolations(graph.project);
  if (inProject) return { wrongField: inProject.path.join('.') };
  const wrong = graph.objects().find((object) => objectViolations(graph, object).length > 0);
  if (wrong) return { wrongField: wrong.id === root ? 'title' : 'viewTitle' };
  return { graph };
}
