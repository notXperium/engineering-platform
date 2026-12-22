// The projects of the service for tests. They live in memory, as files, and go
// through the same reading and writing as the ones on a disk.

import type { ModelState } from '@platform/core/engine';
import {
  createGraph,
  dataFileName,
  FORMAT_VERSION,
  formatKey,
  LINKS_FILE,
  readFormatVersion,
  readProject,
  ROOT_TYPE,
  schemaIndex,
  writeProject,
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
}

/** A project as it is right now. */
export interface KeptProject {
  readonly id: string;
  readonly folder: string;
  files: ProjectFiles;
  lastOpened: string | undefined;
  backups: readonly StandInBackup[];
  /** Settings of this computer. */
  readonly settings: Map<string, MethodMap['local.get']['result']>;
  /** While it is open. */
  session: { readonly id: string; state: ModelState } | undefined;
}

export function keepProject(project: StandInProject, number: number): KeptProject {
  const { files, folder = `project-${String(number)}`, lastOpened, backups = [] } = project;
  const id = contentOf(files)['id'];
  return {
    id: typeof id === 'string' ? id : folder,
    folder,
    files,
    lastOpened,
    backups,
    settings: new Map(),
    session: undefined,
  };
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
    name: typeof title === 'string' ? title : project.folder,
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
  return session ? writeProject(session.state.graph) : files;
}

/** The lines of all data files except the one with the links (02-befehle.md, section 8). */
function countObjects(files: ProjectFiles): number {
  return Object.entries(files)
    .filter(([path]) => ![undefined, LINKS_FILE].includes(dataFileName(path)))
    .reduce((sum, [, text]) => sum + text.split('\n').filter((line) => line.trim()).length, 0);
}

/** The phases that a new project starts with (01-datenschema.md, section 9.1). */
const phases = [
  { id: 'ideation', title: 'Ideation' },
  { id: 'concept', title: 'Concept' },
  { id: 'preliminary-design', title: 'Preliminary Design' },
  { id: 'detailed-design', title: 'Detailed Design' },
  { id: 'implementation', title: 'Implementation' },
  { id: 'integration', title: 'Integration' },
  { id: 'verification-validation', title: 'Verification & Validation' },
  { id: 'release', title: 'Release' },
  { id: 'maintenance', title: 'Maintenance' },
];

/** A new project: the root element with the title of the project, and a first graph view. */
export function newProject(
  { title, description, modules, viewTitle }: MethodMap['projects.create']['params'],
  schema: Schema,
  ids: IdSource,
): StandInProject {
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
      phases,
      ...(modules && { modules }),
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
  return { files: writeProject(graph) };
}
