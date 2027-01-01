// How much a file on the disk looks like one that is missing: for the order in
// which candidates are shown, never as a proof (docs/spikes/03-umbenannte-dateien.md).

import { endingOfPath, folderOfPath, nameOfPath } from './paths.ts';

/** From here on two names count as similar. */
const SIMILAR_NAME = 0.5;
/** In the same folder a size this close is enough. */
const SIMILAR_SIZE = 0.8;
const ROUGHLY_THE_SIZE = 0.5;

/** 1 for equal texts, 0 for texts that share nothing: how few letters have to change. */
export function similarity(a: string, b: string): number {
  const [from, to] = [a.toLowerCase(), b.toLowerCase()];
  if (from === to) return 1;
  let before = Array.from({ length: to.length + 1 }, (_, index) => index);
  for (let row = 1; row <= from.length; row++) {
    const current = [row];
    for (let column = 1; column <= to.length; column++) {
      const isSame = from[row - 1] === to[column - 1];
      current.push(
        Math.min(
          (before[column] ?? 0) + 1,
          (current[column - 1] ?? 0) + 1,
          (before[column - 1] ?? 0) + (isSame ? 0 : 1),
        ),
      );
    }
    before = current;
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
  const name = similarity(stemOf(missing.path), stemOf(found.path));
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
function stemOf(path: string): string {
  const name = nameOfPath(path);
  const ending = endingOfPath(path);
  return ending === '' ? name : name.slice(0, -ending.length - 1);
}
