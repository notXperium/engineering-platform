// The fields of whole records, described like properties. So one walk through a
// description reaches every field of a record.

import {
  schemaIndex,
  type FieldPath,
  type PropDef,
  type PropDefs,
  type Schema,
} from '../model/index.ts';
import { ownValue } from '../model/json.ts';
import { commonFieldDefs, projectFieldDefs } from '../model/record.ts';

export function objectDef(schema: Schema, type: string): PropDef {
  return recordDef(schemaIndex(schema).types.get(type)?.props);
}

export function linkDef(schema: Schema, relation: string): PropDef {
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

export function defAt(def: PropDef, path: FieldPath): PropDef | undefined {
  return path.reduce<PropDef | undefined>(innerDef, def);
}
