// The module "resources": files and references to what lies elsewhere.
// May run in the user interface: it only reads.

import type { ModuleModel } from '@platform/extension-api/model';
import { rules } from './rules.ts';
import { artifactType, hasFile } from './schema.ts';

export { faultyFields, isAddress, isHash, kindOf, type ArtifactKind } from './artifact.ts';
export type { Pool } from './candidates.ts';
export { afterRegistering, chooseFile, rejectFiles, type Answered } from './answers.ts';
export {
  fileFindings,
  fileStatus,
  scanningStatus,
  type FileStatus,
  type StatusSurroundings,
  type UnclearFile,
} from './file-status.ts';
export { standardFolder, suggestedRole, type FileRole, type StandardFolder } from './file-types.ts';
export {
  emptyMemory,
  forgetDeleted,
  knownFiles,
  type FilesMemory,
  type FoundFile,
  type KnownFile,
  type LastSeen,
  type RejectedFile,
} from './files.ts';
export {
  endingOfPath,
  FILES_FOLDER,
  folderOfPath,
  nameOfPath,
  pathFault,
  type PathFault,
} from './paths.ts';
export {
  reconcile,
  type Candidate,
  type ComparedFile,
  type Doubt,
  type FileState,
  type InternalCall,
  type LateEntry,
  type Question,
  type QuestionKind,
  type Reconciled,
  type UnregisteredFile,
} from './reconcile.ts';
export { ARTIFACT } from './schema.ts';

export const resourcesModel: ModuleModel = {
  id: 'resources',
  kind: 'core',
  requires: ['kernel', 'architecture'],
  types: [artifactType],
  relations: [hasFile],
  rules,
};
