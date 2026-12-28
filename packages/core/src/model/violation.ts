// Rules that follow from the schema: what in one record does not fit
// (01-datenschema.md, section 12). A violation names place, kind and value, so
// the state before and after a command can be compared (02-befehle.md, section 4).

import type { GraphReader } from './graph.ts';
import { isId } from './identifiers.ts';
import { isJsonList, isJsonObject, ownValue, type JsonObject, type JsonValue } from './json.ts';
import { compactJson } from './notation.ts';
import {
  commonFieldDefs,
  currencyOf,
  phaseIdsOf,
  projectFieldDefs,
  type Link,
  type ModelObject,
  type Project,
} from './record.ts';
import { schemaIndex, type MetricDef, type PropDef, type PropDefs } from './schema.ts';

export type ViolationCode =
  /** A field that must be there is missing. */
  | 'required'
  /** The value has another data type. */
  | 'wrong-type'
  /** The value is of the right type, but not written as required (date, identifier, key, ...). */
  | 'wrong-form'
  | 'too-long'
  | 'too-small'
  /** Not one of the values in the list. */
  | 'unknown-choice'
  /** Not one of the fixed subfields of an object. */
  | 'unknown-subfield'
  | 'unknown-phase'
  | 'unknown-metric'
  /** The unit does not belong to the metric. */
  | 'wrong-unit'
  /** Objects of this type do not have this field (key, status). */
  | 'not-allowed'
  /** The value should be the identifier of an object of an allowed type, and there is none. */
  | 'missing-object'
  /** The same, for the key of an entry, such as the position of a node in a view. */
  | 'missing-object-of-entry';

/** Names, and numbers for positions in lists: ["props", "columns", 0, "width"]. */
export type FieldPath = readonly (string | number)[];

export interface Violation {
  readonly path: FieldPath;
  readonly code: ViolationCode;
  /** What stands there now. */
  readonly value?: JsonValue;
}

/** The metric whose only unit is the currency of the project (section 7.8). */
const CURRENCY_METRIC = 'cost';

/** `object` stands in normal form, as every object of a graph does. */
export function objectViolations(graph: GraphReader, object: ModelObject): readonly Violation[] {
  const type = schemaIndex(graph.schema).types.get(object.type);
  const check = new Check(graph, graph.project);
  if (!type) {
    check.report(['type'], 'unknown-choice', object.type);
    return check.violations;
  }
  if (type.keyPrefix === undefined) check.notAllowed(['key'], object.key);
  else if (object.key === undefined) check.report(['key'], 'required');
  else if (typeof object.key !== 'string') check.report(['key'], 'wrong-type', object.key);
  else if (!new RegExp(`^${type.keyPrefix}-\\d{3,}$`).test(object.key)) {
    check.report(['key'], 'wrong-form', object.key);
  }
  check.field(['title'], object.title, commonFieldDefs.title);
  if (type.statuses === undefined) check.notAllowed(['status'], object.status);
  else check.field(['status'], object.status, statusDef(type.statuses));
  check.field(['variants'], object.variants, commonFieldDefs.variants);
  check.origin(object.origin);
  check.props(object.props, type.props);
  check.field(['description'], object.description, commonFieldDefs.description);
  return check.violations;
}

/** Of the link itself. What its ends must fulfil stands in link-rules.ts. */
export function linkViolations(graph: GraphReader, link: Link): readonly Violation[] {
  const relation = schemaIndex(graph.schema).relations.get(link.type);
  const check = new Check(graph, graph.project);
  if (!relation) {
    check.report(['type'], 'unknown-choice', link.type);
    return check.violations;
  }
  check.field(['variants'], link.variants, commonFieldDefs.variants);
  check.origin(link.origin);
  check.props(link.props, relation.props);
  if (link.review !== undefined && !isJsonObject(link.review)) {
    check.report(['review'], 'wrong-type', link.review);
  }
  return check.violations;
}

