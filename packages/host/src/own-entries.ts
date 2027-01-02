// The commands with which the service enters what the user does with files, and
// what the comparison has to know about it. Only values: nothing here touches
// the disk or the model.

import { BATCH, type CommandCall } from '@platform/core/engine';
import type { GraphReader, Id, TextRef } from '@platform/core/model';
import {
  knownFiles,
  nameOfPath,
  suggestedRole,
  type FileRole,
  type FilesMemory,
  type FoundFile,
  type Reconciled,
} from '@platform/module-resources/model';

export interface Linking {
  /** The object that every file is linked with. */
  readonly linkTo?: Id | undefined;
  readonly role?: FileRole | undefined;
}

export interface NewArtifact {
  readonly id: Id;
  readonly path: string;
  readonly size: number;
  readonly hash: string;
}

const HAS_FILE = 'has-file';

/** One step for undo, however many files there are. undefined if there is nothing to do. */
export function registerCall(
  files: readonly NewArtifact[],
  { linkTo, role }: Linking,
  /** Artifacts that are there already and are only linked, by the names of their files. */
  known: ReadonlyMap<Id, string> = new Map(),
): CommandCall | undefined {
  const linked = [...files.map(({ id, path }) => [id, nameOfPath(path)] as const), ...known];
  const commands: CommandCall[] = [
    ...files.map(({ id, path, size, hash }) => ({
      name: 'artifact.register',
      input: { id, path, size, hash },
    })),
    ...(linkTo === undefined
      ? []
      : linked.map(([target, name]) => ({
          name: 'link.create',
          input: {
            type: HAS_FILE,
            source: linkTo,
            target,
            props: { role: role ?? suggestedRole(name) },
          },
        }))),
  ];
  const [first, ...others] = commands;
  if (!first || others.length === 0) return first;
  return { name: BATCH, input: { commands, label: labelFor(files, commands.length) } };
}

/** "Add file", "Add 14 files"; only linking has the text of its own command. */
function labelFor(files: readonly NewArtifact[], count: number): TextRef {
  const [first] = files;
  if (!first) return { key: 'command.link.create', params: { count } };
  return {
    key: 'command.artifact.register',
    params: files.length > 1 ? { count: files.length } : { name: nameOfPath(first.path) },
  };
}

export const isLinked = (graph: GraphReader, object: Id, artifact: Id): boolean =>
  graph
    .linksOf(artifact, { type: HAS_FILE, direction: 'in' })
    .some(({ source }) => source === object);

export const deleteCall = (ids: readonly Id[]): CommandCall | undefined =>
  ids.length > 0 ? { name: 'object.delete', input: { ids } } : undefined;

/** Each link once, also between two of the artifacts. */
export function countLinks(graph: GraphReader, ids: readonly Id[]): number {
  return new Set(ids.flatMap((id) => graph.linksOf(id).map((link) => link.id))).size;
}

/**
 * These files are those of these artifacts: the service itself has put them
 * there. Otherwise a file that is new at its path would be a reason to ask if
 * somebody saves it before the comparison has seen it finished.
 */
export function withOwnFiles(
  memory: FilesMemory,
  files: Iterable<readonly [Id, FoundFile | undefined]>,
): FilesMemory {
  const artifacts = { ...memory.artifacts };
  for (const [id, file] of files) {
    if (!file) continue;
    const { fileId } = file;
    // The run that is under way.
    artifacts[id] = { seen: memory.scan + 1, ...(fileId !== undefined && { fileId }) };
  }
  return { ...memory, artifacts };
}

/** What the disk shows: the files and all folders. */
export interface Found {
  readonly files: readonly FoundFile[];
  readonly folders: readonly string[];
}

/** Names that no system tells apart for sure. */
export const folded = (path: string): string =>
  path.normalize('NFC').toLowerCase().normalize('NFC');
export const isInside = (path: string, folder: string): boolean => path.startsWith(`${folder}/`);

/**
 * What was put at a path, as the disk shows it now. A folder on the way can have
 * other capital letters than was asked for. undefined if nobody can tell.
 */
export function findPlaced({ files }: Found, path: string): FoundFile | undefined {
  const exact = files.filter((file) => file.path === path);
  const [found, ...others] =
    exact.length > 0 ? exact : files.filter((file) => folded(file.path) === folded(path));
  return others.length > 0 ? undefined : found;
}

export const findFolder = ({ folders }: Found, path: string): string | undefined =>
  folders.includes(path) ? path : folders.find((folder) => folded(folder) === folded(path));

/** An artifact that is a file, and where its file lies, if it has one. */
export interface PlacedArtifact {
  readonly id: Id;
  /** As the model has it. */
  readonly path: string;
  readonly hash: string;
  /** undefined if it is missing, or nobody can tell which one it is. */
  readonly file: string | undefined;
}

/** All artifacts that are files, as the last run has left them. */
export function placedArtifacts(
  { files }: Reconciled,
  graph: GraphReader,
): readonly PlacedArtifact[] {
  const places = new Map(files.map(({ id, path }) => [id, path]));
  return knownFiles(graph).map(({ id, path, hash }) => ({ id, path, hash, file: places.get(id) }));
}
