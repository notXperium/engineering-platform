// What a command did (02-befehle.md, section 5): every changed record as it
// was before and as it is after.

import {
  compareText,
  type Graph,
  type Id,
  type JsonObject,
  type Link,
  type ModelObject,
  type Project,
  type PropDef,
  type TextRef,
} from '../model/index.ts';
import { linkDef, objectDef, visitIds } from './record-defs.ts';
import { isSameJson } from './same-json.ts';

interface ChangeOfRecord {
  /**
   * Identifiers that the record pointed to, before or after, although there
   * was no such object at the time. Only a damaged project has them. They tell
   * undo which fault is an old one that may come back.
   */
  readonly missing?: readonly Id[];
}

/** null: there was no such record before, or there is none after. */
export type Change =
  | (ChangeOfRecord & {
      readonly kind: 'object';
      readonly id: Id;
      readonly before: ModelObject | null;
      readonly after: ModelObject | null;
    })
  | (ChangeOfRecord & {
      readonly kind: 'link';
      readonly id: Id;
      readonly before: Link | null;
      readonly after: Link | null;
    })
  | { readonly kind: 'project'; readonly before: Project; readonly after: Project };

export type Origin =
  | 'user'
  | 'undo'
  | 'redo'
  | 'ai'
  | 'import'
  | 'migration'
  /** The application itself, because something changed outside of it. */
  | 'external'
  | 'sync';

export interface ChangeSet {
  /** The revision of the model after the change. */
  readonly rev: number;
  readonly origin: Origin;
  /**
   * The command and its input as it was given. Missing for "sync", and for "external" unless the
   * service entered it late with an internal command, such as the new hash of a file.
   */
  readonly command?: { readonly name: string; readonly input: unknown };
  readonly label: TextRef;
  /** Objects by id, then links by id, then the project. */
  readonly changes: readonly Change[];
}

export function idOf(change: Change): Id {
  return change.kind === 'project' ? change.after.id : change.id;
}

/** How an issue says what it is about. */
export function aboutRecord(change: Change): { readonly objectId?: Id; readonly link?: Id } {
  if (change.kind === 'project') return {};
  return change.kind === 'object' ? { objectId: change.id } : { link: change.id };
}

/**
 * The difference between two states, looking only at the records with these
 * ids. The undo stack keeps it, so nobody can change it.
 */
export function changesBetween(
  before: Graph,
  after: Graph,
  objects: Iterable<Id>,
  links: Iterable<Id>,
): readonly Change[] {
  const changes: Change[] = [];
  const add = (change: Change): void => {
    changes.push(Object.freeze(change));
  };
  const { schema } = after;
  for (const id of [...objects].sort(compareText)) {
    const change = { before: before.object(id) ?? null, after: after.object(id) ?? null };
    if (isSameJson(change.before, change.after)) continue;
    const missing = [
      ...missingFrom(before, change.before, objectDef(schema, change.before?.type)),
      ...missingFrom(after, change.after, objectDef(schema, change.after?.type)),
    ];
    add({ kind: 'object', id, ...change, ...(missing.length > 0 && { missing }) });
  }
  for (const id of [...links].sort(compareText)) {
    const change = { before: before.link(id) ?? null, after: after.link(id) ?? null };
    if (isSameJson(change.before, change.after)) continue;
    const missing = [
      ...missingFrom(before, change.before, linkDef(schema, change.before?.type)),
      ...missingFrom(after, change.after, linkDef(schema, change.after?.type)),
    ];
    add({ kind: 'link', id, ...change, ...(missing.length > 0 && { missing }) });
  }
  if (!isSameJson(before.project, after.project)) {
    add({ kind: 'project', before: before.project, after: after.project });
  }
  return Object.freeze(changes);
}

/** What a record points to although the graph has no such object. */
function missingFrom(graph: Graph, record: JsonObject | null, def: PropDef): readonly Id[] {
  const missing: Id[] = [];
  if (record) {
    visitIds(record, def, (id) => {
      if (!graph.object(id)) missing.push(id);
    });
  }
  return missing;
}
