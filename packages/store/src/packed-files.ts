// The files of a project for the diagnostics file, which the user gives to
// somebody else (04-code-aufbau.md, section 8). So only what is the project's
// own may be among them, and nothing that a link brings in.

import path from 'node:path';
import type { Disk } from './disk.ts';
import { LOCAL_FOLDER, MODEL_FOLDER } from './model-files.ts';
import { nodeDisk } from './node-disk.ts';
import { isReached } from './own-files.ts';

export interface OwnFile {
  /** From ".platform" on, with "/" on every system: "data/elements.jsonl". */
  readonly name: string;
  /** Fails if the file is gone by now, or a link has taken its place. */
  read(): Promise<Uint8Array>;
}

/**
 * Every file in ".platform" but for "local", also those the store does not know.
 * None if the folder is a link. Fails if there is no such folder.
 */
export async function ownFiles(folder: string, disk: Disk = nodeDisk): Promise<readonly OwnFile[]> {
  const root = path.join(folder, MODEL_FOLDER);
  if (!(await isReached(disk, root))) return [];
  if (!(await disk.identify(root))) return missing();
  const found: OwnFile[] = [];
  const visit = async (above: string): Promise<void> => {
    for (const entry of await disk.list(path.join(root, above))) {
      const name = above + entry.name;
      if (name === LOCAL_FOLDER) continue;
      if (entry.isFolder) await visit(`${name}/`);
      else
        found.push({
          name,
          read: async () => (await disk.read(path.join(root, name))) ?? missing(),
        });
    }
  };
  await visit('');
  return found;
}

/** It names no folder of the user. */
function missing(): never {
  throw Object.assign(new Error('No such file'), { code: 'ENOENT' });
}
