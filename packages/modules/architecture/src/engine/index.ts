// Commands of the module "architecture".
// Runs in the service only, never in the user interface.

import type { ModuleEngine } from '@platform/extension-api/engine';
import { createElement, deleteElement, moveElement } from './element-commands.ts';
import { connectElements } from './interface-commands.ts';

export type { ArchitectureConstraint } from './elements.ts';

export const architectureEngine: ModuleEngine = {
  id: 'architecture',
  commands: [createElement, moveElement, deleteElement, connectElements],
};
