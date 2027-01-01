// What follows from the answer of the user to a question of the comparison
// (06-speicher.md, section 8, "Die Rückfrage"). Nothing is carried out here.
// Whoever breaks a question off changes nothing, so there is no function for it.

import { compareText, type Id } from '@platform/core/model';
import type { FilesMemory } from './files.ts';
import type { LateEntry, Reconciled } from './reconcile.ts';

export interface Answered {
  readonly lateEntry: LateEntry;
  /** To be kept as soon as the late entry is in the model. */
  readonly memory: FilesMemory;
}

/** "This file is it." undefined if the artifact is not asked about or the file is no candidate. */
export function chooseFile(
  { questions, memory }: Reconciled,
  artifact: Id,
  path: string,
): Answered | undefined {
  const question = questions.find((one) => one.artifact.id === artifact);
  const candidate = question?.candidates.find((one) => one.file.path === path);
  if (!candidate) return undefined;
  const { size, hash, fileId } = candidate.file;
  if (hash === undefined) return undefined;
  const input = { id: artifact, size, hash };
  const others = Object.entries(memory.rejected).filter(([id]) => id !== artifact);
  const seen = { seen: memory.scan, ...(fileId !== undefined && { fileId }) };
  return {
    lateEntry: {
      origin: 'external',
      commands: [
        candidate.isInPlace
          ? { name: 'artifact.updateFromDisk', input }
          : { name: 'artifact.relink', input: { ...input, path } },
      ],
    },
    memory: {
      ...memory,
      artifacts: { ...memory.artifacts, [artifact]: seen },
      rejected: Object.fromEntries(others),
    },
  };
}

/** "None of these": the artifact is missing from now on. undefined if nothing can be chosen. */
export function rejectFiles(
  { questions, memory }: Reconciled,
  artifact: Id,
): FilesMemory | undefined {
  const question = questions.find((one) => one.artifact.id === artifact);
  if (!question || question.candidates.length === 0) return undefined;
  const paths = question.candidates.map(({ file }) => file.path);
  return withRejected(memory, [[artifact, paths]]);
}

/**
 * Files that are added on their own are nobody else's: each of them counts as
 * rejected for every artifact that is asked about it.
 */
export function afterRegistering(
  { questions, memory }: Reconciled,
  paths: readonly string[],
): FilesMemory {
  const isAdded = new Set(paths);
  return withRejected(
    memory,
    questions.map(({ artifact, candidates }) => [
      artifact.id,
      candidates.map(({ file }) => file.path).filter((path) => isAdded.has(path)),
    ]),
  );
}

function withRejected(
  memory: FilesMemory,
  more: readonly (readonly [Id, readonly string[]])[],
): FilesMemory {
  const rejected = { ...memory.rejected };
  for (const [id, paths] of more) {
    if (paths.length === 0) continue;
    rejected[id] = [...new Set([...(rejected[id] ?? []), ...paths])].sort(compareText);
  }
  return { ...memory, rejected };
}
