// Which files can be shown to the user as the one that is looked for, the most
// likely ones first (06-speicher.md, section 8, rules 3 and 5). Hundreds of
// files can be in question for hundreds of artifacts at once, after a folder
// was worked on elsewhere. So the lists are shared, and for each artifact only
// so many names are compared.

import { compareText } from '@platform/core/model';
import type { FoundFile, KnownFile } from './files.ts';
import { groupBy, hasContent } from './groups.ts';
import { folderOfPath } from './paths.ts';
import { likenessTo, stemOfPath } from './similarity.ts';

/** More are never shown, the one in place included. */
export const MOST_CANDIDATES = 5;
/** From each list, for one artifact. Of longer ones only the nearest names are compared. */
const MOST_COMPARED = 100;
/** More than everything else together. */
const SAME_CONTENT = 10;

/** Files that are in question for the same reason, for one artifact or for many. */
export interface Pool {
  readonly files: readonly FoundFile[];
  /** Only those with a similar name, or that are similar otherwise. */
  readonly onlySimilar: boolean;
}

/** The same long list is asked again and again, so its order is kept with it. */
const nearness = new WeakMap<readonly FoundFile[], (path: string) => readonly FoundFile[]>();

/** All, or if they are too many, those whose names begin alike and those in the same folder. */
function nearTo(path: string, files: readonly FoundFile[]): readonly FoundFile[] {
  if (files.length <= MOST_COMPARED) return files;
  let near = nearness.get(files);
  if (!near) {
    near = nearAmong(files);
    nearness.set(files, near);
  }
  return near(path);
}

function nearAmong(files: readonly FoundFile[]): (path: string) => readonly FoundFile[] {
  const stemOf = (path: string) => stemOfPath(path).toLowerCase();
  const sorted = files
    .map((file) => ({ stem: stemOf(file.path), file }))
    .sort((a, b) => compareText(a.stem, b.stem) || compareText(a.file.path, b.file.path));
  const byFolder = groupBy(files, (file) => folderOfPath(file.path));
  const half = MOST_COMPARED / 2;
  return (path) => {
    const stem = stemOf(path);
    let [low, high] = [0, sorted.length];
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if ((sorted[middle]?.stem ?? '') < stem) low = middle + 1;
      else high = middle;
    }
    const start = Math.max(0, low - half / 2);
    return [
      ...sorted.slice(start, start + half).map(({ file }) => file),
      ...(byFolder.get(folderOfPath(path)) ?? []).slice(0, half),
    ];
  };
}

/** What is looked for. */
export interface Wanted {
  readonly known: KnownFile;
  readonly fileId: string | undefined;
}

const likenessOf = ({ known: { path, size }, fileId }: Wanted) =>
  likenessTo({ path, size, fileId });

/** The most likely ones, without those that were rejected and the one in place. */
export function bestOf(
  wanted: Wanted & { readonly rejected: { readonly files: ReadonlySet<FoundFile> } },
  pools: readonly Pool[],
  most: number,
  place?: FoundFile,
): readonly FoundFile[] {
  const {
    known,
    rejected: { files: rejected },
  } = wanted;
  const likeness = likenessOf(wanted);
  const isPossible = (file: FoundFile) => file !== place && !rejected.has(file);
  // Kept in order all the time: hardly any file gets in among hundreds.
  const best: { readonly file: FoundFile; readonly score: number }[] = [];
  for (const { files, onlySimilar } of pools) {
    // Otherwise the nearest ones could all be rejected, and nobody would look any further.
    const open = rejected.size > 0 ? files.filter(isPossible) : files;
    for (const file of nearTo(known.path, open)) {
      const { isSimilar, score: alike } = likeness(file);
      if (onlySimilar && !isSimilar) continue;
      const score = alike + (hasContent(file) && file.hash === known.hash ? SAME_CONTENT : 0);
      const ranksAfter = (other: { readonly file: FoundFile; readonly score: number }) =>
        other.score - score || compareText(file.path, other.file.path);
      if (best.length === most && ranksAfter(best[most - 1] ?? { file, score }) >= 0) continue;
      if (best.some((other) => other.file === file) || !isPossible(file)) continue;
      const place = best.findIndex((other) => ranksAfter(other) < 0);
      best.splice(place < 0 ? best.length : place, 0, { file, score });
      best.length = Math.min(best.length, most);
    }
  }
  return best.map(({ file }) => file);
}

/** All that were in question, also those that were not shown. */
export function allOf(wanted: Wanted, pools: readonly Pool[]): readonly FoundFile[] {
  const likeness = likenessOf(wanted);
  return pools.flatMap(({ files, onlySimilar }) =>
    onlySimilar ? files.filter((file) => likeness(file).isSimilar) : files,
  );
}
