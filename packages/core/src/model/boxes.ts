// Boxes of the system graph: elements lie inside of elements, and a position
// counts from the corner of a box (01-datenschema.md, section 7.6).

import type { GraphReader } from './graph.ts';
import type { Id } from './identifiers.ts';
import { ROOT_TYPE, STRUCTURE_RELATION } from './record.ts';

const INTERFACE_TYPE = 'interface';
/** From an interface to the elements at its ends. */
export const END_RELATION = 'connects';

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
