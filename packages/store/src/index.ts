// Reading and writing the data files, atomically (AP5). The service uses
// createProjectStore() and never touches a file itself.
export { dataFolder, type Computer } from './data-folder.ts';
export { currentFormat, type ProjectFormat } from './format.ts';
export { createProjectStore, type StoreOptions } from './project-store.ts';
// For stores that keep everything in memory and for tests that interrupt the work.
export type { Disk, DiskEntry, FolderIdentity, Pause, SurveyedEntry } from './disk.ts';
export type { Processes } from './processes.ts';
