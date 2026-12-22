import type { GraphLayerDef } from '@platform/extension-api/ui';

/** The layer "Requirements" of the system graph. The view stores it under this id. */
export const requirementsLayer: GraphLayerDef = {
  id: 'requirements',
  title: { key: 'page.requirements' },
  types: ['requirement'],
  relations: ['satisfies', 'derives-from', 'depends-on', 'relates-to'],
  order: 2,
};
