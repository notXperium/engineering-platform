// Types, relations, rules and queries of the module "architecture".
// May run in the user interface: it only reads.

import type { ModuleModel } from '@platform/extension-api/model';
import { interfaceEndsRule } from './interface-ends.ts';
import { metrics, relations, types } from './schema.ts';
import { unplacedElements, unplacedElementsRule } from './structure.ts';

export { endsOf, MIN_ENDS } from './interface-ends.ts';
export { unplacedElements } from './structure.ts';

export const architectureModel: ModuleModel = {
  id: 'architecture',
  kind: 'core',
  requires: ['kernel'],
  types,
  relations,
  metrics,
  rules: [interfaceEndsRule, unplacedElementsRule],
  queries: [unplacedElements],
};
