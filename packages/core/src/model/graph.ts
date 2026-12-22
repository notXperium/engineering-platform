// The model: objects and links as a graph that never changes. A change gives a
// new graph that shares everything else with the old one.

import type { Id } from './identifiers.ts';
import { compareText, type JsonObject } from './json.ts';
import {
  normalizeLink,
  normalizeObject,
  normalizeProject,
  normalizeUnknown,
} from './normal-form.ts';
import { PersistentMap } from './persistent-map.ts';
import { keyOf, type Link, type ModelObject, type Project } from './record.ts';
import type { Schema } from './schema.ts';

/** Why a line is not part of the model (01-datenschema.md, section 3). */
export type SetAsideReason =
  | 'not-an-object'
  /** Holds a number or a nesting that would not survive reading and writing. */
  | 'unsupported-value'
  | 'invalid-id'
  | 'foreign-type'
  | 'duplicate-id'
  | 'id-in-two-files'
  | LinkProblem;

export type LinkProblem =
  | 'missing-end'
  | 'forbidden-ends'
  | 'same-ends'
  | 'root-with-parent'
  | 'duplicate-link'
  /** For the structure: a second parent. */
  | 'too-many-incoming'
  | 'cycle';

/** A line that was left out of the model. It is kept word for word. */
export interface SetAsideLine {
  /** Name of the data file without ending, as in the schema. */
  readonly file: string;
  /** Number of the line when the file was read, starting at 1. */
  readonly line: number;
  readonly text: string;
  readonly reason: SetAsideReason;
}

/** What reading the files brought to light besides the model itself. */
export interface LoadNotes {
  /** In the order in which the lines stood in their files. */
  readonly setAside: readonly SetAsideLine[];
  /** The line of the root element was damaged or missing; a replacement is in use. */
  readonly rootReplaced: boolean;
  /** Names of data files that belong to no type of the schema. Nobody touches them. */
  readonly unknownFiles: readonly string[];
  /** Content of schema.json. Format version 1 only keeps it. */
  readonly schemaExtension: JsonObject;
}

export type Direction = 'out' | 'in' | 'both';

export interface LinkFilter {
  /** Relation type; without it, all of them. */
  readonly type?: string;
  /** Seen from the object. "out": the object is the source. Default: "both". */
  readonly direction?: Direction;
}

/** Everything that only reads the model. All lists ascend by id. */
export interface GraphReader {
  readonly schema: Schema;
  readonly project: Project;
  readonly notes: LoadNotes;
  object(id: Id): ModelObject | undefined;
  link(id: Id): Link | undefined;
  /** All objects, or those of one type. */
  objects(type?: string): readonly ModelObject[];
  /** All links, or those of one relation type. */
  links(type?: string): readonly Link[];
  /** More than one object only if the short name was given twice. */
  objectsWithKey(key: string): readonly ModelObject[];
  linksOf(id: Id, filter?: LinkFilter): readonly Link[];
  /** The objects at the other ends of linksOf, each once. */
  neighbors(id: Id, filter?: LinkFilter): readonly ModelObject[];
  /**
   * All objects that can be reached along one relation type, nearest first,
   * without the start. "in" along "contains" gives the chain of parents.
   */
  reachable(id: Id, type: string, direction: Direction): readonly ModelObject[];
  /** A shortest way from one object to another, both included. */
  path(from: Id, to: Id, type: string, direction: Direction): readonly ModelObject[] | undefined;
}

export interface GraphChange {
  readonly project?: Project;
  readonly notes?: LoadNotes;
  /** Added, or put in the place of the object with the same id. */
  readonly putObjects?: readonly ModelObject[];
  readonly deleteObjects?: readonly Id[];
  readonly putLinks?: readonly Link[];
  readonly deleteLinks?: readonly Id[];
}

/**
 * A graph holds every record in normal form. It does not judge what it holds:
 * the rules stand in violation.ts and link-rules.ts.
 */
export interface Graph extends GraphReader {
  /** The graph after a change. This one stays as it is. */
  with(change: GraphChange): Graph;
}

export interface GraphContent {
  readonly schema: Schema;
  readonly project: Project;
  readonly objects?: readonly ModelObject[];
  readonly links?: readonly Link[];
  readonly notes?: LoadNotes;
}

export const noNotes: LoadNotes = {
  setAside: [],
  rootReplaced: false,
  unknownFiles: [],
  schemaExtension: {},
};

