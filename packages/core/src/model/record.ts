// The records of a project, in memory as they stand in the data files
// (01-datenschema.md, sections 5, 6 and 9.1).

import type { Id } from './identifiers.ts';
import { isJsonObject, type JsonObject, type JsonValue } from './json.ts';
import type { PropDefs } from './schema.ts';

/**
 * An object of the model. Only "id" and "type" are certain. Every other field
 * can be missing or faulty: a faulty field stays as it was read and is a
 * finding. The functions below hand out only what has the right form.
 */
export interface ModelObject {
  readonly id: Id;
  readonly type: string;
  readonly key?: JsonValue;
  readonly title?: JsonValue;
  readonly status?: JsonValue;
  readonly variants?: JsonValue;
  readonly origin?: JsonValue;
  readonly props?: JsonValue;
  readonly description?: JsonValue;
  /** Fields the schema does not know. They are kept. */
  readonly [field: string]: JsonValue | undefined;
}

/** A link. Its ends are certain: a line without them is set aside. */
export interface Link {
  readonly id: Id;
  readonly type: string;
  readonly source: Id;
  readonly target: Id;
  readonly variants?: JsonValue;
  readonly origin?: JsonValue;
  readonly props?: JsonValue;
  readonly review?: JsonValue;
  readonly [field: string]: JsonValue | undefined;
}

export interface Project {
  readonly formatVersion: number;
  readonly id: Id;
  readonly title?: JsonValue;
  readonly description?: JsonValue;
  readonly root: Id;
  readonly phase?: JsonValue;
  readonly phases?: JsonValue;
  readonly currency?: JsonValue;
  readonly modules?: JsonValue;
  readonly counters?: JsonValue;
  readonly [field: string]: JsonValue | undefined;
}

/** What the three kinds of records have in common. */
export type ModelRecord = ModelObject | Link | Project;

/** The type of the root element, the device itself. */
export const ROOT_TYPE = 'element';
/** The relation that forms the structure. The root never has a parent in it. */
export const STRUCTURE_RELATION = 'contains';

/** Fixed order of the fields at the top level of a record. */
export const objectFields = [
  'id',
  'type',
  'key',
  'title',
  'status',
  'variants',
  'origin',
  'props',
  'description',
] as const;

export const linkFields = [
  'id',
  'type',
  'source',
  'target',
  'variants',
  'origin',
  'props',
  'review',
] as const;

export const projectFields = [
  'formatVersion',
  'id',
  'title',
  'description',
  'root',
  'phase',
  'phases',
  'currency',
  'modules',
  'counters',
] as const;

const variants = { type: 'list', of: { type: 'ref', to: ['variant'] }, set: true } as const;

/** The fields that every object and every link has, described like properties. */
export const commonFieldDefs = {
  title: { type: 'string', max: 200, required: true },
  description: { type: 'text' },
  variants,
} as const satisfies PropDefs;

const moduleIds = { type: 'list', of: { type: 'string' }, set: true } as const;

export const projectFieldDefs = {
  title: { type: 'string', required: true },
  description: { type: 'text' },
  phase: { type: 'phase' },
  phases: {
    type: 'list',
    of: {
      type: 'object',
      fields: { id: { type: 'string', required: true }, title: { type: 'string', required: true } },
    },
    required: true,
  },
  currency: { type: 'string' },
  modules: { type: 'object', fields: { enabled: moduleIds, hidden: moduleIds } },
  counters: { type: 'map', keys: 'string', of: { type: 'integer', min: 0 } },
} as const satisfies PropDefs;

function textOf(value: JsonValue | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

export function titleOf(record: ModelObject | Project): string | undefined {
  return textOf(record.title);
}

export function descriptionOf(record: ModelObject | Project): string | undefined {
  return textOf(record.description);
}

export function keyOf(object: ModelObject): string | undefined {
  return textOf(object.key);
}

export function statusOf(object: ModelObject): string | undefined {
  return textOf(object.status);
}

export function propsOf(record: ModelObject | Link): JsonObject {
  return isJsonObject(record.props) ? record.props : {};
}

/** The variants a record is meant for; undefined means: for all of them. */
export function variantsOf(record: ModelObject | Link): readonly Id[] | undefined {
  const list = record.variants;
  if (!Array.isArray(list)) return undefined;
  const ids = (list as readonly JsonValue[]).filter((id) => typeof id === 'string');
  return ids.length > 0 ? ids : undefined;
}

export const DEFAULT_CURRENCY = 'EUR';

export function currencyOf(project: Project): string {
  return textOf(project.currency) ?? DEFAULT_CURRENCY;
}

export function phaseIdsOf(project: Project): readonly string[] {
  if (!Array.isArray(project.phases)) return [];
  return (project.phases as readonly JsonValue[]).flatMap((phase) =>
    isJsonObject(phase) && typeof phase['id'] === 'string' ? [phase['id']] : [],
  );
}

/** The number given last for a prefix. */
export function counterOf(project: Project, prefix: string): number {
  if (!isJsonObject(project.counters) || !Object.hasOwn(project.counters, prefix)) return 0;
  const counter = project.counters[prefix];
  return Number.isSafeInteger(counter) ? Number(counter) : 0;
}

/** Counters only rise: a smaller number leaves the project as it is. */
export function raiseCounter(project: Project, prefix: string, number: number): Project {
  if (number <= counterOf(project, prefix)) return project;
  const counters = isJsonObject(project.counters) ? project.counters : {};
  return { ...project, counters: { ...counters, [prefix]: number } };
}
