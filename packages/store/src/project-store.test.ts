import { mkdtemp, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { referenceSchema } from '@platform/testing';
import { describeStoreContract } from '@platform/testing/store-contract';
import { afterEach } from 'vitest';
import { nodeDisk } from './node-disk.ts';
import { createProjectStore, currentFormat } from './index.ts';

const folders: string[] = [];
afterEach(async () => {
  for (const folder of folders.splice(0))
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
});

describeStoreContract('on the disk', async () => {
  const folder = await mkdtemp(path.join(await realpath(tmpdir()), 'store-'));
  folders.push(folder);
  return {
    folder,
    disk: nodeDisk,
    start: (options) =>
      createProjectStore({ folder, format: currentFormat(referenceSchema), ...options }),
  };
});
