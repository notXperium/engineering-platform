import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll } from 'vitest';

/**
 * Gives a new, empty folder with each call. All of them go when the tests of
 * the file are done. No test writes into the real data folder.
 */
export function temporaryFolders(): () => Promise<string> {
  const folders: string[] = [];
  afterAll(async () => {
    for (const folder of folders) {
      await rm(folder, { recursive: true, force: true, maxRetries: 5 });
    }
  });
  return async () => {
    const folder = await mkdtemp(path.join(await realpath(tmpdir()), 'store-'));
    folders.push(folder);
    return folder;
  };
}
