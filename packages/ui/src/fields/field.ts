// The fields of a type of objects, as the user sees them. They follow from the
// schema: whatever a module adds there appears in tables and in the inspector
// without a line of code here (docs/design.md, 10.7, 11.4 and 17.4).

import {
  currencyOf,
  objectViolations,
  schemaIndex,
  type GraphReader,
  type JsonObject,
  type JsonValue,
  type ModelObject,
  type PropDef,
  type Project,
  type Violation,
} from '@platform/core/model';
import { choiceTexts, columnTexts, fieldName, valueTexts } from '@platform/texts';
import type { Option } from '../components/select.tsx';
import type { Tone } from '../components/status.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { refText } from '../messages/message-text.ts';

export type FieldKind =
  | 'key'
  | 'string'
  | 'text'
  | 'integer'
  | 'number'
  | 'boolean'
  | 'date'
  | 'datetime'
  | 'choice'
  /** The status of the object: a choice that is shown as a sign and a word. */
  | 'state'
  | 'choices'
  | 'phase'
  | 'quantity'
  | 'object'
  | 'objects'
  /** What has no field of its own: it is shown as it stands in the file. */
  | 'other';

export interface Field {
  /** As findings, errors and saved views name it: "title", "props.metrics.mass". */
  readonly path: string;
  /** Type of the objects that have it. */
  readonly type: string;
  readonly kind: FieldKind;
  /** "Quantity" */
  readonly name: string;
  /** The same for the head of a column: "Qty". */
  readonly shortName: string;
  readonly required: boolean;
  /** Can never be changed by the user, in any object. */
  readonly readOnly: boolean;
  /** What can be chosen, in the order of the schema. */
  readonly options: readonly Option[];
  readonly units: readonly string[];
  /** Factor of each unit to the base unit. */
  readonly factors: Readonly<Record<string, number>>;
  readonly min?: number;
  readonly max?: number;
  /** What an object has that says nothing. It never stands in the file. */
  readonly default?: number;
  /** Types that a reference may lead to. */
  readonly targets: readonly string[];
  /** The schema does not know this field. */
  readonly unknown?: boolean;
}

const METRICS = 'props.metrics';

const plain = {
  required: false,
  readOnly: false,
  options: [],
  units: [],
  factors: {},
  targets: [],
} as const;

/** Which fields there are says the schema; phases and the currency are of the project. */
export type SchemaSource = Pick<GraphReader, 'schema' | 'project'>;

/** All fields of a type, in the order of the inspector; the key and the title first. */
export function fieldsOf(graph: SchemaSource, type: string): readonly Field[] {
  const def = schemaIndex(graph.schema).types.get(type);
  if (!def) return [];
  const one = (path: string, rest: Omit<Partial<Field>, 'path'> & Pick<Field, 'kind'>): Field => {
    const name = fieldName(path, type);
    return { ...plain, path, type, name, shortName: columnTexts[path] ?? name, ...rest };
  };
  const { statuses } = def;
  return [
    ...(def.keyPrefix === undefined ? [] : [one('key', { kind: 'key', readOnly: true })]),
    one('title', { kind: 'string', required: true, max: 200 }),
    ...(statuses
      ? [
          one('status', {
            kind: 'state',
            required: true,
            options: statuses.map((value) => ({
              value,
              label: choiceText(type, 'status', value),
              icon: stateOf(value).icon,
            })),
          }),
        ]
      : []),
    ...Object.entries(def.props).flatMap(([name, prop]) => {
      const path = `props.${name}`;
      if (prop.type === 'map' && prop.keys === 'metric' && prop.of.type === 'quantity') {
        return graph.schema.metrics.map(({ id, units }) => {
          // The cost is counted in the currency of the project, whatever the schema says.
          const own = id === 'cost' ? { [currencyOf(graph.project)]: 1 } : units;
          return one(`${path}.${id}`, {
            kind: 'quantity',
            units: Object.keys(own),
            factors: own,
          });
        });
      }
      return [one(path, describe(graph, type, path, prop))];
    }),
    one('description', { kind: 'text' }),
  ];
}

/** One field by its path. A path that the schema does not know gives a field to look at only. */
export function fieldAt(fields: readonly Field[], path: string, type: string): Field {
  const name = fieldName(path, type);
  return (
    fields.find((field) => field.path === path) ?? {
      ...plain,
      path,
      type,
      kind: 'other',
      name,
      shortName: name,
      readOnly: true,
      unknown: true,
    }
  );
}

function describe(
  graph: SchemaSource,
  type: string,
  path: string,
  def: PropDef,
): Omit<Partial<Field>, 'path'> & Pick<Field, 'kind'> {
  const required = def.required === true;
  const choices = (values: readonly string[]) =>
    values.map((value) => ({ value, label: choiceText(type, path, value) }));
  switch (def.type) {
    case 'string':
      return { kind: 'string', required, ...(def.max !== undefined && { max: def.max }) };
    case 'text':
    case 'number':
    case 'boolean':
    case 'date':
    case 'datetime':
      return { kind: def.type, required };
    case 'integer':
      return {
        kind: 'integer',
        required,
        ...(def.min !== undefined && { min: def.min }),
        ...(def.default !== undefined && { default: def.default }),
      };
    case 'enum':
      return { kind: 'choice', required, options: choices(def.values) };
    case 'phase':
      return { kind: 'phase', required, options: phasesOf(graph.project) };
    case 'ref':
      return { kind: 'object', required, targets: def.to };
    case 'list':
      if (def.of.type === 'enum') {
        return { kind: 'choices', required, options: choices(def.of.values) };
      }
      if (def.of.type === 'phase') {
        return { kind: 'choices', required, options: phasesOf(graph.project) };
      }
      if (def.of.type === 'ref') {
        return { kind: 'objects', required, readOnly: true, targets: def.of.to };
      }
      return { kind: 'other', readOnly: true };
    case 'quantity':
    case 'map':
    case 'object':
      return { kind: 'other', readOnly: true };
  }
}

