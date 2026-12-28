// The fields of whole records, described like properties. So one walk through a
// description reaches every field of a record.

import {
  schemaIndex,
  type FieldPath,
  type Id,
  type JsonValue,
  type PropDef,
  type PropDefs,
  type Schema,
} from '../model/index.ts';
import { isJsonList, isJsonObject, ownValue } from '../model/json.ts';
import { commonFieldDefs, projectFieldDefs } from '../model/record.ts';

export function objectDef(schema: Schema, type = ''): PropDef {
  return recordDef(schemaIndex(schema).types.get(type)?.props);
}

export function linkDef(schema: Schema, relation = ''): PropDef {
  return recordDef(schemaIndex(schema).relations.get(relation)?.props);
}

export const projectDef: PropDef = { type: 'object', fields: projectFieldDefs };

function recordDef(props: PropDefs = {}): PropDef {
  return {
    type: 'object',
    fields: { ...commonFieldDefs, props: { type: 'object', fields: props } },
  };
}

/** The description of what is inside a value, one step further. */
export function innerDef(def: PropDef | undefined, step: string | number): PropDef | undefined {
  if (def?.type === 'object') return ownValue(def.fields, String(step));
  return def?.type === 'list' || def?.type === 'map' ? def.of : undefined;
}

/** Calls `visit` for every identifier of an object, wherever the description expects one. */
export function visitIds(value: JsonValue, def: PropDef, visit: (id: Id) => void): void {
  // Most fields hold none. Without this, every position in a view would be looked through.
  if (!canRefer(def)) return;
  if (def.type === 'ref' && typeof value === 'string') visit(value);
  if (isJsonList(value) && def.type === 'list') {
    for (const item of value) visitIds(item, def.of, visit);
  }
  if (!isJsonObject(value) || def.type === 'list') return;
  for (const [key, item] of Object.entries(value)) {
    if (def.type === 'map' && def.keys === 'id') visit(key);
    const inner = innerDef(def, key);
    if (inner && item !== undefined) visitIds(item, inner, visit);
  }
}

const referring = new WeakMap<PropDef, boolean>();

function canRefer(def: PropDef): boolean {
  const known = referring.get(def);
  if (known !== undefined) return known;
  const inner = def.type === 'object' ? Object.values(def.fields) : [];
  if (def.type === 'list' || def.type === 'map') inner.push(def.of);
  const isId = def.type === 'ref' || (def.type === 'map' && def.keys === 'id');
  const result = isId || inner.some(canRefer);
  referring.set(def, result);
  return result;
}

export function defAt(def: PropDef, path: FieldPath): PropDef | undefined {
  return path.reduce<PropDef | undefined>(innerDef, def);
}
