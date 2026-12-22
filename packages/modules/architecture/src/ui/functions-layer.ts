import type { GraphLayerDef } from '@platform/extension-api/ui';

/** The layer "Functions" of the system graph. The view stores it under this id. */
export const functionsLayer: GraphLayerDef = {
  id: 'functions',
  title: { key: 'page.functions' },
  types: ['function'],
  relations: ['realizes', 'depends-on', 'relates-to'],
  order: 1,
};
