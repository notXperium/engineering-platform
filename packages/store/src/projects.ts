// Finds the projects by looking through the folder "projects". There is no
// list of them anywhere else (06-speicher.md, section 1).

import path from 'node:path';
import {
  isId,
  PROJECT_FILE,
  readFormatVersion,
  SCHEMA_FILE,
  type JsonObject,
} from '@platform/core/model';
import type { ListProblem } from '@platform/core/ports';
import { findState } from './atomic-write.ts';
import type { Disk } from './disk.ts';
import type { ProjectFormat } from './format.ts';
import { MODEL_FOLDER, placeOf } from './model-files.ts';
import { isReached } from './own-files.ts';
import { failureProblem, ifPossible, linkProblem, plainProblem } from './problems.ts';
import { decodeText } from './utf8.ts';

export interface FoundProject {
  /** See ProjectEntry. */
  readonly id: string;
  readonly name: string;
  readonly formatVersion?: number;
  /** An older format is no problem: opening brings it up to date. */
  readonly problem?: ListProblem;
  readonly folder: string;
  /** The folder ".platform" in it. */
  readonly root: string;
}

/** The last characters of the id end the name of the folder. */
const ID_CHARACTERS = 6;
const TITLE_CHARACTERS = 24;

/** The folder keeps this name for good, also if the project gets another title. */
export function folderNameFor(title: string, id: string): string {
  const short = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-/, '')
    .slice(0, TITLE_CHARACTERS)
    .replace(/-$/, '');
  return `${short || 'project'}-${id.slice(-ID_CHARACTERS)}`;
}

/** true for the names that folderNameFor gives, not for "Copy of ..." and the like. */
function isNamedAfter(folderName: string, id: string): boolean {
  const end = `-${id.slice(-ID_CHARACTERS)}`;
  return folderName.endsWith(end) && /^[a-z0-9-]+$/.test(folderName.slice(0, -end.length));
}

export interface ProjectFolders {
  readonly projects: string;
  readonly backups: string;
}

export async function findProjects(
  disk: Disk,
  folders: ProjectFolders,
  format: ProjectFormat,
): Promise<FoundProject[]> {
  const names = await foldersIn(disk, folders.projects);
  const areOwn = await ifPossible(async () => !(await disk.isLink(folders.backups)));
  const idsWithBackups = areOwn ? await foldersIn(disk, folders.backups) : [];
  const found = await Promise.all(
    names.map(async (folderName) => {
      const folder = path.join(folders.projects, folderName);
      const { id: idInFile, ...project } = await look(disk, folder, format);
      // Without a readable project.json, the backups know the whole id.
      const candidates = idsWithBackups.filter((id) => isId(id) && isNamedAfter(folderName, id));
      const id = idInFile ?? (candidates.length === 1 ? candidates[0] : undefined);
      return { ...project, id: id ?? folderName, name: project.name ?? folderName, folder };
    }),
  );
  // Somebody has copied a folder: the one with the name the store gave it counts.
  const owners = new Map<string, FoundProject>();
  for (const project of found) {
    const owner = owners.get(project.id);
    const hasRightName = isNamedAfter(path.basename(project.folder), project.id);
    if (!owner || (hasRightName && !isNamedAfter(path.basename(owner.folder), project.id))) {
      owners.set(project.id, project);
    }
  }
  return found.map((project) =>
    owners.get(project.id) === project
      ? project
      : {
          ...project,
          id: path.basename(project.folder),
          problem: plainProblem('duplicate-project'),
        },
  );
}

/** Folders that begin with a dot are not finished yet or belong to somebody else. */
async function foldersIn(disk: Disk, folder: string): Promise<string[]> {
  // The list of projects never fails as a whole.
  const entries = (await ifPossible(() => disk.list(folder))) ?? [];
  return entries
    .filter(({ name, isFolder }) => isFolder && !name.startsWith('.'))
    .map(({ name }) => name)
    .sort();
}

type Look = Omit<FoundProject, 'id' | 'name' | 'folder'> & {
  readonly id?: string;
  readonly name?: string;
};

/** Where a link keeps the project shut, its own files still tell which one it is. */
async function findPlaces(
  disk: Disk,
  root: string,
): Promise<{ readonly places: ReadonlyMap<string, string>; readonly linked?: ListProblem }> {
  try {
    return { places: (await findState(disk, root)).places };
  } catch (error) {
    const linked = linkProblem(error);
    if (!linked) throw error;
    const names = (await isReached(disk, root)) ? [PROJECT_FILE, SCHEMA_FILE] : [];
    return { places: new Map(names.map((name) => [name, placeOf(root, name)])), linked };
  }
}

async function look(disk: Disk, folder: string, format: ProjectFormat): Promise<Look> {
  const root = path.join(folder, MODEL_FOLDER);
  try {
    const { places, linked } = await findPlaces(disk, root);
    const files: Record<string, string> = {};
    for (const name of [PROJECT_FILE, SCHEMA_FILE]) {
      const place = places.get(name);
      const bytes = place === undefined ? undefined : await disk.read(place);
      if (bytes) files[name] = decodeText(bytes);
    }
    const version = readFormatVersion(files);
    // Without the data files this only judges the two others.
    const read = format.read(files);
    const unread = read.ok || read.problem.code === 'older-format' ? undefined : read.problem;
    const problem = linked ?? unread;
    return {
      root,
      ...(version.ok && { formatVersion: version.version, ...idAndName(version.content) }),
      ...(problem && { problem }),
    };
  } catch (error) {
    return { root, problem: failureProblem(error) };
  }
}

function idAndName({ id, title }: JsonObject): { readonly id?: string; readonly name?: string } {
  return { ...(isId(id) && { id }), ...(typeof title === 'string' && title && { name: title }) };
}
