// The settings of the application. The store only knows its own: the projects
// the user has taken off the list, and the folder of the projects. Everything
// else in the file stays.

import path from 'node:path';
import { replaceFile, type Disk } from './disk.ts';
import { jsonFile, parseRecord } from './json.ts';
import { requireNoLink } from './own-files.ts';

const SETTINGS_FILE = 'settings.json';
const UNLISTED = 'unlistedProjects';
/** The main process reads this one as well (06-speicher.md, section 1). */
const PROJECTS_FOLDER = 'projectsFolder';

/**
 * Fails if the file is a link: it is not followed, and without what the user has
 * set there his projects would seem to be gone, and the next setting would be the
 * only one in the file.
 */
async function readSettings(
  disk: Disk,
  dataFolder: string,
): Promise<Readonly<Record<string, unknown>>> {
  const file = path.join(dataFolder, SETTINGS_FILE);
  const content = await disk.read(file);
  if (!content) await requireNoLink(disk, file);
  return parseRecord(content);
}

/** undefined takes the setting out. */
async function writeSetting(
  disk: Disk,
  dataFolder: string,
  name: string,
  value: unknown,
): Promise<void> {
  const settings = await readSettings(disk, dataFolder);
  const file = path.join(dataFolder, SETTINGS_FILE);
  await replaceFile(disk, file, jsonFile({ ...settings, [name]: value }));
}

export async function readUnlisted(disk: Disk, dataFolder: string): Promise<ReadonlySet<string>> {
  const ids = (await readSettings(disk, dataFolder))[UNLISTED];
  return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
}

export async function writeUnlisted(
  disk: Disk,
  dataFolder: string,
  ids: ReadonlySet<string>,
): Promise<void> {
  await writeSetting(disk, dataFolder, UNLISTED, [...ids].sort());
}

/** The folder the user has chosen. undefined if there is no path, and the usual one counts. */
export async function readProjectsFolder(
  disk: Disk,
  dataFolder: string,
): Promise<string | undefined> {
  const folder = (await readSettings(disk, dataFolder))[PROJECTS_FOLDER];
  // What a path means that begins nowhere depends on how the application was started.
  return typeof folder === 'string' && path.isAbsolute(folder) ? path.resolve(folder) : undefined;
}

export async function writeProjectsFolder(
  disk: Disk,
  dataFolder: string,
  folder: string | undefined,
): Promise<void> {
  await writeSetting(disk, dataFolder, PROJECTS_FOLDER, folder);
}
