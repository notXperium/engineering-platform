// Steps that several commands need: create and delete objects and links with
// everything that belongs to it. A command never calls another command, so the
// commands of the modules use these as well.

import {
  referencesTo,
  schemaIndex,
  type FieldPath,
  type Id,
  type JsonObject,
  type JsonValue,
  type Link,
  type ModelObject,
  type PropDefs,
} from '../model/index.ts';
import { isJsonList, isJsonObject } from '../model/json.ts';
import { issue, refuse } from './command-error.ts';
import type { Transaction } from './command.ts';
import { changeLinks, dropPositions, stalePositions } from './positions.ts';

const VARIANT_TYPE = 'variant';

export interface NewObject {
  readonly type: string;
  readonly title: string;
  /** An identifier that is new in the project. Without it, the object gets a fresh one. */
  readonly id?: Id | undefined;
  /** Default: the first status of the type. */
  readonly status?: string | undefined;
  readonly variants?: readonly Id[] | undefined;
  readonly props?: JsonObject | undefined;
  readonly description?: string | undefined;
}

export interface CreatedObject {
  readonly id: Id;
  /** Only objects of a type with a prefix have a short name. */
  readonly key?: string;
}

/** Adds an object with its short name, its first status and the defaults of the schema. */
export function createObject(tx: Transaction, input: NewObject): CreatedObject {
  const type = schemaIndex(tx.graph.schema).types.get(input.type);
  if (!type) return refuseUnknownType(input.type);
  const id = freeId(tx, input.id);
  const key = type.keyPrefix === undefined ? undefined : tx.nextKey(type.keyPrefix);
  // null leaves a field out.
  tx.putObject({
    id,
    type: type.id,
    key: key ?? null,
    title: input.title,
    status: input.status ?? type.statuses?.[0] ?? null,
    variants: input.variants ?? null,
    props: withDefaults(tx, type.props, input.props ?? {}),
    description: input.description ?? null,
  });
  return key === undefined ? { id } : { id, key };
}

/** The current time where the schema wants it and nothing was given. Other defaults are never stored. */
function withDefaults(tx: Transaction, defs: PropDefs, props: JsonObject): JsonObject {
  const times = Object.entries(defs)
    .filter(([, def]) => def.type === 'datetime' && def.default === 'now')
    .filter(([name]) => (props[name] ?? '') === '')
    .map(([name]) => [name, tx.now()] as const);
  return { ...props, ...Object.fromEntries(times) };
}

export interface NewLink {
  readonly type: string;
  readonly source: Id;
  readonly target: Id;
  readonly id?: Id | undefined;
  readonly variants?: readonly Id[] | undefined;
  readonly props?: JsonObject | undefined;
}

export function createLink(tx: Transaction, input: NewLink): { readonly id: Id } {
  if (!schemaIndex(tx.graph.schema).relations.has(input.type)) return refuseUnknownType(input.type);
  requireObject(tx, input.source, 'source');
  requireObject(tx, input.target, 'target');
  const link: Link = {
    id: freeId(tx, input.id),
    type: input.type,
    source: input.source,
    target: input.target,
    variants: input.variants ?? null,
    props: input.props ?? null,
  };
  changeLinks(tx, [link], () => tx.putLink(link));
  return { id: link.id };
}

/** The object, or a refusal that names the field of the input. */
export function requireObject(tx: Transaction, id: Id, field: string): ModelObject {
  return tx.graph.object(id) ?? refuseMissing('object', id, field);
}

export function requireLink(tx: Transaction, id: Id, field: string): Link {
  return tx.graph.link(id) ?? refuseMissing('link', id, field);
}

function refuseMissing(kind: 'object' | 'link', id: Id, field: string): never {
  return refuse('not-found', [issue('not-found', kind, { path: [field], params: { id } })]);
}

function refuseUnknownType(type: string): never {
  const details = { path: ['type'], params: { type } };
  return refuse('constraint', [issue('constraint', 'unknown-type', details)]);
}

/** The given identifier or a fresh one. Writing under one in use would replace what is there. */
function freeId(tx: Transaction, given: Id | undefined): Id {
  const id = given ?? tx.newId();
  const { graph } = tx;
  if (graph.object(id) ?? graph.link(id) ?? (graph.project.id === id || undefined)) {
    return refuse('constraint', [issue('constraint', 'id-taken', { path: ['id'] })]);
  }
  return id;
}

/** Deletes links, and the positions in views that mean nothing without them. */
export function deleteLinks(tx: Transaction, links: readonly Link[]): void {
  changeLinks(tx, links, () => {
    for (const { id } of links) tx.deleteLink(id);
  });
}

/**
 * Deletes objects with their links, their positions in all views and all
 * references to them in properties. Says how many links that were. Refuses if
 * something that stays is meant for a variant that would go: it would then be
 * meant for all of them.
 */
export function deleteObjects(tx: Transaction, ids: Iterable<Id>): { readonly links: number } {
  const objects = new Set(ids);
  const links = new Map(
    [...objects].flatMap((id) => tx.graph.linksOf(id)).map((link) => [link.id, link]),
  );
  const references = referencesTo(tx.graph, objects).filter(
    ({ id }) => !objects.has(id) && !links.has(id),
  );
  for (const { target, path, kind, id } of references) {
    // The position of a node ends with the id itself; it says nothing about variants.
    if (tx.graph.object(target)?.type !== VARIANT_TYPE || path.at(-1) === target) continue;
    const params = { [kind]: id };
    refuse('constraint', [issue('constraint', 'variant-in-use', { objectId: target, params })]);
  }

  const stale = stalePositions(tx, [...links.values()], () => {
    for (const id of links.keys()) tx.deleteLink(id);
  });
  // Every record is written after this and read before: that saves a view with many positions
  // from being brought into normal form twice.
  const { graph } = tx;
  for (const [id, found] of Map.groupBy(references, ({ id }) => id)) {
    const paths = found.map(({ path }) => path);
    const object = graph.object(id);
    const link = graph.link(id);
    if (object) tx.putObject(without(object, paths) as unknown as ModelObject);
    if (link) tx.putLink(without(link, paths) as unknown as Link);
  }
  dropPositions(tx, graph, stale);
  for (const id of objects) tx.deleteObject(id);
  return { links: links.size };
}

/** The value without what stands at these places. */
function without(value: JsonValue, places: readonly FieldPath[]): JsonValue {
  if (places.length === 0) return value;
  const byStep = Map.groupBy(places, ([step]) => step);
  const keep = (step: string | number, item: JsonValue): readonly JsonValue[] => {
    const inside = (byStep.get(step) ?? []).map((place) => place.slice(1));
    return inside.some((place) => place.length === 0) ? [] : [without(item, inside)];
  };
  if (isJsonList(value)) return value.flatMap((item, index) => keep(index, item));
  if (!isJsonObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, item]) =>
      keep(key, item ?? null).map((kept) => [key, kept] as const),
    ),
  );
}
