// What goes into the comparison of the files with the model, and what the
// application remembers from one to the next (06-speicher.md, section 8,
// "Abgleich"; 01-datenschema.md, section 10). Only values: nothing here
// reads the disk.

import {
  propsOf,
  titleOf,
  type GraphReader,
  type Id,
  type ModelObject,
} from '@platform/core/model';
import { faultyFields, kindOf } from './artifact.ts';
import { ARTIFACT } from './schema.ts';

/** A file as the model has it: as it was when model and disk last agreed. */
export interface KnownFile {
  readonly id: Id;
  readonly title: string;
  readonly path: string;
  readonly size: number;
  readonly hash: string;
}

/** A file as it lies on the disk. */
export interface FoundFile {
  /** In the normal form NFC, however the disk writes it. */
  readonly path: string;
  readonly size: number;
  /** Missing while the file is being written, or cannot be read just now. */
  readonly hash?: string | undefined;
  /** When it last changed, in UTC, to the second. Only to be shown. */
  readonly modified: string;
  /** What the file system calls the file, whatever its name. A hint, never a proof. */
  readonly fileId?: string | undefined;
  /** The run in which a file was first seen under this path. */
  readonly first: number;
  /**
   * Where this very file lay in the last run, finished, if that was another path:
   * the one with its identifier, or, where there are none, the one with its
   * content, if that is gone from there.
   */
  readonly from?: string | undefined;
  /** Another file has the same path, but for small and capital letters or the normal form. */
  readonly twin?: boolean | undefined;
}

/** What held when an artifact last had its file. */
export interface LastSeen {
  /** The last run in which the file lay at its path, with its hash. */
  readonly seen: number;
  readonly fileId?: string | undefined;
  /**
   * In a run since then what lay at its path was not its own: there was nothing,
   * or the file of another artifact, or what it had was found elsewhere, or the
   * artifact was out of the model. So it takes nothing that lies there without
   * asking, until it has its file again.
   */
  readonly lost?: true | undefined;
}

/**
 * A file of which the user has said that it is not the one that is looked for.
 * It is meant, not its path: it is known again when it gets another name.
 */
export interface RejectedFile {
  /** Where it lay in the last run. Missing if it was not there. */
  readonly path?: string | undefined;
  readonly fileId?: string | undefined;
  /** Missing for an empty file, whose hash says nothing. */
  readonly hash?: string | undefined;
}

/** The memory of the comparison. It may be lost; then more is asked. */
export interface FilesMemory {
  /** How many runs there have been. */
  readonly scan: number;
  readonly artifacts: Readonly<Record<Id, LastSeen>>;
  /** For each artifact the files that are not its own, as the user has said. */
  readonly rejected: Readonly<Record<Id, readonly RejectedFile[]>>;
}

export const emptyMemory: FilesMemory = { scan: 0, artifacts: {}, rejected: {} };

/**
 * Without what is remembered about artifacts that are gone. For the moment when
 * the project is closed: until then undo can bring them back.
 */
export function forgetDeleted(memory: FilesMemory, graph: GraphReader): FilesMemory {
  const kept = <T>(record: Readonly<Record<Id, T>>): Record<Id, T> =>
    Object.fromEntries(Object.entries(record).filter(([id]) => graph.object(id)));
  return { ...memory, artifacts: kept(memory.artifacts), rejected: kept(memory.rejected) };
}

/** The artifacts that are files. A faulty one takes no part (01-datenschema.md, section 7.9). */
export function knownFiles(graph: GraphReader): readonly KnownFile[] {
  return graph.objects(ARTIFACT).flatMap((artifact) => knownFile(artifact) ?? []);
}

function knownFile(artifact: ModelObject): KnownFile | undefined {
  if (kindOf(artifact) !== 'file' || faultyFields(artifact).length > 0) return undefined;
  const { path, size, hash } = propsOf(artifact);
  if (typeof path !== 'string' || typeof size !== 'number' || typeof hash !== 'string') {
    return undefined;
  }
  return { id: artifact.id, title: titleOf(artifact) ?? '', path, size, hash };
}
