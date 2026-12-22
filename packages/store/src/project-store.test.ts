import { referenceSchema } from '@platform/testing';
import { describeStoreContract } from '@platform/testing/store-contract';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

describeStoreContract('on the disk', async () => {
  const folder = await newFolder();
  return {
    folder,
    disk: nodeDisk,
    start: (options) =>
      createProjectStore({ folder, format: currentFormat(referenceSchema), ...options }),
  };
});
