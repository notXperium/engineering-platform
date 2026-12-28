// Commands of the module "requirements".
// Runs in the service only, never in the user interface.

import type { ModuleEngine } from '@platform/extension-api/engine';
import { deriveRequirement } from './requirement-commands.ts';

export const requirementsEngine: ModuleEngine = {
  id: 'requirements',
  commands: [deriveRequirement],
};
