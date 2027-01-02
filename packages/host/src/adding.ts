// Where each file of a selection goes, and what happens if something lies there
// (06-speicher.md, section 8, "Aufnehmen" and "Gleicher Name am Ziel"). Only
// values: whoever calls has looked at the disk before.

import type { Id } from '@platform/core/model';
import type { SelectedFile } from '@platform/core/ports';
import { nameOfPath, standardFolder, type FoundFile } from '@platform/module-resources/model';
import { findFolder, folded, type Found, type PlacedArtifact } from './own-entries.ts';

const normal = (path: string): string => path.normalize('NFC');

export type Placement = 'by-type' | 'keep-folder' | { readonly folder: string };

/** The path below "files" for a file of the selection. */
export function targetOf({ name }: SelectedFile, placement: Placement): string {
  if (typeof placement === 'object') return `${normal(placement.folder)}/${name}`;
  const isInFolder = name.includes('/');
  return placement === 'keep-folder' && isInFolder
    ? `files/${name}`
    : `files/${standardFolder(nameOfPath(name))}/${nameOfPath(name)}`;
}

/** What is to be done with one file. */
export type Step = {
  readonly file: SelectedFile;
  readonly target: string;
} & (
  | { readonly kind: 'copy'; readonly isNumbered: boolean }
  /** An artifact is missing its file here, and this is it: it gets it back by itself. */
  | { readonly kind: 'give-back'; readonly artifact: Id }
  /** The very same file lies there already. Without an artifact it becomes one. */
  | { readonly kind: 'known'; readonly there: FoundFile; readonly artifact: Id | undefined }
  /** Another file lies there. */
  | { readonly kind: 'conflict'; readonly there: FoundFile; readonly artifact: Id | undefined }
  /** A folder has this name, or two files have it. Nothing can be replaced. */
  | { readonly kind: 'blocked'; readonly path: string }
);

export interface Ground {
  readonly found: Found;
  readonly artifacts: readonly PlacedArtifact[];
  /** Asked only where the content decides. */
  readonly hashOf: (file: SelectedFile) => Promise<string>;
}

export async function planSteps(
  files: readonly SelectedFile[],
  placement: Placement,
  { found, artifacts, hashOf }: Ground,
): Promise<readonly Step[]> {
  const byPath = Map.groupBy(found.files, ({ path }) => folded(path));
  const missing = Map.groupBy(
    artifacts.filter(({ file }) => file === undefined),
    ({ path }) => path,
  );
  const owners = new Map(artifacts.map(({ id, file }) => [file, id]));
  const given = new Set<string>();
  const steps: Step[] = [];
  for (const file of files) {
    const target = targetOf(file, placement);
    const there = byPath.get(folded(target)) ?? [];
    const [only, ...others] = there;
    const folder = findFolder(found, target);
    if (given.has(folded(target))) {
      // Two files of the selection want the same name; neither takes the place of the other.
      steps.push({ kind: 'copy', file, target, isNumbered: true });
      continue;
    }
    given.add(folded(target));
    if (folder !== undefined || others.length > 0) {
      steps.push({ kind: 'blocked', file, target, path: folder ?? only?.path ?? target });
    } else if (only) {
      const isSame =
        only.size === file.size && only.hash !== undefined && (await hashOf(file)) === only.hash;
      const artifact = owners.get(only.path);
      steps.push({ kind: isSame ? 'known' : 'conflict', file, target, there: only, artifact });
    } else {
      steps.push(await planFree(file, target));
    }
  }
  return steps;

  async function planFree(file: SelectedFile, target: string): Promise<Step> {
    const waiting = missing.get(target) ?? [];
    const hash = waiting.length > 0 ? await hashOf(file) : undefined;
    const back = waiting.find((artifact) => artifact.hash === hash);
    return back
      ? { kind: 'give-back', file, target, artifact: back.id }
      : { kind: 'copy', file, target, isNumbered: false };
  }
}
