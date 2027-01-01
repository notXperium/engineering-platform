// What the window is told about the files of a project, and the findings that
// follow from it (06-speicher.md, section 8, "Der Dateizustand"; 03-module.md,
// section 4a). It is never stored, and it holds no path of the computer.

import {
  compareText,
  propsOf,
  titleOf,
  type Finding,
  type GraphReader,
  type Id,
} from '@platform/core/model';
import type { FoundFile } from './files.ts';
import type { QuestionKind, Reconciled } from './reconcile.ts';

/** A file as the window shows it. */
interface ShownFile {
  readonly path: string;
  readonly size: number;
  /** In UTC, to the second. */
  readonly modified: string;
}

export interface UnclearFile {
  readonly artifact: Id;
  readonly kind: QuestionKind;
  readonly candidates: readonly (ShownFile & {
    /** It lies at the path of the artifact. */
    readonly inPlace?: boolean;
  })[];
}

export interface FileStatus {
  /** The first comparison is still under way. */
  readonly scanning: boolean;
  /** Changes outside are noticed at once. */
  readonly watching: boolean;
  /** Every folder below "files", also an empty one. */
  readonly folders: readonly string[];
  /** Artifacts without a file, and without one that could be it. */
  readonly missing: readonly Id[];
  readonly unclear: readonly UnclearFile[];
  readonly unregistered: readonly (ShownFile & { readonly problem?: 'name' | 'twin' })[];
}

/** More candidates are not shown. Who says "none of these" means the others as well. */
const MOST_SHOWN = 5;

/** Until the first comparison is done. */
export const scanningStatus = (watching: boolean): FileStatus => ({
  scanning: true,
  watching,
  folders: [],
  missing: [],
  unclear: [],
  unregistered: [],
});

export interface StatusSurroundings {
  readonly folders: readonly string[];
  readonly watching: boolean;
  /** The one before. What is being written just now keeps its state from there. */
  readonly previous?: FileStatus | undefined;
}

export function fileStatus(
  { files, questions, unregistered, unfinished }: Reconciled,
  { folders, watching, previous }: StatusSurroundings,
): FileStatus {
  const waiting = new Set(files.filter(({ state }) => state === 'unfinished').map(({ id }) => id));
  const written = new Set(unfinished);
  return {
    scanning: false,
    watching,
    folders: folders.toSorted(compareText),
    missing: [
      ...files.filter(({ state }) => state === 'missing').map(({ id }) => id),
      ...(previous?.missing ?? []).filter((id) => waiting.has(id)),
    ].sort(compareText),
    unclear: [
      ...questions.map(({ artifact, kind, candidates }): UnclearFile => ({
        artifact: artifact.id,
        kind,
        candidates: candidates.slice(0, MOST_SHOWN).map(({ file, isInPlace }) => ({
          ...shown(file),
          ...(isInPlace && { inPlace: true }),
        })),
      })),
      ...(previous?.unclear ?? []).filter(({ artifact }) => waiting.has(artifact)),
    ].sort((a, b) => compareText(a.artifact, b.artifact)),
    unregistered: [
      ...unregistered.map(({ file, problem }) => ({ ...shown(file), ...(problem && { problem }) })),
      ...(previous?.unregistered ?? []).filter(({ path }) => written.has(path)),
    ].sort((a, b) => compareText(a.path, b.path)),
  };
}

const shown = ({ path, size, modified }: FoundFile): ShownFile => ({ path, size, modified });

/** To be joined with the findings of the rules, which cannot see the disk. */
export function fileFindings(
  { missing, unclear }: FileStatus,
  graph: GraphReader,
): readonly Finding[] {
  const finding = (rule: string, text: string, id: Id): readonly Finding[] => {
    const artifact = graph.object(id);
    if (!artifact) return [];
    const { path } = propsOf(artifact);
    const params = {
      name: titleOf(artifact) ?? '',
      ...(typeof path === 'string' && { path }),
    };
    return [{ rule, severity: 'warning', objects: [id], message: { key: text, params } }];
  };
  return [
    ...missing.flatMap((id) => finding('resources.file-missing', 'finding.file-missing', id)),
    ...unclear.flatMap(({ artifact }) =>
      finding('resources.file-unclear', 'finding.file-unclear', artifact),
    ),
  ];
}
