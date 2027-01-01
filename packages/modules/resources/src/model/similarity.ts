// How much a file on the disk looks like one that is missing: for the order in
// which candidates are shown, never as a proof (docs/spikes/03-umbenannte-dateien.md).

import { endingOfPath, folderOfPath, nameOfPath } from './paths.ts';

/** From here on two names count as similar. */
const SIMILAR_NAME = 0.5;
/** In the same folder a size this close is enough. */
const SIMILAR_SIZE = 0.8;
const ROUGHLY_THE_SIZE = 0.5;

/**
 * 1 for equal texts, 0 for texts that share nothing: how few letters have to
 * change. Thousands of names can be compared in one run, so this is written
 * with two rows of numbers that are used again and again.
 */
export function similarity(a: string, b: string): number {
  const [from, to] = [a.toLowerCase(), b.toLowerCase()];
  if (from === to) return 1;
  let before = Array.from({ length: to.length + 1 }, (_, index) => index);
  let current = before.slice();
  for (let row = 1; row <= from.length; row++) {
    const letter = from.charCodeAt(row - 1);
    let left = row;
    let corner = row - 1;
    current[0] = row;
    for (let column = 1; column <= to.length; column++) {
      const above = before[column] ?? 0;
      const changed = corner + (letter === to.charCodeAt(column - 1) ? 0 : 1);
      left = Math.min(above + 1, left + 1, changed);
      current[column] = left;
      corner = above;
    }
    [before, current] = [current, before];
  }
  return 1 - (before[to.length] ?? 0) / Math.max(from.length, to.length);
}

/** What is known of a file here. */
export interface Traits {
  readonly path: string;
  readonly size: number;
  readonly fileId?: string | undefined;
}

export interface Likeness {
  /** It could be the same file, changed. */
  readonly isSimilar: boolean;
  /** The larger, the more likely. */
  readonly score: number;
}

export function compareTraits(missing: Traits, found: Traits): Likeness {
  const hasEnding = endingOfPath(missing.path) === endingOfPath(found.path);
  const hasFileId = missing.fileId !== undefined && missing.fileId === found.fileId;
  const isInFolder = folderOfPath(missing.path) === folderOfPath(found.path);
  const name = similarity(stemOfPath(missing.path), stemOfPath(found.path));
  const size = Math.min(missing.size, found.size) / Math.max(missing.size, found.size, 1);
  return {
    isSimilar:
      hasFileId || (hasEnding && (name >= SIMILAR_NAME || (isInFolder && size >= SIMILAR_SIZE))),
    score:
      (hasEnding ? 1 : 0) +
      (hasFileId ? 2 : 0) +
      (isInFolder ? 1 : 0) +
      (name >= SIMILAR_NAME ? 2 * name : 0) +
      (size >= ROUGHLY_THE_SIZE ? size : 0),
  };
}

/** The name without its ending. */
export function stemOfPath(path: string): string {
  const name = nameOfPath(path);
  const ending = endingOfPath(path);
  return ending === '' ? name : name.slice(0, -ending.length - 1);
}
