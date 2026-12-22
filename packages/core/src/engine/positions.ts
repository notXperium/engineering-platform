// Stored positions in graph views (01-datenschema.md, section 7.6). A position
// counts from the corner of a box. Once it would count from another box, it
// means nothing any more, and the command that causes this drops it.

import {
  propsOf,
  ROOT_TYPE,
  STRUCTURE_RELATION,
  type GraphReader,
  type Id,
  type Link,
  type ModelObject,
} from '../model/index.ts';
import { isJsonObject, type JsonObject } from '../model/json.ts';
import type { Transaction } from './command.ts';

export const VIEW_TYPE = 'view';
const INTERFACE_TYPE = 'interface';
/** From an interface to the elements at its ends. */
const END_RELATION = 'connects';

/** The stored positions of a graph view, by the id of the object. */
export function nodesOf(view: ModelObject): JsonObject {
  const nodes = propsOf(view)['nodes'];
  return isJsonObject(nodes) ? nodes : {};
}

/**
 * The box from whose corner the position of an object counts. For an element it
 * is its parent, for an interface the innermost box that holds all its ends.
 * undefined: the canvas.
 */
export function boxOf(graph: GraphReader, id: Id): Id | undefined {
  const type = graph.object(id)?.type;
  if (type === ROOT_TYPE) return parentOf(graph, id);
  if (type !== INTERFACE_TYPE) return undefined;
  const ends = graph.linksOf(id, { type: END_RELATION, direction: 'out' });
  const [first = [], ...others] = ends.map(({ target }) => boxesAround(graph, target));
  return first.find((box) => others.every((boxes) => boxes.includes(box)));
}

function parentOf(graph: GraphReader, element: Id): Id | undefined {
  return graph.linksOf(element, { type: STRUCTURE_RELATION, direction: 'in' })[0]?.source;
}

/** From the parent up to the outermost box. */
function boxesAround(graph: GraphReader, element: Id): readonly Id[] {
  const boxes: Id[] = [];
  let box = parentOf(graph, element);
  // Inside a transaction the structure may run in a circle for a while.
  while (box !== undefined && !boxes.includes(box)) {
    boxes.push(box);
    box = parentOf(graph, box);
  }
  return boxes;
}

/**
 * Runs `step`, which adds, moves or removes these links, and then drops every
 * position that would count from another box now. A new position that comes
 * with the change is set after this.
 */
export function changeLinks(tx: Transaction, links: readonly Link[], step: () => void): void {
  const isMove = links.some(({ type }) => type === STRUCTURE_RELATION);
  const interfaces = new Set(
    links.filter(({ type }) => type === END_RELATION).map(({ source }) => source),
  );
  if (!isMove && interfaces.size === 0) {
    step();
    return;
  }
  const placed = new Set(tx.graph.objects(VIEW_TYPE).flatMap((view) => Object.keys(nodesOf(view))));
  // An element takes along whatever is inside it, so a move may concern every interface.
  const concerned = [...placed].filter((id) => isMove || interfaces.has(id));
  const boxes = new Map(concerned.map((id) => [id, boxOf(tx.graph, id)]));
  step();
  dropPositions(tx, new Set(concerned.filter((id) => boxOf(tx.graph, id) !== boxes.get(id))));
}

function dropPositions(tx: Transaction, ids: ReadonlySet<Id>): void {
  for (const view of tx.graph.objects(VIEW_TYPE)) {
    const dropped = Object.keys(nodesOf(view)).filter((id) => ids.has(id));
    if (dropped.length === 0) continue;
    const nodes = Object.fromEntries(dropped.map((id) => [id, null]));
    tx.patchObject(view.id, { props: { nodes } });
  }
}
