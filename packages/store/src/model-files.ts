// Which files make up a project: everything in its folder ".platform" except
// what belongs to this computer or to a write that is under way.

import path from 'node:path';
import type { Disk } from './disk.ts';

/** The folder of the application inside the folder of a project. */
export const MODEL_FOLDER = '.platform';
/** What belongs to this computer only. It is never backed up. */
export const LOCAL_FOLDER = 'local';
/** Names the files of a write that is under way (06-speicher.md, section 4). */
export const PENDING_FILE = 'pending.json';
/** The new content of a file, before it takes the place of the old one. */
export const NEXT = '.next';

/** From the list of exceptions in 06-speicher.md, section 8: systems and editors leave these. */
const foreignFile = /^\.|^(thumbs|ehthumbs)\.db$|^desktop\.ini$|\.(bak|tmp|swp)$|~$/i;

function isForeign(name: string): boolean {
  return foreignFile.test(path.posix.basename(name));
}

/** The place of a file of the project on the disk. Names have "/" on every system. */
export function placeOf(root: string, name: string): string {
  return path.join(root, ...name.split('/'));
}

export interface FoundFiles {
  /** The files of the project. */
  readonly names: readonly string[];
  /** Files that wait to take the place of the one with this name. */
  readonly waiting: readonly string[];
}

/** Goes through ".platform" or through a backup of it. */
export async function findFiles(disk: Disk, root: string): Promise<FoundFiles> {
  const names: string[] = [];
  const waiting: string[] = [];
  const visit = async (folder: string): Promise<void> => {
    for (const entry of await disk.list(placeOf(root, folder))) {
      const name = path.posix.join(folder, entry.name);
      if (isForeign(name) || name === LOCAL_FOLDER || name === PENDING_FILE) continue;
      if (entry.isFolder) await visit(name);
      else if (name.endsWith(NEXT)) waiting.push(name.slice(0, -NEXT.length));
      else names.push(name);
    }
  };
  await visit('');
  return { names: names.sort(), waiting: waiting.sort() };
}

/** The folders these files stand in, seen from ".platform". */
export function foldersOf(names: Iterable<string>): string[] {
  return [...new Set([...names].map((name) => path.posix.dirname(name)))].sort();
}
