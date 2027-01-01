// Referenzschema der Formatversion 2 (Stufe 0, ergaenzt mit v0.1b).
// Feldgenau fuer alles, was v0.1b und das Beispielprojekt brauchen.
// Das Schema ist ein reines Datenobjekt ("Schema als Daten"). Die Pruefregeln
// in validate.ts werden daraus zur Laufzeit erzeugt.
// Beschreibung in Worten: docs/architecture/01-datenschema.md

export const FORMAT_VERSION = 2;

interface PropBase {
  required?: boolean;
  hidden?: boolean; // die Oberflaeche zeigt die Eigenschaft nirgends
}

export type PropDef = PropBase & (
  | { type: 'string'; max?: number }
  | { type: 'text' }
  | { type: 'integer'; min?: number; default?: number; format?: 'bytes' } // 'bytes': die Oberflaeche zeigt die Zahl als Groesse
  | { type: 'number' }
  | { type: 'boolean' }
  | { type: 'date' }
  | { type: 'datetime'; default?: 'now' } // 'now': object.create setzt den aktuellen Zeitpunkt
  | { type: 'enum'; values: readonly string[] }
  | { type: 'ref'; to: readonly string[] }
  | { type: 'phase' }
  | { type: 'quantity' }
  | { type: 'list'; of: PropDef; set?: boolean }
  | { type: 'map'; keys: 'id' | 'metric' | 'string'; of: PropDef }
  | { type: 'object'; fields: Record<string, PropDef> }
);

export interface TypeDef {
  id: string;
  module: string;
  file: string; // Dateiname ohne Endung in .platform/data/
  keyPrefix?: string;
  statuses?: readonly string[]; // erster Wert = Status beim Anlegen
  linkable: boolean; // darf Ende von "beliebig"-Beziehungen sein
  managed?: readonly string[]; // Felder, die nur die Befehle des Moduls setzen: 'title', 'props.path'
  props: Record<string, PropDef>;
}

export interface RelationDef {
  id: string;
  module: string;
  // 'any': jeder Typ mit linkable. 'all': jeder Objekttyp, auch view und variant.
  from: readonly string[] | 'any' | 'all';
  to: readonly string[] | 'any' | 'all';
  props: Record<string, PropDef>;
  maxIn?: number; // hoechstens so viele eingehende Verknuepfungen dieses Typs je Ziel
  acyclic?: boolean;
  symmetric?: boolean;
}

export interface MetricDef {
  id: string;
  units: Record<string, number>; // Einheit -> Faktor zur Grundeinheit
  aggregate: 'sum' | 'none';
}

export const DISCIPLINES = ['electronics', 'mechanical', 'software'] as const;
export const GRAPH_LAYERS = ['functions', 'requirements', 'files'] as const;
export const DEFAULT_PHASES = [
  { id: 'ideation', title: 'Ideation' },
  { id: 'concept', title: 'Concept' },
  { id: 'preliminary-design', title: 'Preliminary Design' },
  { id: 'detailed-design', title: 'Detailed Design' },
  { id: 'implementation', title: 'Implementation' },
  { id: 'integration', title: 'Integration' },
  { id: 'verification-validation', title: 'Verification & Validation' },
  { id: 'release', title: 'Release' },
  { id: 'maintenance', title: 'Maintenance' },
] as const;

export const METRICS: readonly MetricDef[] = [
  { id: 'mass', units: { g: 1, kg: 1000, mg: 0.001 }, aggregate: 'sum' },
  { id: 'power', units: { W: 1, mW: 0.001 }, aggregate: 'sum' },
  // Cost is stated in the currency of the project (project.json "currency", default EUR).
  // validate.ts accepts exactly that currency as the unit.
  { id: 'cost', units: { EUR: 1 }, aggregate: 'sum' },
];

const nodeLayout: PropDef = {
  type: 'object',
  fields: {
    x: { type: 'integer', required: true },
    y: { type: 'integer', required: true },
    w: { type: 'integer', min: 1 },
    h: { type: 'integer', min: 1 },
    collapsed: { type: 'boolean' },
  },
};

