// Helpers for tests: fixed clock, fixed identifiers, storage in memory,
// sample projects (AP2, AP5).
export { arbitraryGraph, arbitraryJson } from './arbitrary-project.ts';
export { createChannelPair } from './channel-pair.ts';
export { differencesBetween, type ComparisonOptions } from './compare-projects.ts';
export { CommandBench, openProject, type CommandBenchOptions } from './command-bench.ts';
export {
  FilesComputer,
  filesInMemory,
  type FilesComputerOptions,
  type FilesOnComputer,
} from './files-computer.ts';
export { createFixedClock, createFixedIds, fixedId, type FixedClock } from './fixed-ports.ts';
export { createGraphProject, type GraphProjectSize } from './graph-project.ts';
export { createLargeProject, hasOnlyValidLinks, type LargeProjectSize } from './large-project.ts';
export { referenceContributions, referenceSchema } from './comparison-schema.ts';
export {
  brokenProjectNames,
  edgeCasesFolder,
  loadBrokenProject,
  loadEdgeCases,
  loadMigration,
  loadProjectFiles,
  loadSampleFiles,
  loadSampleProject,
  loadSampleWithoutFiles,
  sampleProjectFolder,
  type MigratedProject,
} from './sample-projects.ts';
export {
  Interrupted,
  interruptDisk,
  type InterruptedDisk,
  type Interruption,
} from './interrupted-disk.ts';
export { createFailingDisk, type FailingDisk, type FailingDiskOptions } from './failing-disk.ts';
export {
  createManyFiles,
  withMoved,
  withSavedAndNew,
  type KnownSampleFile,
  type ManyFiles,
} from './many-files.ts';
export {
  hashOfContent,
  ImaginaryDisk,
  type FileLine,
  type FileOnDisk,
  type ImaginaryDiskOptions,
} from './imaginary-disk.ts';
export { MemoryDisk, systemError } from './memory-disk.ts';
export { createMemoryFiles, INDEX_FILE } from './memory-files.ts';
export {
  createMemoryStore,
  fixedProcesses,
  memoryFolder,
  type MemoryStoreOptions,
} from './memory-store.ts';
export { placeNames } from './place-names.ts';
export { sampleFormat, sampleMigration } from './sample-migration.ts';
export type { SourceFile, StandInFiles } from './stand-in-files.ts';
export { createStandInService } from './stand-in-service.ts';
export type { StandInService, StandInServiceOptions } from './stand-in-service.ts';
export type { StandInBackup, StandInProject } from './stand-in-projects.ts';
export { ProtocolClient, type Answer } from './protocol-client.ts';
export { buildSampleProject, sampleWith } from './sample-over-protocol.ts';
export {
  ManualTimer,
  TestComputer,
  type PackedTestFile,
  type TestComputerOptions,
} from './test-computer.ts';
export { serviceTextRefs, textRefs } from './text-refs.ts';
