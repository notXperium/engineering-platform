// Commands of the module "resources" and its step between format versions.
// Runs in the service only, never in the user interface.

import type { ModuleEngine } from '@platform/extension-api/engine';
import {
  addReference,
  register,
  relink,
  updateFromDisk,
  updateReference,
} from './artifact-commands.ts';
import { filesComeIn } from './migration.ts';

export type { ResourcesConstraint, ResourcesInput } from './artifact-commands.ts';

export const resourcesEngine: ModuleEngine = {
  id: 'resources',
  commands: [addReference, updateReference, register, relink, updateFromDisk],
  migrations: [filesComeIn],
};
