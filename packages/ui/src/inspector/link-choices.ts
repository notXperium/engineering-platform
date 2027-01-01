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
  type Link,
  type LinkFilter,
  type ModelObject,
  type RelationDef,
  type Schema,
} from '@platform/core/model';
import type { CommandCall, LinkLook } from '@platform/extension-api/ui';
import { linkSearchText, relationTexts } from '@platform/texts';
import { compareSortValues } from '../fields/value-text.ts';

/** A relation, seen from one of its ends. "out": the object is where the link starts. */
export interface LinkSide {
  readonly relation: RelationDef;
  readonly direction: 'out' | 'in';
  /** What the module of the relation says about it. */
  readonly look?: LinkLook | undefined;
}

export const sideName = (relation: string, direction: 'out' | 'in'): string =>
  `${relation}.${direction}`;
export const nameOfSide = ({ relation, direction }: LinkSide): string =>
  sideName(relation.id, direction);

/**
 * Whether a link of this relation can be made by choosing an object and nothing
 * else. `link.create` refuses one without a property that has to be there, and
 * nobody here can ask for it yet.
 */
export const canBeAdded = ({ props }: RelationDef): boolean =>
  Object.values(props).every(({ required }) => required !== true);

/** The ways to link an object of this type, in the order that the modules give. */
export const sidesOf = (
  schema: Schema,
  type: string,
  looks?: readonly LinkLook[],
): readonly LinkSide[] =>
  knownSidesOf(schema, type, looks).filter(({ relation }) => canBeAdded(relation));

/** The same with the links that an object can have but that cannot be added here. */
export function knownSidesOf(
  schema: Schema,
  type: string,
  looks: readonly LinkLook[] = [],
): readonly LinkSide[] {
  const sideOf = (relation: RelationDef, direction: 'out' | 'in'): LinkSide => ({
    relation,
    direction,
    look: looks.find((one) => one.relation === relation.id && one.direction === direction),
  });
  const place = ({ look }: LinkSide) => look?.order ?? Infinity;
  return schema.relations
    .flatMap((relation) => [
      ...(allowsType(schema, relation.from, type) ? [sideOf(relation, 'out')] : []),
      // Read from either end, it says the same.
      ...(allowsType(schema, relation.to, type) && relation.symmetric !== true
        ? [sideOf(relation, 'in')]
        : []),
    ])
    .toSorted((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)));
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
 * The search asks the rules for each pair, and the window stands still
 * meanwhile: in a project with 5,000 objects about a third of a second for this
 * many ("link-choices-speed.test.ts"). For more, "Link to" is off.
 */
export const MOST_LINKED_AT_ONCE = 100;

/** The part of a graph that the rules about links need. */
type Surroundings = Parameters<typeof linkProblem>[0];

/** A search asks for the same objects and links again and again: each is looked up once. */
function lookingUpOnce(graph: GraphReader): Surroundings {
  const objects = new Map<Id, ModelObject | undefined>();
  const links = new Map<string, Map<Id, readonly Link[]>>();
  const { schema, project } = graph;
  return {
    schema,
    project,
    object: (id) => {
      if (!objects.has(id)) objects.set(id, graph.object(id));
      return objects.get(id);
    },
    linksOf: (id, filter = {}) => {
      const name = `${filter.type ?? ''}.${filter.direction ?? ''}`;
      const known = links.get(name) ?? new Map<Id, readonly Link[]>();
      links.set(name, known);
      const found = known.get(id) ?? graph.linksOf(id, filter);
      known.set(id, found);
      return found;
    },
  };
}

/** As it would be with these links, each in the place of the one with the same identifier. */
function withLinks(around: Surroundings, added: readonly Link[]): Surroundings {
  const ids = new Set(added.map(({ id }) => id));
  return {
    ...around,
    linksOf: (id, { type, direction = 'both' } = {}) => [
      ...around
        .linksOf(id, { ...(type !== undefined && { type }), direction })
        .filter((link) => !ids.has(link.id)),
      ...added.filter(
        (link) =>
          (type === undefined || link.type === type) &&
          ((direction !== 'in' && link.source === id) ||
            (direction !== 'out' && link.target === id)),
      ),
    ],
  };
}

/** The link that an object can have only once and that is put somewhere else (`move`). */
const movedLink = (graph: Pick<GraphReader, 'linksOf'>, own: Id, side: LinkSide) =>
  side.look?.move && graph.linksOf(own, filterOf(side))[0];

/**
 * Whether all of these objects can be linked to another one in one step. Each
 * link has to keep the rules, and all of them together as well: an element can
 * be put into one other element only, not into each of two.
 */
function isAllowed(graph: GraphReader, own: readonly Id[], side: LinkSide) {
  const around = lookingUpOnce(graph);
  const moved = own.map((one) => movedLink(around, one, side));
  return ({ id: other }: ModelObject): boolean => {
    const isThere = moved.map((link, place) => link && otherEnd(link, own[place] ?? '') === other);
    if (isThere.every((one) => one)) return false;
    const links: Link[] = [];
    for (const [place, one] of own.entries()) {
      if (isThere[place]) continue;
      const id = moved[place]?.id ?? `new-${String(place)}`;
      const link = { id, ...linkInput(side, one, other) };
      if (linkProblem(around, link) !== undefined) return false;
      links.push(link);
    }
    const [last, ...others] = links.toReversed();
    return (
      last === undefined ||
      others.length === 0 ||
      linkProblem(withLinks(around, others), last) === undefined
    );
  };
}

/** The objects that all of these objects together can be linked to in this way, by their keys. */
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
export function hasTargets(graph: GraphReader, own: readonly Id[], side: LinkSide): boolean {
  const isPossible = isAllowed(graph, own, side);
  return farTypes(graph.schema, side).some((type) => graph.objects(type).some(isPossible));
}

/** Those that can be taken out of where they are, without going anywhere else. */
export const loosenable = (graph: GraphReader, own: readonly Id[], side: LinkSide): readonly Id[] =>
  own.filter((one) => movedLink(graph, one, side) !== undefined);

/** Links the object to another one. null: only out of where it is. */
export function commandFor(side: LinkSide, own: Id, other: Id | null): CommandCall {
  if (side.look?.move) return side.look.move(own, other);
  if (other === null) throw new Error('Only a link that can be moved can be taken out');
  return { name: 'link.create', input: linkInput(side, own, other) };
}

/** The same for several objects, as one step. `type` is what they are called together. */
export function stepFor(
  side: LinkSide,
  own: readonly Id[],
  other: Id | null,
  type: string,
): CommandCall {
  const commands = own.map((one) => commandFor(side, one, other));
  const [only, ...others] = commands;
  if (only && others.length === 0) return only;
  const count = own.length;
  const label = side.look?.move
    ? { key: 'command.object.update', params: { type, count } }
    : { key: 'command.link.create', params: { count } };
  return {
    name: 'batch',
    input: { commands: commands.map(({ name, input }) => ({ name, input })), label },
  };
}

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
export const isWanted = (type: string, { look }: LinkSide): boolean =>
  look?.wantedBy?.includes(type) === true;
