import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll } from 'vitest';

/**
 * For tests that work on the real disk. On Windows each step takes some
 * milliseconds, a test can have a thousand of them, and now and then the
 * computer stands still for seconds. The limit is there for a test that hangs;
 * how fast the store is stands in measure-store.ts.
 */
export const ON_REAL_DISK = { timeout: 60_000 };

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
  }, ON_REAL_DISK.timeout);
  return async () => {
    const folder = await mkdtemp(path.join(await realpath(tmpdir()), 'store-'));
    folders.push(folder);
    return folder;
  };
}
