// The module "resources": files and references to what lies elsewhere.
// May run in the user interface: it only reads.

import type { ModuleModel } from '@platform/extension-api/model';
import { rules } from './rules.ts';
import { artifactType, hasFile } from './schema.ts';

export { faultyFields, isAddress, isHash, kindOf, type ArtifactKind } from './artifact.ts';
export { standardFolder, suggestedRole, type FileRole, type StandardFolder } from './file-types.ts';
export { FILES_FOLDER, folderOfPath, nameOfPath, pathFault, type PathFault } from './paths.ts';
export { ARTIFACT } from './schema.ts';

export const resourcesModel: ModuleModel = {
  id: 'resources',
  kind: 'core',
  requires: ['kernel', 'architecture'],
  types: [artifactType],
  relations: [hasFile],
  rules,
};
