// Names of fields and of the values to choose from (docs/design.md, section
// 17.4). A field is named by its path in the record, as findings and errors do.

type FieldTexts = Readonly<Record<string, string>>;

/** Fields that every object has. */
export const commonFieldTexts = {
  key: 'Key',
  title: 'Title',
  type: 'Type',
  status: 'Status',
  description: 'Description',
  variants: 'Variants',
  origin: 'Origin',
  /** All properties together. */
  props: 'Properties',
} as const;

/**
 * The parts of a number with a unit, a data type of the core (01-datenschema.md,
 * section 7.8), whichever field holds one.
 */
export const quantityTexts = {
  /** The switch below the field */
  basis: 'Total value',
} as const;

/** The fields of each type, and where a common one has another name there. */
export const fieldTexts = {
  element: {
    'props.label': 'Label',
    'props.disciplines': 'Disciplines',
    'props.phase': 'Phase',
    'props.quantity': 'Quantity',
    'props.manufacturer': 'Manufacturer',
    'props.model': 'Model',
    'props.partNumber': 'Part number',
    'props.metrics': 'Metrics',
    'props.metrics.mass': 'Mass',
    'props.metrics.power': 'Power',
    'props.metrics.cost': 'Cost',
    'props.metrics.basis': quantityTexts.basis,
  },
  function: {},
  interface: {
    'props.kind': 'Kind',
    'props.spec': 'Spec',
  },
  requirement: {
    'props.kind': 'Kind',
    'props.priority': 'Priority',
    'props.verification': 'Verification',
    'props.rationale': 'Rationale',
  },
  note: {
    'props.date': 'Date',
    description: 'Text',
  },
  view: {
    title: 'Name',
    'props.kind': 'Kind',
    'props.scope': 'Scope',
    'props.nodes': 'Positions',
    'props.layers': 'Layers',
    'props.relations': 'Relations',
    'props.disciplines': 'Disciplines',
    'props.target': 'Object type',
    'props.columns': 'Columns',
    'props.sort': 'Sort',
    'props.filter': 'Filter',
    'props.filter.field': 'Field',
    'props.filter.op': 'Condition',
    'props.filter.value': 'Value',
    'props.group': 'Group',
  },
  variant: {},
  artifact: {
    'props.kind': 'Kind',
    'props.path': 'Path',
    'props.size': 'Size',
    'props.url': 'Address',
  },
  project: {
    title: 'Name',
    phase: 'Phase',
    phases: 'Phases',
    currency: 'Currency',
    modules: 'Modules',
    counters: 'Counters',
  },
  /** What every link has */
  link: {
    source: 'From',
    target: 'To',
    review: 'Review flag',
  },
  /** An end of an interface */
  connects: {
    'props.port': 'Port',
    'props.role': 'Role',
  },
  /** What a file is for the object */
  'has-file': {
    'props.role': 'Role',
  },
} as const;

/** What the inputs of commands call by another name than the records. */
export const inputFieldTexts = {
  from: 'From',
  to: 'To',
  text: 'Text',
  parent: 'Parent element',
  url: 'Address',
} as const;

const disciplines = {
  electronics: 'Electronics',
  mechanical: 'Mechanical',
  software: 'Software',
} as const;

/** The values of each field that offers a choice, by type and path. */
export const choiceTexts = {
  element: {
    'props.disciplines': disciplines,
    /** The label behind the value */
    'props.metrics.basis': { total: 'Total' },
  },
  interface: {
    'props.kind': {
      data: 'Data',
      electrical: 'Electrical',
      power: 'Power',
      mechanical: 'Mechanical',
    },
  },
  requirement: {
    status: { draft: 'Draft', approved: 'Approved' },
    'props.kind': {
      goal: 'Goal',
      functional: 'Functional',
      performance: 'Performance',
      constraint: 'Constraint',
    },
    'props.priority': { must: 'Must', should: 'Should', could: 'Could' },
    'props.verification': {
      test: 'Test',
      analysis: 'Analysis',
      inspection: 'Inspection',
      demonstration: 'Demonstration',
    },
  },
  view: {
    'props.kind': { graph: 'Graph', table: 'Table' },
    'props.layers': { functions: 'Functions', requirements: 'Requirements', files: 'Files' },
    'props.disciplines': disciplines,
    'props.sort.dir': { asc: 'Ascending', desc: 'Descending' },
    'props.filter.op': {
      eq: 'is',
      ne: 'is not',
      contains: 'contains',
      empty: 'is empty',
      'not-empty': 'is not empty',
    },
  },
  artifact: {
    'props.kind': {
      file: 'File',
      bundle: 'Bundle',
      url: 'Web link',
      cloud: 'Cloud document',
      repo: 'Repository',
    },
  },
  'has-file': {
    'props.role': { original: 'Original', export: 'Export', document: 'Document' },
  },
} as const;

/** One name per path, for whoever does not know the type. Paths mean the same in all types. */
const anyField: FieldTexts = Object.assign(
  {},
  ...Object.values(fieldTexts).map(({ ...fields }: FieldTexts) => fields),
  inputFieldTexts,
  commonFieldTexts,
) as FieldTexts;

/**
 * The name of a field. The path may lead deeper than the user sees:
 * "props.columns.0.width" belongs to "Columns". A field that nobody knows
 * keeps the name it has in the file.
 */
export function fieldName(path: string, type?: string): string {
  const own: Readonly<Record<string, FieldTexts>> = fieldTexts;
  const ofType = type !== undefined && Object.hasOwn(own, type) ? own[type] : undefined;
  // Places in lists have numbers, and an update names its patch first.
  const steps = path.split('.').filter((step) => !/^\d+$/.test(step));
  if (steps[0] === 'patch') steps.shift();
  for (let length = steps.length; length > 0; length -= 1) {
    const known = steps.slice(0, length).join('.');
    // "props" alone says nothing about a property that is not known.
    if (known === 'props' && steps.length > 1) break;
    for (const texts of [ofType, anyField]) {
      const name = texts && Object.hasOwn(texts, known) ? texts[known] : undefined;
      if (name !== undefined) return name;
    }
  }
  return steps[0] === 'props' ? steps.slice(1).join('.') : steps.join('.');
}
