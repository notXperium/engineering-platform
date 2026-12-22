// Applies changes that were made once to a model that may have changed since:
// for undo, for redo, and by the service for steps that were not yet saved when
// the files changed from outside (02-befehle.md, section 6; 06-speicher.md,
// section 5). Only the fields that the changes changed count, all others stay.

import {
  counterOf,
  raiseCounter,
  type FieldPath,
  type Graph,
  type Id,
  type JsonValue,
  type Link,
  type ModelObject,
  type Project,
  type PropDef,
} from '../model/index.ts';
import { isJsonObject, ownValue } from '../model/json.ts';
import { aboutRecord, changesBetween, idOf, type Change } from './change-set.ts';
import {
  errorOf,
  hasIssues,
  issue,
  type CommandError,
  type CommandIssue,
} from './command-error.ts';
import { innerDef, linkDef, objectDef, projectDef } from './record-defs.ts';
import { replayIssues } from './result-check.ts';
import { isSameJson } from './same-json.ts';

export type AppliedChanges =
  | {
      readonly ok: true;
      readonly graph: Graph;
      /** What really changed: each record as it was just now and as it is after. */
      readonly changes: readonly Change[];
    }
  | { readonly ok: false; readonly error: CommandError };

/**
 * "forward" repeats the changes, "backward" takes them back; all of them or
 * none. Refuses with "conflict" if a field they changed holds something else
 * by now, and with "constraint" if the result would break the model.
 *
 * A field is every property by itself, and in objects and maps every key
 * again, such as the position of one node in a view. A list and a quantity are
 * one field. The counters of the short names never go back.
 */
export function applyChanges(
  graph: Graph,
  changes: readonly Change[],
  direction: 'forward' | 'backward',
): AppliedChanges {
  const aims = direction === 'forward' ? changes : changes.map(reversed);
  const conflicts: CommandIssue[] = [];
  const putObjects: ModelObject[] = [];
  const deleteObjects: Id[] = [];
  const putLinks: Link[] = [];
  const deleteLinks: Id[] = [];
  let { project } = graph;
  for (const aim of aims) {
    const report: Report = (code, path) =>
      conflicts.push(issue('conflict', code, { ...aboutRecord(aim), path }));
    if (aim.kind === 'project') project = mergeProject(project, aim.before, aim.after, report);
    if (aim.kind === 'object') {
      const def = objectDef(graph.schema, (aim.after ?? aim.before)?.type ?? '');
      const object = mergeRecord(graph.object(aim.id), aim.before, aim.after, def, report);
      if (object) putObjects.push(object);
      else deleteObjects.push(aim.id);
    }
    if (aim.kind === 'link') {
      const def = linkDef(graph.schema, (aim.after ?? aim.before)?.type ?? '');
      const link = mergeRecord(graph.link(aim.id), aim.before, aim.after, def, report);
      if (link) putLinks.push(link);
      else deleteLinks.push(aim.id);
    }
  }
  if (hasIssues(conflicts)) return { ok: false, error: errorOf('conflict', conflicts) };

  const next = graph.with({ project, putObjects, deleteObjects, putLinks, deleteLinks });
  const ids = (kind: Change['kind']): Id[] => aims.filter((aim) => aim.kind === kind).map(idOf);
  const done = changesBetween(graph, next, ids('object'), ids('link'));
  const issues = replayIssues(graph, next, done, new Map(aims.map((aim) => [idOf(aim), aim])));
  if (hasIssues(issues)) return { ok: false, error: errorOf('constraint', issues) };
  return { ok: true, graph: next, changes: done };
}

function reversed(change: Change): Change {
  // Both sides of a change hold records of the same kind.
  return { ...change, before: change.after, after: change.before } as Change;
}

export type ConflictCode =
  /** A field holds something else than it did when the change was made. */
  | 'field-changed'
  /** The record is to be deleted, but somebody has changed it since. */
  | 'record-changed'
  | 'record-missing'
  | 'record-exists';

type Report = (code: ConflictCode, path: FieldPath) => void;

/** The record afterwards, or null if there is none then. */
function mergeRecord<R extends ModelObject | Link>(
  current: R | undefined,
  from: R | null,
  to: R | null,
  def: PropDef,
  report: Report,
): R | null {
  if (from && to && current) return mergeField(current, from, to, def, [], report) as R;
  if (!from && current) report('record-exists', []);
  if (from && !current) report('record-missing', []);
  if (from && current && !isSameJson(current, from)) report('record-changed', []);
  return to;
}

function mergeProject(current: Project, from: Project, to: Project, report: Report): Project {
  const [now, before, after] = [current, from, to].map((row) => ({ ...row, counters: {} }));
  const merged = mergeField(now, before, after, projectDef, [], report) as unknown as Project;
  const project = { ...merged, counters: current.counters ?? {} };
  return [from, to].reduce(withCountersOf, project);
}

function withCountersOf(project: Project, { counters, ...other }: Project): Project {
  if (!isJsonObject(counters)) return project;
  const source = { ...other, counters };
  return Object.keys(counters).reduce(
    (raised, prefix) => raiseCounter(raised, prefix, counterOf(source, prefix)),
    project,
  );
}

/** What stands in a field afterwards. */
function mergeField(
  current: JsonValue | undefined,
  from: JsonValue | undefined,
  to: JsonValue | undefined,
  def: PropDef | undefined,
  path: FieldPath,
  report: Report,
): JsonValue | undefined {
  if (isSameJson(from, to)) return current;
  const hasKeys = def?.type === 'object' || def?.type === 'map';
  const values = [current, from, to].map((value) => value ?? {});
  if (!hasKeys || !values.every(isJsonObject)) {
    if (!isSameJson(current, from)) report('field-changed', path);
    return to;
  }
  const keys = new Set(values.flatMap((value) => Object.keys(value)));
  const entries = [...keys].map((key) => {
    const [now, before, after] = values.map((value) => ownValue(value, key));
    const inner = innerDef(def, key);
    return [key, mergeField(now, before, after, inner, [...path, key], report)] as const;
  });
  return Object.fromEntries(entries);
}