/** A copy that neither the caller nor a reader of the graph can change. */
function frozenNotes(notes: LoadNotes): LoadNotes {
  return Object.freeze({
    setAside: Object.freeze(notes.setAside.map((line) => Object.freeze({ ...line }))),
    rootReplaced: notes.rootReplaced,
    unknownFiles: Object.freeze([...notes.unknownFiles]),
    schemaExtension: normalizeUnknown(notes.schemaExtension),
  });
}

export function createGraph(content: GraphContent): Graph {
  const { schema, objects = [], links = [], notes = noNotes } = content;
  return emptyGraph(schema, normalizeProject(content.project), notes).with({
    putObjects: objects,
    putLinks: links,
  });
}

/** Like createGraph, for records that are already in normal form. */
export function createNormalGraph(content: Required<GraphContent>): Graph {
  const { schema, project, notes, objects, links } = content;
  return emptyGraph(schema, project, notes).withNormal({ putObjects: objects, putLinks: links });
}

function emptyGraph(schema: Schema, project: Project, notes: LoadNotes): ModelGraph {
  return new ModelGraph({
    schema,
    project,
    notes: frozenNotes(notes),
    objectsById: PersistentMap.empty(),
    linksById: PersistentMap.empty(),
    objectLists: PersistentMap.empty(),
    linkLists: PersistentMap.empty(),
  });
}

interface GraphState {
  readonly schema: Schema;
  readonly project: Project;
  readonly notes: LoadNotes;
  readonly objectsById: PersistentMap<Id, ModelObject>;
  readonly linksById: PersistentMap<Id, Link>;
  /** Sorted lists of objects: all, by type, by key. The names come from `lists`. */
  readonly objectLists: PersistentMap<string, readonly ModelObject[]>;
  /** Sorted lists of links: all, by type, by source, by target. */
  readonly linkLists: PersistentMap<string, readonly Link[]>;
}

const lists = {
  all: 'all',
  ofType: (type: string) => `type:${type}`,
  withKey: (key: string) => `key:${key}`,
  from: (id: Id) => `from:${id}`,
  to: (id: Id) => `to:${id}`,
};

function listsOfObject(object: ModelObject): string[] {
  const key = keyOf(object);
  const names = [lists.all, lists.ofType(object.type)];
  return key === undefined ? names : [...names, lists.withKey(key)];
}

function listsOfLink(link: Link): string[] {
  return [lists.all, lists.ofType(link.type), lists.from(link.source), lists.to(link.target)];
}

class ModelGraph implements Graph {
  readonly #state: GraphState;

  constructor(state: GraphState) {
    this.#state = state;
  }

  get schema(): Schema {
    return this.#state.schema;
  }

  get project(): Project {
    return this.#state.project;
  }

  get notes(): LoadNotes {
    return this.#state.notes;
  }

  object(id: Id): ModelObject | undefined {
    return this.#state.objectsById.get(id);
  }

  link(id: Id): Link | undefined {
    return this.#state.linksById.get(id);
  }

  objects(type?: string): readonly ModelObject[] {
    return this.#state.objectLists.get(type === undefined ? lists.all : lists.ofType(type)) ?? [];
  }

  links(type?: string): readonly Link[] {
    return this.#state.linkLists.get(type === undefined ? lists.all : lists.ofType(type)) ?? [];
  }

  objectsWithKey(key: string): readonly ModelObject[] {
    return this.#state.objectLists.get(lists.withKey(key)) ?? [];
  }

