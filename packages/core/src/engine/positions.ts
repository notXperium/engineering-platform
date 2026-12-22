// Stored positions in graph views (01-datenschema.md, section 7.6). A position
// counts from the corner of a box. Once it would count from another box, it
// means nothing any more, and the command that causes this drops it.

import {
  boxOf,
  propsOf,
  STRUCTURE_RELATION,
  type GraphReader,
  type Id,
  type Link,
  type ModelObject,
} from '../model/index.ts';
import { END_RELATION } from '../model/boxes.ts';
import { isJsonObject, type JsonObject } from '../model/json.ts';
import type { Transaction } from './command.ts';

export const VIEW_TYPE = 'view';

/** The stored positions of a graph view, by the id of the object. */
export function nodesOf(view: ModelObject): JsonObject {
  const nodes = propsOf(view)['nodes'];
  return isJsonObject(nodes) ? nodes : {};
}

/**
 * Runs `step`, which adds, moves or removes these links, and then drops every
 * position that would count from another box now. A new position that comes
 * with the change is set after this.
 */
export function changeLinks(tx: Transaction, links: readonly Link[], step: () => void): void {
  const stale = stalePositions(tx, links, step);
  dropPositions(tx, tx.graph, stale);
}

/** Runs `step` and gives the placed objects that belong to another box after it. */
export function stalePositions(
  tx: Transaction,
  links: readonly Link[],
  step: () => void,
): ReadonlySet<Id> {
  const { graph } = tx;
  const placed = graph.objects(VIEW_TYPE).map(nodesOf);
  const boxes = new Map(
    [...concernedBy(graph, links)]
      .filter((id) => placed.some((nodes) => Object.hasOwn(nodes, id)))
      .map((id) => [id, boxOf(graph, id)]),
  );
  step();
  const after = boxes.size > 0 ? tx.graph : graph;
  return new Set([...boxes.keys()].filter((id) => boxOf(after, id) !== boxes.get(id)));
}

/** Drops the positions of these objects in all views, as `graph` has them. */
export function dropPositions(tx: Transaction, graph: GraphReader, ids: ReadonlySet<Id>): void {
  if (ids.size === 0) return;
  for (const view of graph.objects(VIEW_TYPE)) {
    const nodes = nodesOf(view);
    const dropped = [...ids].filter((id) => Object.hasOwn(nodes, id));
    if (dropped.length === 0) continue;
    const patch = Object.fromEntries(dropped.map((id) => [id, null]));
    tx.patchObject(view.id, { props: { nodes: patch } });
  }
}

/** The objects whose box may be another one when these links change. */
function concernedBy(graph: GraphReader, links: readonly Link[]): ReadonlySet<Id> {
  const found = new Set<Id>();
  for (const { type, source, target } of links) {
    if (type === END_RELATION) found.add(source);
    if (type !== STRUCTURE_RELATION) continue;
    found.add(target);
    // The element takes along what is inside it, and with that the ends of interfaces.
    const inside = graph.reachable(target, STRUCTURE_RELATION, 'out').map(({ id }) => id);
    for (const element of [target, ...inside]) {
      const ends = graph.linksOf(element, { type: END_RELATION, direction: 'in' });
      for (const end of ends) found.add(end.source);
    }
  }
  return found;
}
