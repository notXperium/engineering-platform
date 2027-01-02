import { describeFilesContract } from '@platform/testing/files-contract';
import { createFilesOnDisk } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { watchFolder } from './folder-watch.ts';
import { createWorkFiles } from './index.ts';

const newFolder = temporaryFolders();

// The same tests as for the stand-in in memory (05-teststrategie.md, T5).
describeFilesContract(
  'on the disk of this computer',
  () => createFilesOnDisk(newFolder, watchFolder, createWorkFiles),
  ON_REAL_DISK,
);
