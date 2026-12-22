import { MemoryDisk } from './memory-disk.ts';
import { createMemoryStore, memoryFolder } from './memory-store.ts';
import { describeStoreContract } from './store-contract.ts';

describeStoreContract('in memory', () => {
  const disk = new MemoryDisk();
  return Promise.resolve({
    folder: memoryFolder,
    disk,
    start: (options) => createMemoryStore({ ...options, disk }),
  });
});