export function projectViolations(project: Project): readonly Violation[] {
  const check = new Check(undefined, project);
  for (const [field, def] of Object.entries<PropDef>(projectFieldDefs)) {
    check.field([field], project[field], def);
  }
  if (isJsonList(project.phases)) {
    for (const [index, phase] of project.phases.entries()) {
      const id = isJsonObject(phase) ? ownValue(phase, 'id') : undefined;
      if (typeof id === 'string' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
        check.report(['phases', index, 'id'], 'wrong-form', id);
      }
    }
  }
  if (typeof project.currency === 'string' && !/^[A-Z]{3}$/.test(project.currency)) {
    check.report(['currency'], 'wrong-form', project.currency);
  }
  return check.violations;
}

/**
 * Violations in `after` that were not there in `before`: same place, same
 * kind, same value. In a list the position does not matter, only how often.
 */
export function newViolations(
  before: readonly Violation[],
  after: readonly Violation[],
): readonly Violation[] {
  const identity = ({ path, code, value }: Violation): string => {
    const place = path.map((step) => (typeof step === 'number' ? 0 : step));
    return compactJson([place, code, value === undefined ? [] : [value]]);
  };
  const known = new Map<string, number>();
  for (const violation of before) {
    known.set(identity(violation), (known.get(identity(violation)) ?? 0) + 1);
  }
  return after.filter((violation) => {
    const left = known.get(identity(violation)) ?? 0;
    known.set(identity(violation), left - 1);
    return left <= 0;
  });
}

/** The field a violation belongs to, as the user sees fields: "title", "props.metrics". */
export function fieldOf(violation: Violation): string {
  return violation.path.slice(0, violation.path[0] === 'props' ? 2 : 1).join('.');
}

const statusDefs = new WeakMap<readonly string[], PropDef>();

function statusDef(values: readonly string[]): PropDef {
  const def = statusDefs.get(values) ?? { type: 'enum', values, required: true };
  statusDefs.set(values, def);
  return def;
}

function isDate(text: string): boolean {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text) ?? [];
  const leap = Number(year) % 4 === 0 && (Number(year) % 100 !== 0 || Number(year) % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][Number(month) - 1] ?? 0;
  return Number(day) >= 1 && Number(day) <= days;
}

/** Always UTC and to the second. */
function isDatetime(text: string): boolean {
  return /^.{10}T([01]\d|2[0-3])(:[0-5]\d){2}Z$/.test(text) && isDate(text.slice(0, 10));
}

/** Collects the violations of one record. */
class Check {
  readonly violations: Violation[] = [];
  readonly #graph: GraphReader | undefined;
  readonly #project: Project;

  /** Without a graph, references are not followed. */
  constructor(graph: GraphReader | undefined, project: Project) {
    this.#graph = graph;
    this.#project = project;
  }

  report(path: FieldPath, code: ViolationCode, value?: JsonValue): void {
    this.violations.push(value === undefined ? { path, code } : { path, code, value });
  }

  notAllowed(path: FieldPath, value: JsonValue | undefined): void {
    if (value !== undefined) this.report(path, 'not-allowed', value);
  }

  field(path: FieldPath, value: JsonValue | undefined, def: PropDef): void {
    if (value !== undefined) this.value(path, value, def);
    else if (def.required === true) this.report(path, 'required');
  }

  /** Origin is an outline for later stages; only its kind is fixed (section 5). */
  origin(origin: JsonValue | undefined): void {
    if (origin === undefined) return;
    if (!isJsonObject(origin)) return this.report(['origin'], 'wrong-type', origin);
    const kind = { type: 'enum', values: ['ai', 'import'], required: true } as const;
    this.field(['origin', 'kind'], ownValue(origin, 'kind'), kind);
  }

  /** Unknown properties are no violation, see unknownFields. */
  props(props: JsonValue | undefined, defs: PropDefs): void {
    if (props !== undefined && !isJsonObject(props)) {
      return this.report(['props'], 'wrong-type', props);
    }
    this.fields(['props'], props ?? {}, defs);
  }

  fields(path: FieldPath, object: JsonObject, defs: PropDefs): void {
    for (const [name, def] of Object.entries(defs)) {
      this.field([...path, name], ownValue(object, name), def);
    }
  }

