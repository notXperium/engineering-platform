// Types, relations and rules of the module "kernel".
// May run in the user interface: it only reads.

import type { ModuleModel } from '@platform/extension-api/model';
import { rules } from './rules.ts';
import { relations, types } from './schema.ts';

export { defaultPhaseIds } from './phases.ts';

export const kernelModel: ModuleModel = { id: 'kernel', kind: 'kernel', types, relations, rules };
