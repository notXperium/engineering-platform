// Which links are possible between two objects, or from one object to any other
// (docs/design.md, section 9.7). The rules are those of the core.

import {
  allowsType,
  keyOf,
  linkProblem,
  ROOT_TYPE,
  schemaIndex,
  STRUCTURE_RELATION,
  type GraphReader,
  type Id,
  type ModelObject,
} from '@platform/core/model';
import { canBeAdded } from '../inspector/link-choices.ts';
import type { Interfaces } from './structure.ts';

export type LinkOption =
  /** A link that goes from `source` to `target`. */
  | { readonly kind: 'link'; readonly relation: string; readonly source: Id; readonly target: Id }
  /** A new interface between two elements. */
  | { readonly kind: 'interface'; readonly source: Id; readonly target: Id };

/** What is meant for elements first, then what links anything with anything. */
const relationsOf = ({ schema }: GraphReader) =>
  schema.relations
    .filter(canBeAdded)
    .toSorted((a, b) => Number(a.from === 'any') - Number(b.from === 'any'));

/** From the first object to the second one. A new interface comes last. */
export function optionsBetween(
  graph: GraphReader,
  { ends }: Interfaces,
  from: Id,
  to: Id,
): readonly LinkOption[] {
  const [start, goal] = [graph.object(from), graph.object(to)];
  if (!start || !goal || from === to) return [];
  const links = relationsOf(graph).flatMap(({ id }): LinkOption[] => {
    if (isPossible(graph, id, from, to)) {
      return [{ kind: 'link', relation: id, source: from, target: to }];
    }
    // An element pulled to an interface becomes one more end of it.
    if (id === ends && isPossible(graph, id, to, from)) {
      return [{ kind: 'link', relation: id, source: to, target: from }];
    }
    return [];
  });
  return start.type === ROOT_TYPE && goal.type === ROOT_TYPE
    ? [...links, { kind: 'interface', source: from, target: to }]
    : links;
}

/** What can be done with one object. `partOf` moves an element into another one. */
export type LinkChoice =
  | { readonly kind: 'link'; readonly relation: string }
  | { readonly kind: 'part-of' }
  | { readonly kind: 'interface' };

/**
 * `canLeave`: whether something can lie outside of everything in this view.
 * `scope`: the outermost element of a view of one part.
 */
export function choicesFor(
  graph: GraphReader,
  id: Id,
  canLeave: boolean,
  scope?: Id,
): readonly LinkChoice[] {
  const object = graph.object(id);
  if (!object) return [];
  const isElement = object.type === ROOT_TYPE;
  const choices: LinkChoice[] = [
    ...relationsOf(graph)
      .filter(({ from }) => allowsType(graph.schema, from, object.type))
      .map((relation) => ({ kind: 'link', relation: relation.id }) as const),
    ...(isElement ? [{ kind: 'part-of' } as const, { kind: 'interface' } as const] : []),
  ];
  return choices.filter(
    (choice) =>
      targetsOf(graph, id, choice, scope).length > 0 ||
      (choice.kind === 'part-of' && canLeave && isPlaced(graph, id)),
  );
}

/** Whether the element lies in another one, so that it can be taken out. */
export const isPlaced = (graph: GraphReader, id: Id): boolean =>
  graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'in' }).length > 0;

const byKey = new Intl.Collator('en', { numeric: true });

/**
 * The objects that this choice allows at the other end, by type and key. In a
 * view of one part, an element is not put outside of it: it would leave the view.
 */
export function targetsOf(
  graph: GraphReader,
  id: Id,
  choice: LinkChoice,
  scope?: Id,
): readonly ModelObject[] {
  return allowedFor(graph, id, choice, scope).toSorted(
    (a, b) => byKey.compare(a.type, b.type) || byKey.compare(keyOf(a) ?? '', keyOf(b) ?? ''),
  );
}

function allowedFor(
  graph: GraphReader,
  id: Id,
  choice: LinkChoice,
  scope: Id | undefined,
): readonly ModelObject[] {
  switch (choice.kind) {
    case 'interface':
      return graph.objects(ROOT_TYPE).filter((other) => other.id !== id);
    case 'part-of': {
      if (id === graph.project.root) return [];
      const [link] = graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'in' });
      const below = (element: Id) =>
        new Set(graph.reachable(element, STRUCTURE_RELATION, 'out').map((one) => one.id));
      const inside = below(id);
      const inView = scope === undefined ? undefined : below(scope).add(scope);
      return graph
        .objects(ROOT_TYPE)
        .filter((one) => one.id !== id && one.id !== link?.source && !inside.has(one.id))
        .filter((one) => inView?.has(one.id) ?? true);
    }
    case 'link': {
      const relation = schemaIndex(graph.schema).relations.get(choice.relation);
      if (!relation) return [];
      return graph
        .objects()
        .filter(({ type }) => allowsType(graph.schema, relation.to, type))
        .filter((other) => isPossible(graph, relation.id, id, other.id));
    }
  }
}

function isPossible(graph: GraphReader, type: string, source: Id, target: Id): boolean {
  return linkProblem(graph, { id: '', type, source, target }) === undefined;
}
