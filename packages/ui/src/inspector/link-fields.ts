// The fields that a link has itself, such as "Port" and "Role" at the end of an
// interface. They follow from the schema like those of an object.

import {
  linkViolations,
  schemaIndex,
  type GraphReader,
  type Link,
  type Schema,
} from '@platform/core/model';
import { valueTexts } from '@platform/texts';
import { fieldsOf, limitsOf, valueAt, type Fault, type Field } from '../fields/field.ts';
import { refText } from '../messages/message-text.ts';

const known = new WeakMap<Schema, Map<string, Schema>>();

/** The schema with the relation in the place of a type, because that is what `fieldsOf` reads. */
function schemaFor(schema: Schema, relation: string): Schema | undefined {
  const def = schemaIndex(schema).relations.get(relation);
  if (!def) return undefined;
  const all = known.get(schema) ?? new Map<string, Schema>();
  known.set(schema, all);
  const { module, props } = def;
  const made = all.get(relation) ?? {
    ...schema,
    types: [{ id: relation, module, file: '', linkable: false, props }],
  };
  all.set(relation, made);
  return made;
}

export function linkFieldsOf(graph: GraphReader, relation: string): readonly Field[] {
  const schema = schemaFor(graph.schema, relation);
  if (!schema) return [];
  return fieldsOf({ schema, project: graph.project }, relation).filter(({ path }) =>
    path.startsWith('props.'),
  );
}

/** What is wrong with a field of a link, as `faultOf` says it for objects. */
export function linkFaultOf(graph: GraphReader, link: Link, field: Field): Fault | undefined {
  const found = linkViolations(graph, link).find(({ path }) =>
    `${path.join('.')}.`.startsWith(`${field.path}.`),
  );
  if (!found) return undefined;
  const value = valueAt(link, field.path);
  const message = { key: `error.constraint.${found.code}`, params: { ...limitsOf(field) } };
  return {
    ...(value !== undefined && { raw: typeof value === 'string' ? value : JSON.stringify(value) }),
    sentence:
      found.code === 'wrong-type'
        ? valueTexts.faulty.string
        : refText(message, { type: field.type }),
  };
}
