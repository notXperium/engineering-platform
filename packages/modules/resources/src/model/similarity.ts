// How much a file on the disk looks like one that is missing: for the order in
// which candidates are shown, never as a proof (docs/spikes/03-umbenannte-dateien.md).

import { endingOfPath, folderOfPath, nameOfPath } from './paths.ts';

/** From here on two names count as similar. */
const SIMILAR_NAME = 0.5;
/** In the same folder a size this close is enough. */
const SIMILAR_SIZE = 0.8;
const ROUGHLY_THE_SIZE = 0.5;

/** The bits of one number, in which the letters of a name are compared at once. */
const LONGEST = 32;

/**
 * Gives a function that says how alike a name is to this one: 1 for equal
 * names, 0 for names that share nothing, by how few letters have to change.
 * Capital letters do not count, and of long names only the beginning.
 *
 * Hundreds of names can be compared with hundreds of others in one run. So the
 * table of the usual way (Levenshtein) is not filled in cell by cell: what
 * changes from one cell to the next, up or down by one or not at all, is kept in
 * the bits of two numbers for a whole column (Myers 1999, in the form of Hyyrö).
 */
export function similarityTo(name: string): (other: string) => number {
  const own = name.toLowerCase().slice(0, LONGEST);
  const last = 1 << (own.length - 1);
  /** For each letter the places at which it stands. */
  const places = new Map<number, number>();
  for (let index = 0; index < own.length; index++) {
    const letter = own.charCodeAt(index);
    places.set(letter, (places.get(letter) ?? 0) | (1 << index));
  }

  return (other) => {
    const text = other.toLowerCase().slice(0, LONGEST);
    if (own === text) return 1;
    if (own.length === 0) return 0;
    let [up, down, changes] = [-1, 0, own.length];
    for (let index = 0; index < text.length; index++) {
      const equal = places.get(text.charCodeAt(index)) ?? 0;
      const across = (((equal & up) + up) ^ up) | equal;
      const rises = down | ~(across | up);
      const falls = up & across;
      if (rises & last) changes += 1;
      if (falls & last) changes -= 1;
      const risesNext = (rises << 1) | 1;
      const straight = equal | down;
      up = (falls << 1) | ~(straight | risesNext);
      down = risesNext & straight;
    }
    return 1 - changes / Math.max(own.length, text.length);
  };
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

/** Gives a function that compares files with this one. */
export function likenessTo(missing: Traits): (found: Traits) => Likeness {
  const own = partsOf(missing);
  const similarity = similarityTo(own.stem);
  return (found) => {
    const { ending, folder, stem } = partsOf(found);
    const hasEnding = own.ending === ending;
    const hasFileId = missing.fileId !== undefined && missing.fileId === found.fileId;
    const isInFolder = own.folder === folder;
    const name = similarity(stem);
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
  };
}

interface Parts {
  readonly ending: string;
  readonly folder: string;
  readonly stem: string;
}
/** The same file is compared with many, and what it is called does not change. */
const known = new WeakMap<Traits, Parts>();

function partsOf(file: Traits): Parts {
  const { path } = file;
  const parts = known.get(file) ?? {
    ending: endingOfPath(path),
    folder: folderOfPath(path),
    stem: stemOfPath(path),
  };
  known.set(file, parts);
  return parts;
}

/** The name without its ending. */
export function stemOfPath(path: string): string {
  const name = nameOfPath(path);
  const ending = endingOfPath(path);
  return ending === '' ? name : name.slice(0, -ending.length - 1);
}
