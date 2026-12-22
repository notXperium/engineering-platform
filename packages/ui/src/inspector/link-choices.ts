// Which links an object can have, and what may stand at their other end
// (docs/design.md, 8.9 and 11.5). The rules are those of the core.

import {
  allowsType,
  keyOf,
  linkProblem,
  otherEnd,
  parseKey,
  titleOf,
  type GraphReader,
  type Id,
  type JsonObject,
  type Link,
  type LinkFilter,
  type ModelObject,
  type RelationDef,
  type Schema,
} from '@platform/core/model';
import { linkSearchText, relationTexts } from '@platform/texts';
import { compareSortValues } from '../fields/value-text.ts';

/** A relation, seen from one of its ends. "out": the object is where the link starts. */
export interface LinkSide {
  readonly relation: RelationDef;
  readonly direction: 'out' | 'in';
}

export const sideName = (relation: string, direction: 'out' | 'in'): string =>
  `${relation}.${direction}`;
export const nameOfSide = ({ relation, direction }: LinkSide): string =>
  sideName(relation.id, direction);

/**
 * The order in which they stand below each other (muster/05-inspector.html).
 * What is not in here comes after them, in the order of the schema.
 */
const order = [
  'contains.in',
  'contains.out',
  'connects.out',
  'connects.in',
  'runs-on.out',
  'runs-on.in',
  'realizes.out',
  'realizes.in',
  'satisfies.out',
  'satisfies.in',
  'derives-from.out',
  'derives-from.in',
  'depends-on.out',
  'depends-on.in',
  'relates-to.out',
  'concerns.out',
  'concerns.in',
];

/** All that the schema allows for objects of this type. */
export function sidesOf(schema: Schema, type: string): readonly LinkSide[] {
  const place = (side: LinkSide) => {
    const found = order.indexOf(nameOfSide(side));
    return found < 0 ? order.length : found;
  };
  return schema.relations
    .flatMap((relation): LinkSide[] => [
      ...(allowsType(schema, relation.from, type) ? [{ relation, direction: 'out' } as const] : []),
      // Read from either end, it says the same.
      ...(allowsType(schema, relation.to, type) && relation.symmetric !== true
        ? [{ relation, direction: 'in' } as const]
        : []),
    ])
    .toSorted((a, b) => place(a) - place(b));
}

/** "Part of", as it reads from this end (17.5). */
export function readingOf({ relation, direction }: LinkSide): string {
  const known: Readonly<Record<string, { readonly forward: string; readonly backward: string }>> =
    relationTexts;
  const texts = Object.hasOwn(known, relation.id) ? known[relation.id] : undefined;
  return texts?.[direction === 'out' ? 'forward' : 'backward'] ?? relation.id;
}

export const filterOf = ({ relation, direction }: LinkSide): LinkFilter => ({
  type: relation.id,
  direction: relation.symmetric === true ? 'both' : direction,
});

/** What `link.create` wants to know. */
export function linkInput(
  { relation, direction }: LinkSide,
  own: Id,
  other: Id,
): { readonly type: string; readonly source: Id; readonly target: Id } {
  const [source, target] = direction === 'out' ? [own, other] : [other, own];
  return { type: relation.id, source, target };
}

/**
 * With more objects than this at once, asking for each pair whether the rules
 * allow it would take seconds in a large project. "Link to" is then off.
 */
export const MOST_LINKED_AT_ONCE = 50;

const isAllowed =
  (graph: GraphReader, own: readonly Id[], side: LinkSide) => (other: ModelObject) =>
    own.every(
      (one) => linkProblem(graph, { id: '', ...linkInput(side, one, other.id) }) === undefined,
    );

/** The objects that each of these objects can be linked to in this way, by their keys. */
export function targetsFor(
  graph: GraphReader,
  own: readonly Id[],
  side: LinkSide,
): readonly ModelObject[] {
  return farTypes(graph.schema, side)
    .flatMap((type) => graph.objects(type))
    .filter(isAllowed(graph, own, side))
    .toSorted(compareObjects);
}

/** Whether there is any; much faster than to look for all of them. */
export const hasTargets = (graph: GraphReader, own: readonly Id[], side: LinkSide): boolean =>
  farTypes(graph.schema, side).some((type) =>
    graph.objects(type).some(isAllowed(graph, own, side)),
  );

function farTypes(schema: Schema, { relation, direction }: LinkSide): readonly string[] {
  const end = direction === 'out' ? relation.to : relation.from;
  return schema.types.map(({ id }) => id).filter((type) => allowsType(schema, end, type));
}

/** "Elements and functions that can satisfy this requirement" */
export function searchTextOf(schema: Schema, side: LinkSide, own: string, count: number): string {
  return linkSearchText(side.relation.id, side.direction, farTypes(schema, side), own, count);
}

/** As in a table: by type, then by the number in the key, then by the title. */
export function compareObjects(a: ModelObject, b: ModelObject): number {
  const numberOf = (object: ModelObject) => parseKey(keyOf(object) ?? '')?.number ?? Infinity;
  return (
    compareSortValues(a.type, b.type) ||
    // Both can be without one.
    (numberOf(a) === numberOf(b) ? 0 : numberOf(a) - numberOf(b)) ||
    compareSortValues(titleOf(a) ?? '', titleOf(b) ?? '')
  );
}

/** A link of an object, with what stands at its other end. */
export interface LinkedObject {
  readonly link: Link;
  readonly other: ModelObject;
}

export function linkedObjects(
  graph: GraphReader,
  own: Id,
  side: LinkSide,
): readonly LinkedObject[] {
  return graph
    .linksOf(own, filterOf(side))
    .flatMap((link): LinkedObject[] => {
      const other = graph.object(otherEnd(link, own));
      return other ? [{ link, other }] : [];
    })
    .toSorted((a, b) => compareObjects(a.other, b.other));
}

/** Where a missing link means something, its group is there without one (11.5). */
const wanted: ReadonlySet<string> = new Set([
  'requirement:satisfies.in',
  'requirement:derives-from.out',
  'interface:connects.out',
  'function:realizes.in',
]);
export const isWanted = (type: string, side: LinkSide): boolean =>
  wanted.has(`${type}:${nameOfSide(side)}`);

/** The same link once more, to take back that it was deleted. */
export function contentOf({ id, type, source, target, props, variants }: Link): JsonObject {
  return {
    ...{ id, type, source, target },
    ...(props !== undefined && { props }),
    ...(variants !== undefined && { variants }),
  };
}
