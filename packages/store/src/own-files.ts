// What belongs to a project itself. A project can come from anybody, with links
// in it that lead to other places of this computer. Such a place is somebody
// else's: nothing is read, written, made or removed there. So the folders and
// the files of a project have to be real ones, or the project does not open.

import path from 'node:path';
import { linkError, type Disk } from './disk.ts';
import {
  DATA_FOLDER,
  findFiles,
  isProjectFile,
  LOCAL_FOLDER,
  type FoundFiles,
} from './model-files.ts';
import { linkProblem, refuse } from './problems.ts';

/** The folder of the project and ".platform" in it, in the order of the way. */
const wayTo = (root: string): readonly string[] => [path.dirname(root), root];

/** One after the other: behind a link, the next one would be a folder somewhere else. */
async function hasLink(disk: Disk, places: readonly string[]): Promise<boolean> {
  for (const place of places) if (await disk.isLink(place)) return true;
  return false;
}

/** "root" is the folder ".platform" of a project, or a backup of it. */
export function isReached(disk: Disk, root: string): Promise<boolean> {
  return hasLink(disk, wayTo(root)).then((isLinked) => !isLinked);
}

/** true if nothing on the way to the folder "local" leads elsewhere. */
export function isLocalReached(disk: Disk, localFolder: string): Promise<boolean> {
  const way = [...wayTo(path.dirname(localFolder)), localFolder];
  return hasLink(disk, way).then((isLinked) => !isLinked);
}

export async function requireOwnFolders(disk: Disk, root: string): Promise<void> {
  const inside = [LOCAL_FOLDER, DATA_FOLDER].map((name) => path.join(root, name));
  if (await hasLink(disk, [...wayTo(root), ...inside])) refuse('linked-folder');
}

/** Without such a file the project would open with less in it, and nobody would know why. */
async function requireOwnFiles(disk: Disk, root: string): Promise<void> {
  const names = [
    ...(await disk.links(root)),
    ...(await disk.links(path.join(root, DATA_FOLDER))).map((name) => `${DATA_FOLDER}/${name}`),
  ];
  if (names.some(isProjectFile)) refuse('linked-file');
}

/** Every look at the files of a project or of a backup begins here. */
export async function findOwnFiles(disk: Disk, root: string): Promise<FoundFiles> {
  await requireOwnFolders(disk, root);
  await requireOwnFiles(disk, root);
  return findFiles(disk, root);
}

/** undefined if a folder or a file of the project is a link. */
export async function unlessLinked<T>(action: Promise<T>): Promise<T | undefined> {
  try {
    return await action;
  } catch (error) {
    if (!linkProblem(error)) throw error;
    return undefined;
  }
}

/** The folders of the backups belong to the application, and no project is to blame. */
export async function requireNoLink(disk: Disk, ...folders: readonly string[]): Promise<void> {
  if (await hasLink(disk, folders)) throw linkError();
}