  linksOf(id: Id, { type, direction = 'both' }: LinkFilter = {}): readonly Link[] {
    const outgoing = direction === 'in' ? [] : (this.#state.linkLists.get(lists.from(id)) ?? []);
    const incoming = direction === 'out' ? [] : (this.#state.linkLists.get(lists.to(id)) ?? []);
    const links =
      outgoing.length > 0 && incoming.length > 0
        ? [...outgoing, ...incoming.filter((link) => link.source !== id)].sort(byId)
        : [...outgoing, ...incoming];
    return type === undefined ? links : links.filter((link) => link.type === type);
  }

  neighbors(id: Id, filter?: LinkFilter): readonly ModelObject[] {
    const ids = new Set(this.linksOf(id, filter).map((link) => otherEnd(link, id)));
    return [...ids]
      .map((other) => this.object(other))
      .filter((object) => object !== undefined)
      .sort(byId);
  }

  reachable(id: Id, type: string, direction: Direction): readonly ModelObject[] {
    const [, ...found] = this.#search(id, type, direction).keys();
    return found.map((other) => this.object(other)).filter((object) => object !== undefined);
  }

  path(from: Id, to: Id, type: string, direction: Direction): readonly ModelObject[] | undefined {
    const cameFrom = this.#search(from, type, direction, to);
    if (!cameFrom.has(to)) return undefined;
    const way: ModelObject[] = [];
    for (let id: Id | undefined = to; id !== undefined; id = cameFrom.get(id)) {
      const object = this.object(id);
      if (!object) return undefined;
      way.unshift(object);
    }
    return way;
  }

  /** Breadth first. Gives for each object found the one before it, up to `goal`. */
  #search(start: Id, type: string, direction: Direction, goal?: Id): Map<Id, Id | undefined> {
    const cameFrom = new Map<Id, Id | undefined>([[start, undefined]]);
    // A map also visits entries that are added while it is walked through.
    for (const id of cameFrom.keys()) {
      if (id === goal) break;
      for (const { id: next } of this.neighbors(id, { type, direction })) {
        if (!cameFrom.has(next)) cameFrom.set(next, id);
      }
    }
    return cameFrom;
  }

  with(change: GraphChange): Graph {
    const { schema } = this.#state;
    return this.withNormal({
      ...change,
      ...(change.project && { project: normalizeProject(change.project) }),
      putObjects: (change.putObjects ?? []).map((object) => normalizeObject(schema, object)),
      putLinks: (change.putLinks ?? []).map((link) => normalizeLink(schema, link)),
    });
  }

  withNormal(change: GraphChange): Graph {
    const state = this.#state;
    const objects = replace(
      state.objectsById,
      state.objectLists,
      listsOfObject,
      change.deleteObjects,
      change.putObjects,
    );
    const links = replace(
      state.linksById,
      state.linkLists,
      listsOfLink,
      change.deleteLinks,
      change.putLinks,
    );
    return new ModelGraph({
      schema: state.schema,
      project: change.project ?? state.project,
      notes: change.notes ? frozenNotes(change.notes) : state.notes,
      objectsById: objects.byId,
      objectLists: objects.lists,
      linksById: links.byId,
      linkLists: links.lists,
    });
  }
}

export function otherEnd(link: Link, id: Id): Id {
  return link.source === id ? link.target : link.source;
}

function byId(a: { readonly id: Id }, b: { readonly id: Id }): number {
  return compareText(a.id, b.id);
}

/** Deletes and puts records in the map by id and in all lists they belong to. */
function replace<T extends { readonly id: Id }>(
  byIdBefore: PersistentMap<Id, T>,
  listsBefore: PersistentMap<string, readonly T[]>,
  listsOf: (record: T) => string[],
  deleted: readonly Id[] = [],
  put: readonly T[] = [],
): { byId: PersistentMap<Id, T>; lists: PersistentMap<string, readonly T[]> } {
  const changed = new Map<Id, T | undefined>();
  for (const id of deleted) changed.set(id, undefined);
  for (const record of put) changed.set(record.id, record);

  const drafts = new Map<string, T[]>();
  const draft = (name: string): T[] => {
    const known = drafts.get(name);
    if (known) return known;
    const copy = [...(listsBefore.get(name) ?? [])];
    drafts.set(name, copy);
    return copy;
  };
  for (const [id, record] of changed) {
    const before = byIdBefore.get(id);
    if (before) for (const name of listsOf(before)) removeSorted(draft(name), id);
    if (record) for (const name of listsOf(record)) insertSorted(draft(name), record);
  }
  const listChanges = new Map(
    [...drafts].map(([name, list]) => [name, list.length > 0 ? Object.freeze(list) : undefined]),
  );
  return { byId: byIdBefore.with(changed), lists: listsBefore.with(listChanges) };
}

function insertSorted<T extends { readonly id: Id }>(list: T[], record: T): void {
  const last = list.at(-1);
  if (!last || last.id < record.id) list.push(record);
  else list.splice(positionOf(list, record.id), 0, record);
}

function removeSorted<T extends { readonly id: Id }>(list: T[], id: Id): void {
  const position = positionOf(list, id);
  if (list[position]?.id === id) list.splice(position, 1);
}

/** Position of the first record that does not come before `id`. */
function positionOf(list: readonly { readonly id: Id }[], id: Id): number {
  let low = 0;
  let high = list.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if ((list[middle]?.id ?? id) < id) low = middle + 1;
    else high = middle;
  }
  return low;
}
