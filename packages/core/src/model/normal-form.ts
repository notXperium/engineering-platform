// The one form in which a value stands in the model and in the files
// (01-datenschema.md, section 3): no empty values, no default values, sets
// sorted, texts in NFC with LF. Whatever does not fit the schema is kept.

import { compareText, isJsonList, isJsonObject, ownValue } from './json.ts';
import type { JsonObject, JsonValue } from './json.ts';
import { compactJson } from './notation.ts';
import {
  commonFieldDefs,
  DEFAULT_CURRENCY,
  linkFields,
  objectFields,
  projectFieldDefs,
  projectFields,
  type Link,
  type ModelObject,
  type ModelRecord,
  type Project,
} from './record.ts';
import { schemaIndex, type PropDef, type PropDefs, type Schema } from './schema.ts';

export function normalizeObject(schema: Schema, object: ModelObject): ModelObject {
  const props = schemaIndex(schema).types.get(object.type)?.props ?? {};
  return normalRecord(object, objectFields, {
    ...commonFieldDefs,
    props: { type: 'object', fields: props },
  });
}

export function normalizeLink(schema: Schema, link: Link): Link {
  const props = schemaIndex(schema).relations.get(link.type)?.props ?? {};
  return normalRecord(link, linkFields, {
    variants: commonFieldDefs.variants,
    props: { type: 'object', fields: props },
  });
}

export function normalizeProject(project: Project): Project {
  const currency = project.currency === DEFAULT_CURRENCY ? null : (project.currency ?? null);
  return normalRecord({ ...project, currency }, projectFields, projectFieldDefs);
}

/** Content the schema says nothing about, such as schema.json. */
export function normalizeUnknown(value: JsonObject): JsonObject {
  const normal = normalValue(value, undefined);
  return isJsonObject(normal) ? normal : Object.freeze({});
}

function normalRecord<R extends ModelRecord>(
  record: R,
  order: readonly string[],
  defs: PropDefs,
): R {
  const values = record as Readonly<Record<string, JsonValue | undefined>>;
  const unknown = Object.keys(record).filter((field) => !order.includes(field));
  const fields = [...order, ...unknown.sort(compareText)];
  const entries = fields.map((field) => {
    return [field, normalValue(ownValue(values, field), ownValue(defs, field))] as const;
  });
  // Identifier, type and ends are never empty, so the result is a record again.
  return objectOf(entries) as unknown as R;
}

function objectOf(entries: readonly (readonly [string, JsonValue | undefined])[]): JsonObject {
  const kept = entries.filter((entry): entry is [string, JsonValue] => entry[1] !== undefined);
  return Object.freeze(Object.fromEntries(kept));
}

/** The normal form of a field, or undefined if the field is left out. */
function normalValue(
  value: JsonValue | undefined,
  def: PropDef | undefined,
): JsonValue | undefined {
  return isDefault(value, def) ? undefined : normalItem(value, def);
}

/** Like normalValue, but in a list or a map, where a default value says something. */
function normalItem(value: JsonValue | undefined, def: PropDef | undefined): JsonValue | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'string') return normalText(value);
  if (typeof value === 'number') return value === 0 ? 0 : value;
  if (isJsonList(value)) return normalList(value, def);
  if (isJsonObject(value)) return normalObject(value, def);
  return value;
}

function isDefault(value: JsonValue | undefined, def: PropDef | undefined): boolean {
  if (def?.type === 'boolean') return value === false;
  return def?.type === 'integer' && def.default !== undefined && value === def.default;
}

function normalText(text: string): string {
  return text.replace(/\r\n?/g, '\n').normalize('NFC');
}

function normalList(list: readonly JsonValue[], def: PropDef | undefined): JsonValue | undefined {
  const itemDef = def?.type === 'list' ? def.of : undefined;
  const items = list
    .map((item) => normalItem(item, itemDef))
    .filter((item): item is JsonValue => item !== undefined);
  if (items.length === 0) return undefined;
  return Object.freeze(def?.type === 'list' && def.set === true ? sortedSet(items) : items);
}

/** Texts by their value, anything else by the way it is written. */
function sortedSet(items: readonly JsonValue[]): JsonValue[] {
  const byText = new Map(items.map((item) => [compactJson(item), item] as const));
  const place = ([written, item]: readonly [string, JsonValue]): string =>
    typeof item === 'string' ? item : written;
  return [...byText]
    .sort((a, b) => compareText(place(a), place(b)) || compareText(a[0], b[0]))
    .map(([, item]) => item);
}

function normalObject(object: JsonObject, def: PropDef | undefined): JsonValue | undefined {
  const entries = Object.keys(object)
    .sort(compareText)
    .map((key) => [key, normalEntry(key, object[key], def)] as const);
  const normal = objectOf(entries);
  return Object.keys(normal).length === 0 ? undefined : normal;
}

function normalEntry(
  key: string,
  value: JsonValue | undefined,
  def: PropDef | undefined,
): JsonValue | undefined {
  if (def?.type === 'object') return normalValue(value, ownValue(def.fields, key));
  if (def?.type === 'map') return normalItem(value, def.of);
  // A share of its own is the default of a quantity (section 7.8).
  if (def?.type === 'quantity' && key === 'basis' && value === 'own') return undefined;
  return normalItem(value, undefined);
}