export const TYPES: readonly TypeDef[] = [
  {
    id: 'element',
    module: 'architecture',
    file: 'elements',
    keyPrefix: 'EL',
    linkable: true,
    props: {
      label: { type: 'string', max: 40 },
      disciplines: { type: 'list', of: { type: 'enum', values: DISCIPLINES }, set: true },
      phase: { type: 'phase' },
      quantity: { type: 'integer', min: 1, default: 1 },
      manufacturer: { type: 'string', max: 120 },
      model: { type: 'string', max: 120 },
      partNumber: { type: 'string', max: 120 },
      metrics: { type: 'map', keys: 'metric', of: { type: 'quantity' } },
    },
  },
  {
    id: 'function',
    module: 'architecture',
    file: 'functions',
    keyPrefix: 'FN',
    linkable: true,
    props: {},
  },
  {
    id: 'interface',
    module: 'architecture',
    file: 'interfaces',
    keyPrefix: 'IF',
    linkable: true,
    props: {
      kind: { type: 'enum', values: ['mechanical', 'electrical', 'data', 'power'] },
      spec: { type: 'string', max: 120 },
    },
  },
  {
    id: 'requirement',
    module: 'requirements',
    file: 'requirements',
    keyPrefix: 'REQ',
    statuses: ['draft', 'approved'],
    linkable: true,
    props: {
      kind: { type: 'enum', values: ['goal', 'functional', 'performance', 'constraint'] },
      priority: { type: 'enum', values: ['must', 'should', 'could'] },
      verification: { type: 'enum', values: ['test', 'analysis', 'inspection', 'demonstration'] },
      rationale: { type: 'text' },
    },
  },
  {
    id: 'note',
    module: 'kernel',
    file: 'notes',
    linkable: true,
    props: {
      date: { type: 'datetime', required: true, default: 'now' },
    },
  },
  {
    id: 'view',
    module: 'kernel',
    file: 'views',
    linkable: false,
    props: {
      kind: { type: 'enum', values: ['graph', 'table'], required: true },
      // Graph
      scope: { type: 'ref', to: ['element'] },
      nodes: { type: 'map', keys: 'id', of: nodeLayout },
      layers: { type: 'list', of: { type: 'enum', values: GRAPH_LAYERS }, set: true },
      relations: { type: 'list', of: { type: 'string' }, set: true },
      disciplines: { type: 'list', of: { type: 'enum', values: DISCIPLINES }, set: true },
      // Tabelle
      target: { type: 'string' },
      columns: {
        type: 'list',
        of: {
          type: 'object',
          fields: { field: { type: 'string', required: true }, width: { type: 'integer', min: 1 } },
        },
      },
      sort: {
        type: 'list',
        of: {
          type: 'object',
          fields: {
            field: { type: 'string', required: true },
            dir: { type: 'enum', values: ['asc', 'desc'], required: true },
          },
        },
      },
      filter: {
        type: 'list',
        of: {
          type: 'object',
          fields: {
            field: { type: 'string', required: true },
            op: { type: 'enum', values: ['eq', 'ne', 'contains', 'empty', 'not-empty'], required: true },
            value: { type: 'string' },
          },
        },
      },
      group: { type: 'string' },
    },
  },
  {
    id: 'variant',
    module: 'kernel',
    file: 'variants',
    linkable: false,
    props: {},
  },
  {
    id: 'artifact',
    module: 'resources',
    file: 'artifacts',
    keyPrefix: 'FILE',
    linkable: true,
    managed: ['title', 'props.kind', 'props.path', 'props.size', 'props.hash', 'props.url', 'props.members'],
    props: {
      kind: { type: 'enum', values: ['file', 'bundle', 'url', 'cloud', 'repo'], required: true },
      path: { type: 'string' },
      size: { type: 'integer', min: 0, format: 'bytes' },
      hash: { type: 'string', hidden: true },
      url: { type: 'string', max: 2000 },
      members: {
        type: 'list',
        hidden: true,
        of: {
          type: 'object',
          fields: {
            hash: { type: 'string', required: true },
            path: { type: 'string', required: true },
            size: { type: 'integer', min: 0, required: true },
          },
        },
      },
    },
  },
];

export const RELATIONS: readonly RelationDef[] = [
  { id: 'contains', module: 'architecture', from: ['element'], to: ['element'], props: {}, maxIn: 1, acyclic: true },
  { id: 'realizes', module: 'architecture', from: ['element'], to: ['function'], props: {} },
  {
    id: 'connects',
    module: 'architecture',
    from: ['interface'],
    to: ['element'],
    props: { port: { type: 'string', max: 60 }, role: { type: 'string', max: 30 } },
  },
  { id: 'runs-on', module: 'architecture', from: ['element'], to: ['element'], props: {}, acyclic: true },
  { id: 'satisfies', module: 'requirements', from: ['element', 'function'], to: ['requirement'], props: {} },
  { id: 'derives-from', module: 'requirements', from: ['requirement'], to: ['requirement'], props: {}, acyclic: true },
  { id: 'depends-on', module: 'kernel', from: 'any', to: 'any', props: {} },
  { id: 'relates-to', module: 'kernel', from: 'any', to: 'any', props: {}, symmetric: true },
  { id: 'concerns', module: 'kernel', from: ['note'], to: 'all', props: {} },
  {
    id: 'has-file',
    module: 'resources',
    from: 'any',
    to: ['artifact'],
    props: { role: { type: 'enum', values: ['original', 'export', 'document'], required: true } },
  },
];

// Feste Reihenfolge der Felder auf oberster Ebene.
export const OBJECT_FIELD_ORDER = ['id', 'type', 'key', 'title', 'status', 'variants', 'origin', 'props', 'description'] as const;
export const LINK_FIELD_ORDER = ['id', 'type', 'source', 'target', 'variants', 'origin', 'props', 'review'] as const;
export const PROJECT_FIELD_ORDER = ['formatVersion', 'id', 'title', 'description', 'root', 'phase', 'phases', 'currency', 'modules', 'counters'] as const;

// Currency of the project (ISO 4217 code) when project.json has no "currency".
export const DEFAULT_CURRENCY = 'EUR';

export const typeById = new Map(TYPES.map((t) => [t.id, t]));
export const typeByFile = new Map(TYPES.map((t) => [t.file, t]));
export const relationById = new Map(RELATIONS.map((r) => [r.id, r]));
export const metricById = new Map(METRICS.map((m) => [m.id, m]));
