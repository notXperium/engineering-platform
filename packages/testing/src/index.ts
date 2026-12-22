// Helpers for tests: fixed clock, fixed identifiers, storage in memory,
// sample projects (AP2, AP5).
export { arbitraryGraph, arbitraryJson } from './arbitrary-project.ts';
export { createChannelPair } from './channel-pair.ts';
export { CommandBench, openProject, type CommandBenchOptions } from './command-bench.ts';
export { createFixedClock, createFixedIds, fixedId, type FixedClock } from './fixed-ports.ts';
export { createLargeProject, hasOnlyValidLinks, type LargeProjectSize } from './large-project.ts';
export { referenceContributions, referenceSchema } from './comparison-schema.ts';
export {
  brokenProjectNames,
  edgeCasesFolder,
  loadBrokenProject,
  loadEdgeCases,
  loadProjectFiles,
  loadSampleProject,
  sampleProjectFolder,
} from './sample-projects.ts';
export { createStandInService } from './stand-in-service.ts';
export type { StandInService, StandInServiceOptions } from './stand-in-service.ts';
export type { StandInBackup, StandInProject } from './stand-in-projects.ts';
export { textRefs } from './text-refs.ts';
