// The rows of the structure tree: what contains what (docs/design.md, 10.8;
// 01-datenschema.md, section 8.1).

import {
  keyOf,
  parseKey,
  STRUCTURE_RELATION,
  titleOf,
  type GraphReader,
  type Id,
  type ModelObject,
} from '@platform/core/model';

export type TreeLine =
  | {
      readonly kind: 'element';
      readonly key: Id;
      readonly element: ModelObject;
      /** 0 for the device and for what is not placed. */
      readonly level: number;
      readonly children: number;
      readonly isOpen: boolean;
      readonly isPlaced: boolean;
      /** Which one of its neighbors it is, and how many there are. */
      readonly position: number;
      readonly siblings: number;
    }
  | { readonly kind: 'heading'; readonly key: string; readonly count: number };

export const NOT_PLACED = 'not-placed';

const inStructure = { type: STRUCTURE_RELATION } as const;

/** In the order of their keys, which is the order in which they were made. */
function inOrder(elements: readonly ModelObject[]): readonly ModelObject[] {
  const place = (element: ModelObject) => parseKey(keyOf(element) ?? '')?.number ?? Infinity;
  return elements.toSorted(
    (a, b) =>
      (place(a) === place(b) ? 0 : place(a) - place(b)) ||
      (titleOf(a) ?? '').localeCompare(titleOf(b) ?? '', 'en') ||
      (a.id < b.id ? -1 : 1),
  );
}

export function childrenOf(graph: GraphReader, id: Id): readonly ModelObject[] {
  return graph.neighbors(id, { ...inStructure, direction: 'out' });
}

/** The parents of an element, the nearest first. */
export function parentsOf(graph: GraphReader, id: Id): readonly Id[] {
  return graph.reachable(id, STRUCTURE_RELATION, 'in').map((element) => element.id);
}

/** Whether an element may be moved into this one, and would be somewhere else then. */
export function canMove(graph: GraphReader, id: Id, target: Id): boolean {
  return (
    id !== target &&
    id !== graph.project.root &&
    parentsOf(graph, id)[0] !== target &&
    !parentsOf(graph, target).includes(id)
  );
}

/** Whether an element lies in another one, and so can be taken out of it. */
export function canTakeOut(graph: GraphReader, id: Id): boolean {
  return parentsOf(graph, id).length > 0;
}

export function treeLines(
  graph: GraphReader,
  unplaced: readonly ModelObject[],
  closed: ReadonlySet<Id>,
  /** Keeps the group "Not placed" there, even if nothing is in it. */
  hasGroup: boolean,
): readonly TreeLine[] {
  const lines: TreeLine[] = [];
  const add = (elements: readonly ModelObject[], level: number, isPlaced: boolean) => {
    for (const [index, element] of inOrder(elements).entries()) {
      const children = childrenOf(graph, element.id);
      const isOpen = children.length > 0 && !closed.has(element.id);
      lines.push({
        kind: 'element',
        key: element.id,
        element,
        level,
        children: children.length,
        isOpen,
        isPlaced,
        position: index + 1,
        siblings: elements.length,
      });
      if (isOpen) add(children, level + 1, true);
    }
  };
  const root = graph.object(graph.project.root);
  if (root) add([root], 0, true);
  if (unplaced.length > 0 || hasGroup) {
    lines.push({ kind: 'heading', key: NOT_PLACED, count: unplaced.length });
    add(unplaced, 0, false);
  }
  return lines;
}
