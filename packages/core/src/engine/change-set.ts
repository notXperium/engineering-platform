// What a command did (02-befehle.md, section 5): every changed record as it
// was before and as it is after.

import {
  compareText,
  type Graph,
  type Id,
  type Link,
  type ModelObject,
  type Project,
  type TextRef,
} from '../model/index.ts';
import { isSameJson } from './same-json.ts';

/** null: there was no such record before, or there is none after. */
export type Change =
  | {
      readonly kind: 'object';
      readonly id: Id;
      readonly before: ModelObject | null;
      readonly after: ModelObject | null;
    }
  | {
      readonly kind: 'link';
      readonly id: Id;
      readonly before: Link | null;
      readonly after: Link | null;
    }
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
  /** The command and its input as it was given. Missing for "external" and "sync". */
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
  for (const id of [...objects].sort(compareText)) {
    const change = { before: before.object(id) ?? null, after: after.object(id) ?? null };
    if (!isSameJson(change.before, change.after)) add({ kind: 'object', id, ...change });
  }
  for (const id of [...links].sort(compareText)) {
    const change = { before: before.link(id) ?? null, after: after.link(id) ?? null };
    if (!isSameJson(change.before, change.after)) add({ kind: 'link', id, ...change });
  }
  if (!isSameJson(before.project, after.project)) {
    add({ kind: 'project', before: before.project, after: after.project });
  }
  return Object.freeze(changes);
}
