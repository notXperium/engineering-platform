import { referenceSchema } from '@platform/testing';
import { describeStoreContract, type StorePlace } from '@platform/testing/store-contract';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

const makePlace = async (): Promise<StorePlace> => {
  const folder = await newFolder();
  return {
    folder,
    disk: nodeDisk,
    start: (options) =>
      createProjectStore({ folder, format: currentFormat(referenceSchema), ...options }),
  };
};

describeStoreContract('on the disk', makePlace, ON_REAL_DISK);
