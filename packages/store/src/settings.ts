// The settings of the application. The store only knows its own: the projects
// the user has taken off the list. Everything else in the file stays.

import path from 'node:path';
import { replaceFile, type Disk } from './disk.ts';
import { jsonFile, parseRecord } from './json.ts';

const SETTINGS_FILE = 'settings.json';
const UNLISTED = 'unlistedProjects';

export async function readUnlisted(disk: Disk, dataFolder: string): Promise<ReadonlySet<string>> {
  const settings = parseRecord(await disk.read(path.join(dataFolder, SETTINGS_FILE)));
  const ids = settings[UNLISTED];
  return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
}

export async function writeUnlisted(
  disk: Disk,
  dataFolder: string,
  ids: ReadonlySet<string>,
): Promise<void> {
  const file = path.join(dataFolder, SETTINGS_FILE);
  const settings = parseRecord(await disk.read(file));
  await replaceFile(disk, file, jsonFile({ ...settings, [UNLISTED]: [...ids].sort() }));
}
