// Which files make up a project: everything in its folder ".platform" except
// what belongs to this computer or to a write that is under way.

import path from 'node:path';
import { dataFileName, PROJECT_FILE, SCHEMA_FILE } from '@platform/core/model';
import type { Disk } from './disk.ts';

/** The folder of the application inside the folder of a project. */
export const MODEL_FOLDER = '.platform';
/** The folder of the data files in it (01-datenschema.md, section 2). */
export const DATA_FOLDER = 'data';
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

/** Windows takes these for devices, whatever ending they have. */
export function isReservedName(name: string): boolean {
  return /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(name);
}

/** true for the names the format knows: project.json, schema.json and the data files. */
export function isProjectFile(name: string): boolean {
  if (name === PROJECT_FILE || name === SCHEMA_FILE) return true;
  const dataFile = dataFileName(name);
  // On Windows a backslash leads into another folder, and a colon into a hidden part of a file.
  return dataFile !== undefined && /^[a-z0-9_-]+$/i.test(dataFile) && !isReservedName(dataFile);
}

/** The place of a file of the project on the disk. Names have "/" on every system. */
export function placeOf(root: string, name: string): string {
  const place = path.join(root, ...name.split('/'));
  // Whatever the name says and wherever it comes from.
  if (place !== root && !place.startsWith(root + path.sep)) {
    throw new Error('The name of a file leads out of the folder of the project');
  }
  return place;
}

export interface FoundFiles {
  /** The files of the project. */
  readonly names: readonly string[];
  /** Files that wait to take the place of the one with this name. */
  readonly waiting: readonly string[];
  /** All the folders, "." included. */
  readonly folders: readonly string[];
}

/** Goes through ".platform" or through a backup of it. Only "findOwnFiles" calls it. */
export async function findFiles(disk: Disk, root: string): Promise<FoundFiles> {
  const names: string[] = [];
  const waiting: string[] = [];
  const folders: string[] = [];
  const visit = async (folder: string): Promise<void> => {
    folders.push(folder);
    for (const entry of await disk.list(placeOf(root, folder))) {
      const name = path.posix.join(folder, entry.name);
      if (isForeign(name) || name === LOCAL_FOLDER || name === PENDING_FILE) continue;
      if (entry.isFolder) await visit(name);
      else if (name.endsWith(NEXT)) waiting.push(name.slice(0, -NEXT.length));
      else names.push(name);
    }
  };
  await visit('.');
  return { names: names.sort(), waiting: waiting.sort(), folders };
}

/** The folders these files stand in, seen from ".platform". */
export function foldersOf(names: Iterable<string>): string[] {
  return [...new Set([...names].map((name) => path.posix.dirname(name)))].sort();
}