  value(path: FieldPath, value: JsonValue, def: PropDef): void {
    const wrongType = (): void => this.report(path, 'wrong-type', value);
    switch (def.type) {
      case 'string':
        if (typeof value !== 'string') return wrongType();
        if (value.includes('\n') || value !== value.trim()) this.report(path, 'wrong-form', value);
        if (def.max !== undefined && value.length > def.max) this.report(path, 'too-long', value);
        return;
      case 'text':
        return typeof value === 'string' ? undefined : wrongType();
      case 'integer':
        if (!Number.isSafeInteger(value)) return wrongType();
        if (def.min !== undefined && Number(value) < def.min) this.report(path, 'too-small', value);
        return;
      case 'number':
        return typeof value === 'number' ? undefined : wrongType();
      case 'boolean':
        return typeof value === 'boolean' ? undefined : wrongType();
      case 'date':
        if (typeof value !== 'string') return wrongType();
        if (!isDate(value)) this.report(path, 'wrong-form', value);
        return;
      case 'datetime':
        if (typeof value !== 'string') return wrongType();
        if (!isDatetime(value)) this.report(path, 'wrong-form', value);
        return;
      case 'enum':
        if (typeof value !== 'string') return wrongType();
        if (!def.values.includes(value)) this.report(path, 'unknown-choice', value);
        return;
      case 'phase':
        if (typeof value !== 'string') return wrongType();
        if (!phaseIdsOf(this.#project).includes(value)) this.report(path, 'unknown-phase', value);
        return;
      case 'ref':
        if (typeof value !== 'string') return wrongType();
        if (!isId(value)) return this.report(path, 'wrong-form', value);
        if (this.#graph && !def.to.includes(this.#graph.object(value)?.type ?? '')) {
          this.report(path, 'missing-object', value);
        }
        return;
      case 'quantity':
        return this.quantity(path, value, undefined);
      case 'list':
        if (!isJsonList(value)) return wrongType();
        for (const [index, item] of value.entries()) {
          this.value([...path, index], item, def.of);
        }
        return;
      case 'map':
        if (!isJsonObject(value)) return wrongType();
        for (const key of Object.keys(value)) this.entry([...path, key], key, value[key], def);
        return;
      case 'object':
        if (!isJsonObject(value)) return wrongType();
        this.fields(path, value, def.fields);
        this.unknownSubfields(path, value, Object.keys(def.fields));
        return;
    }
  }

  entry(
    path: FieldPath,
    key: string,
    value: JsonValue | undefined,
    def: PropDef & { type: 'map' },
  ): void {
    if (value === undefined) return;
    if (def.keys === 'id') {
      if (!isId(key)) this.report(path, 'wrong-form', key);
      else if (this.#graph && !this.#graph.object(key)) {
        this.report(path, 'missing-object-of-entry', key);
      }
    }
    if (def.keys === 'metric') {
      const metric = this.#graph && schemaIndex(this.#graph.schema).metrics.get(key);
      if (!metric) return this.report(path, 'unknown-metric', value);
      if (def.of.type === 'quantity') return this.quantity(path, value, metric);
    }
    this.value(path, value, def.of);
  }

  quantity(path: FieldPath, value: JsonValue, metric: MetricDef | undefined): void {
    if (!isJsonObject(value)) return this.report(path, 'wrong-type', value);
    this.fields(path, value, {
      unit: { type: 'string', required: true },
      value: { type: 'number', required: true },
      basis: { type: 'enum', values: ['total'] },
    });
    this.unknownSubfields(path, value, ['unit', 'value', 'basis']);
    const unit = ownValue(value, 'unit');
    if (!metric || typeof unit !== 'string') return;
    const fits =
      metric.id === CURRENCY_METRIC
        ? unit === currencyOf(this.#project)
        : Object.hasOwn(metric.units, unit);
    if (!fits) this.report([...path, 'unit'], 'wrong-unit', unit);
  }

  unknownSubfields(path: FieldPath, object: JsonObject, known: readonly string[]): void {
    for (const [name, value] of Object.entries(object)) {
      if (!known.includes(name)) this.report([...path, name], 'unknown-subfield', value);
    }
  }
}
