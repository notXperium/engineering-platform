// The system: elements, what they do and how they are connected
// (01-datenschema.md, sections 7 and 8).

import type { MetricDef, RelationDef, TypeDef } from '@platform/core/model';

const module = 'architecture';

export const ELEMENT = 'element';
export const INTERFACE = 'interface';
/** From an interface to the element at one of its ends. */
export const CONNECTS = 'connects';

export const types: readonly TypeDef[] = [
  {
    id: ELEMENT,
    module,
    file: 'elements',
    keyPrefix: 'EL',
    linkable: true,
    props: {
      label: { type: 'string', max: 40 },
      disciplines: {
        type: 'list',
        of: { type: 'enum', values: ['electronics', 'mechanical', 'software'] },
        set: true,
      },
      phase: { type: 'phase' },
      quantity: { type: 'integer', min: 1, default: 1 },
      manufacturer: { type: 'string', max: 120 },
      model: { type: 'string', max: 120 },
      partNumber: { type: 'string', max: 120 },
      metrics: { type: 'map', keys: 'metric', of: { type: 'quantity' } },
    },
  },
  { id: 'function', module, file: 'functions', keyPrefix: 'FN', linkable: true, props: {} },
  {
    id: INTERFACE,
    module,
    file: 'interfaces',
    keyPrefix: 'IF',
    linkable: true,
    props: {
      kind: { type: 'enum', values: ['mechanical', 'electrical', 'data', 'power'] },
      spec: { type: 'string', max: 120 },
    },
  },
];

export const relations: readonly RelationDef[] = [
  {
    id: 'contains',
    module,
    from: [ELEMENT],
    to: [ELEMENT],
    props: {},
    maxIn: 1,
    acyclic: true,
  },
  { id: 'realizes', module, from: [ELEMENT], to: ['function'], props: {} },
  {
    id: CONNECTS,
    module,
    from: [INTERFACE],
    to: [ELEMENT],
    props: { port: { type: 'string', max: 60 }, role: { type: 'string', max: 30 } },
  },
  { id: 'runs-on', module, from: [ELEMENT], to: [ELEMENT], props: {}, acyclic: true },
];

/** The unit of the cost is the currency of the project, whatever stands here. */
export const metrics: readonly MetricDef[] = [
  { id: 'mass', units: { g: 1, kg: 1000, mg: 0.001 }, aggregate: 'sum' },
  { id: 'power', units: { W: 1, mW: 0.001 }, aggregate: 'sum' },
  { id: 'cost', units: { EUR: 1 }, aggregate: 'sum' },
];
