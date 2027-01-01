// Types and relations that every project has (01-datenschema.md, sections 7 and 8).

import type { PropDef, RelationDef, TypeDef } from '@platform/core/model';

const module = 'kernel';

const place: PropDef = {
  type: 'object',
  fields: {
    x: { type: 'integer', required: true },
    y: { type: 'integer', required: true },
    w: { type: 'integer', min: 1 },
    h: { type: 'integer', min: 1 },
    collapsed: { type: 'boolean' },
  },
};

/** Path of a field: "props.priority". */
const field: PropDef = { type: 'string', required: true };

const objects = (fields: Readonly<Record<string, PropDef>>): PropDef => ({
  type: 'list',
  of: { type: 'object', fields },
});

const choices = (...values: readonly string[]): PropDef => ({
  type: 'list',
  of: { type: 'enum', values },
  set: true,
});

export const types: readonly TypeDef[] = [
  {
    id: 'note',
    module,
    file: 'notes',
    linkable: true,
    props: { date: { type: 'datetime', required: true, default: 'now' } },
  },
  {
    id: 'view',
    module,
    file: 'views',
    linkable: false,
    props: {
      kind: { type: 'enum', values: ['graph', 'table'], required: true },
      // Of a graph
      scope: { type: 'ref', to: ['element'] },
      nodes: { type: 'map', keys: 'id', of: place },
      layers: choices('functions', 'requirements', 'files'),
      relations: { type: 'list', of: { type: 'string' }, set: true },
      disciplines: choices('electronics', 'mechanical', 'software'),
      // Of a table
      target: { type: 'string' },
      columns: objects({ field, width: { type: 'integer', min: 1 } }),
      sort: objects({ field, dir: { type: 'enum', values: ['asc', 'desc'], required: true } }),
      filter: objects({
        field,
        op: {
          type: 'enum',
          values: ['eq', 'ne', 'contains', 'empty', 'not-empty'],
          required: true,
        },
        value: { type: 'string' },
      }),
      group: { type: 'string' },
    },
  },
  { id: 'variant', module, file: 'variants', linkable: false, props: {} },
];

export const relations: readonly RelationDef[] = [
  { id: 'depends-on', module, from: 'any', to: 'any', props: {} },
  { id: 'relates-to', module, from: 'any', to: 'any', props: {}, symmetric: true },
  { id: 'concerns', module, from: ['note'], to: 'all', props: {} },
];