/** The phases of the project, by the names the user gave them. */
function phasesOf(project: Project): readonly Option[] {
  const { phases } = project;
  if (!Array.isArray(phases)) return [];
  return (phases as readonly JsonValue[]).flatMap((phase) => {
    if (!isObject(phase) || typeof phase['id'] !== 'string') return [];
    const { id, title } = phase;
    return [{ value: id, label: typeof title === 'string' ? title : id }];
  });
}

/** A value that has no text keeps the name it has in the file. */
function choiceText(type: string, path: string, value: string): string {
  const types: Readonly<
    Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>
  > = choiceTexts;
  return own(own(own(types, type) ?? {}, path) ?? {}, value) ?? value;
}

/** Sign and tone of each status (docs/design.md, section 13). */
const states: Readonly<Record<string, { readonly tone: Tone; readonly icon: IconName }>> = {
  draft: { tone: 'neutral', icon: 'draft' },
  approved: { tone: 'neutral', icon: 'check' },
};

export function stateOf(value: string): { readonly tone: Tone; readonly icon: IconName } {
  return own(states, value) ?? { tone: 'neutral', icon: 'info' };
}

// ------------------------------------------------------------------- the value

/** What the object has there, right or wrong. */
export function valueAt(object: ModelObject, path: string): JsonValue | undefined {
  let value: JsonValue | undefined = object;
  for (const step of path.split('.')) value = isObject(value) ? own(value, step) : undefined;
  return value;
}

/**
 * The patch for "object.update" that gives the field this value; null empties
 * it. Of an object that stands there, nothing is left over.
 */
export function patchOf(object: ModelObject, path: string, value: JsonValue | null): JsonObject {
  const before = valueAt(object, path);
  const gone =
    isObject(value) && isObject(before)
      ? Object.fromEntries(
          Object.keys(before)
            .filter((name) => !Object.hasOwn(value, name))
            .map((name) => [name, null]),
        )
      : {};
  const full = isObject(value) ? { ...value, ...gone } : value;
  return path
    .split('.')
    .reduceRight<JsonValue>((inner, step) => ({ [step]: inner }), full) as JsonObject;
}

/** Why the value of a field does not fit the schema (11.3). */
export interface Fault {
  /** Word for word, as it stands in the file. Missing if the value is. */
  readonly raw?: string;
  readonly sentence: string;
}

const known = new WeakMap<GraphReader, WeakMap<ModelObject, readonly Violation[]>>();

/**
 * What is wrong with this field, if anything is. `graph` must be the whole
 * model: without the objects of hidden modules, a reference to one of them
 * would look wrong.
 */
export function faultOf(graph: GraphReader, object: ModelObject, field: Field): Fault | undefined {
  let ofGraph = known.get(graph);
  if (!ofGraph) known.set(graph, (ofGraph = new WeakMap()));
  let violations = ofGraph.get(object);
  if (!violations) ofGraph.set(object, (violations = objectViolations(graph, object)));
  const found = violations.find(({ path }) => {
    const place = path.join('.');
    return place === field.path || place.startsWith(`${field.path}.`);
  });
  if (!found) return undefined;
  const value = valueAt(object, field.path);
  const isWhole = found.path.join('.') === field.path;
  return {
    ...(value !== undefined && { raw: typeof value === 'string' ? value : JSON.stringify(value) }),
    sentence:
      found.code === 'wrong-type' && isWhole
        ? valueTexts.faulty[wrongType(field.kind)]
        : refText(
            { key: `error.constraint.${found.code}`, params: limitsOf(field) },
            { type: field.type },
          ),
  };
}

function wrongType(kind: FieldKind): keyof typeof valueTexts.faulty {
  switch (kind) {
    case 'integer':
    case 'number':
    case 'boolean':
    case 'date':
    case 'datetime':
    case 'quantity':
      return kind;
    case 'choices':
    case 'objects':
      return 'list';
    case 'key':
    case 'string':
    case 'text':
    case 'choice':
    case 'state':
    case 'phase':
    case 'object':
      return 'string';
    case 'other':
      return 'other';
  }
}

/** What the sentences about a refusal want to know about the field. */
export function limitsOf(field: Field): Readonly<Record<string, string | number>> {
  const { kind, path, min, max } = field;
  return {
    field: path,
    expected: kind,
    ...(min !== undefined && { min }),
    ...(max !== undefined && { max }),
  };
}

/** What stands in an object although the schema does not know it: to look at, not to change. */
export function unknownFieldsOf(graph: GraphReader, object: ModelObject): readonly Field[] {
  const props = schemaIndex(graph.schema).types.get(object.type)?.props ?? {};
  const common = new Set('id type key title status variants origin props description'.split(' '));
  const paths = [
    ...Object.keys(object).filter((name) => !common.has(name)),
    ...(isObject(object.props) ? Object.keys(object.props) : [])
      .filter((name) => !Object.hasOwn(props, name))
      .map((name) => `props.${name}`),
  ];
  return paths.map((path) => fieldAt([], path, object.type));
}

/** Objects that a reference of this field may lead to. */
export function targetsOf(graph: GraphReader, field: Field): readonly ModelObject[] {
  return field.targets.flatMap((type) => graph.objects(type));
}

export function isMetric(field: Field): boolean {
  return field.path.startsWith(`${METRICS}.`);
}

export function isObject(value: JsonValue | undefined): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function own<Value>(record: Readonly<Record<string, Value>>, name: string): Value | undefined {
  return Object.hasOwn(record, name) ? record[name] : undefined;
}
