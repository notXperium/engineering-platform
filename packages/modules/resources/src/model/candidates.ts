// Which files can be shown to the user as the one that is looked for, the most
// likely ones first (06-speicher.md, section 8, rules 3 and 5). Hundreds of
// files can be in question for hundreds of artifacts at once, after a folder
// was worked on elsewhere. So the lists are shared, and for each artifact only
// so many names are compared.

import { compareText } from '@platform/core/model';
import type { FoundFile, KnownFile } from './files.ts';
import { groupBy, hasContent } from './groups.ts';
import { folderOfPath } from './paths.ts';
import { compareTraits, stemOfPath } from './similarity.ts';

/** More are never shown, the one in place included. */
export const MOST_CANDIDATES = 5;
/** From each list, for one artifact. Of longer ones only the nearest names are compared. */
const MOST_COMPARED = 200;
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

const likeness = ({ known, fileId }: Wanted, file: FoundFile) =>
  compareTraits({ path: known.path, size: known.size, fileId }, file);

/** The most likely ones, if `isPossible` lets them through. */
export function bestOf(
  wanted: Wanted,
  pools: readonly Pool[],
  most: number,
  isPossible: (file: FoundFile) => boolean,
): readonly FoundFile[] {
  const { known } = wanted;
  const scores = new Map<FoundFile, number>();
  for (const pool of pools) {
    for (const file of nearTo(known.path, pool.files)) {
      if (scores.has(file) || !isPossible(file)) continue;
      const { isSimilar, score } = likeness(wanted, file);
      if (pool.onlySimilar && !isSimilar) continue;
      const isSame = hasContent(file) && file.hash === known.hash;
      scores.set(file, score + (isSame ? SAME_CONTENT : 0));
    }
  }
  return [...scores]
    .sort(([a, x], [b, y]) => y - x || compareText(a.path, b.path))
    .slice(0, most)
    .map(([file]) => file);
}

/** All that were in question, also those that were not shown. */
export function allOf(wanted: Wanted, pools: readonly Pool[]): readonly FoundFile[] {
  return pools.flatMap(({ files, onlySimilar }) =>
    onlySimilar ? files.filter((file) => likeness(wanted, file).isSimilar) : files,
  );
}
