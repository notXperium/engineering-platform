// Which records point to an object from one of their fields. Links point to
// their ends as well; for that there is GraphReader.linksOf.

import type { GraphReader } from './graph.ts';
import type { Id } from './identifiers.ts';
import { isJsonList, isJsonObject, ownValue, type JsonValue } from './json.ts';
import { commonFieldDefs, propsOf, type Link, type ModelObject } from './record.ts';
import { schemaIndex, type PropDef, type PropDefs } from './schema.ts';
import type { FieldPath } from './violation.ts';

export interface Reference {
  /** The id that is pointed to. */
  readonly target: Id;
  /** The record that points to it: an object or a link, and its id. */
  readonly kind: 'object' | 'link';
  readonly id: Id;
  /**
   * Where in the record. For a value it is the place of the id, such as
   * ["props", "scope"] or ["variants", 0]; for an entry of a map the place of
   * the entry, such as ["props", "nodes", "<id>"].
   */
  readonly path: FieldPath;
}

/**
 * All references to these ids in fields the schema knows: values of type
 * "ref", keys of a map by id, variants. Objects first, then links, each by id.
 * One call looks at every record, so ask for all ids at once.
 */
export function referencesTo(graph: GraphReader, ids: Iterable<Id>): readonly Reference[] {
  const targets = new Set(ids);
  if (targets.size === 0) return [];
  const { types, relations } = schemaIndex(graph.schema);
  const found: Reference[] = [];
  const search = (
    kind: Reference['kind'],
    record: ModelObject | Link,
    defs: readonly (readonly [string, PropDef])[],
  ): void => {
    const report = (target: Id, path: FieldPath): void => {
      if (targets.has(target)) found.push({ target, kind, id: record.id, path });
    };
    visit(record.variants, commonFieldDefs.variants, ['variants'], report);
    if (defs.length === 0) return;
    const props = propsOf(record);
    for (const [name, def] of defs) visit(ownValue(props, name), def, ['props', name], report);
  };

  const objectDefs = referringDefs(types);
  for (const object of graph.objects()) {
    search('object', object, objectDefs.get(object.type) ?? []);
  }
  const linkDefs = referringDefs(relations);
  for (const link of graph.links()) search('link', link, linkDefs.get(link.type) ?? []);
  return found;
}

/** Of each type only the properties that can hold a reference; most types have none. */
function referringDefs(
  owners: ReadonlyMap<string, { readonly props: PropDefs }>,
): ReadonlyMap<string, readonly (readonly [string, PropDef])[]> {
  return new Map(
    [...owners].map(([id, { props }]) => [
      id,
      Object.entries(props).filter(([, def]) => canRefer(def)),
    ]),
  );
}

function canRefer(def: PropDef): boolean {
  if (def.type === 'ref') return true;
  if (def.type === 'map') return def.keys === 'id' || canRefer(def.of);
  if (def.type === 'list') return canRefer(def.of);
  return def.type === 'object' && Object.values(def.fields).some(canRefer);
}

function visit(
  value: JsonValue | undefined,
  def: PropDef,
  path: FieldPath,
  report: (target: Id, path: FieldPath) => void,
): void {
  if (def.type === 'ref' && typeof value === 'string') report(value, path);
  if (def.type === 'list' && isJsonList(value)) {
    for (const [index, item] of value.entries()) visit(item, def.of, [...path, index], report);
  }
  if (def.type === 'object' && isJsonObject(value)) {
    for (const [name, field] of Object.entries(def.fields)) {
      visit(ownValue(value, name), field, [...path, name], report);
    }
  }
  if (def.type === 'map' && isJsonObject(value)) {
    for (const key of Object.keys(value)) {
      if (def.keys === 'id') report(key, [...path, key]);
      visit(value[key], def.of, [...path, key], report);
    }
  }
}
