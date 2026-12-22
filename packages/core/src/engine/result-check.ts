// The third check of a command: may the model look like this afterwards
// (02-befehle.md, section 4)? It is the same for every command. A command must
// not break a rule anew; what was broken before, it need not repair.

import {
  isId,
  keyOf,
  linkProblem,
  linkViolations,
  newViolations,
  objectViolations,
  projectViolations,
  propsOf,
  referencesTo,
  ROOT_TYPE,
  type Graph,
  type Id,
  type JsonValue,
  type PropDef,
  type Violation,
} from '../model/index.ts';
import { linkFields, objectFields } from '../model/record.ts';
import { aboutRecord, idOf, type Change } from './change-set.ts';
import {
  constraint,
  type CommandIssue,
  type ConstraintCode,
  type IssueDetails,
  type TextParams,
} from './command-error.ts';
import { defAt, innerDef, linkDef, objectDef, projectDef } from './record-defs.ts';
import { isSameJson } from './same-json.ts';

/**
 * Everything a command breaks that was not broken before; empty if the result
 * is fine. `issuedIds`: identifiers fresh from the source, which nothing in
 * the project can know.
 */
export function resultIssues(
  before: Graph,
  after: Graph,
  changes: readonly Change[],
  issuedIds: ReadonlySet<Id>,
): readonly CommandIssue[] {
  return [
    ...changes.flatMap((change) => recordIssues(before, after, change)),
    ...changes.flatMap((change) => unknownFieldIssues(after, change)),
    ...identifierIssues(before, after, changes, issuedIds),
    ...keyIssues(before, after, changes),
    ...danglingIssues(before, after, changes),
    ...issuesOfOthers(before, after, changes),
  ];
}

/**
 * The same for undo, redo and changes that are applied again, each with the
 * change it comes from, turned so that `after` is what it aims at. A record
 * may return with the faults it had, and with its short name. Rules that hold
 * the model together count as ever, and nothing may point to an object that
 * has gone since.
 */
export function replayIssues(
  before: Graph,
  after: Graph,
  changes: readonly Change[],
  aims: ReadonlyMap<Id, Change>,
): readonly CommandIssue[] {
  return [
    ...changes.flatMap((change) => recordIssues(before, after, change, aims.get(idOf(change)))),
    ...changes.flatMap((change) => (isShared(after, idOf(change)) ? [takenIssue(change)] : [])),
    ...danglingIssues(before, after, changes),
  ];
}

/** One record by itself, and a link among the others. */
function recordIssues(before: Graph, after: Graph, change: Change, aim?: Change): CommandIssue[] {
  if (!change.after) return [];
  const issues: CommandIssue[] = [];
  const found = violationsIn(after, change, 'after');
  if (found.length > 0) {
    const known = [...violationsIn(before, change, 'before'), ...(aim ? faultsOf(aim, after) : [])];
    const def = defOf(after, change);
    for (const { path, code } of newViolations(known, found)) {
      issues.push(broken(change, code, { path, params: limitsOf(defAt(def, path)) }));
    }
  }
  if (change.kind === 'link') {
    const problem = linkProblem(after, change.after);
    if (problem && !(change.before && linkProblem(before, change.before) === problem)) {
      issues.push(broken(change, problem, { params: { relation: change.after.type } }));
    }
  }
  if (change.kind === 'object' && change.before && change.before.type !== change.after.type) {
    issues.push(broken(change, 'type-changed', { path: ['type'] }));
  }
  if (nestingOf(change.after) > MAX_DEPTH) issues.push(broken(change, 'nested-too-deep'));
  return issues;
}

/**
 * The faults that a returning record had already. If it points to an object
 * that has gone since, that is a new one.
 */
function faultsOf(aim: Change, graph: Graph): readonly Violation[] {
  const missing = aim.kind === 'project' ? [] : (aim.missing ?? []);
  return violationsIn(graph, aim, 'after').filter(({ code, value }) => {
    const isReference = code === 'missing-object' || code === 'missing-object-of-entry';
    if (!isReference || typeof value !== 'string') return true;
    return graph.object(value) !== undefined || missing.includes(value);
  });
}

function violationsIn(
  graph: Graph,
  change: Change,
  side: 'before' | 'after',
): readonly Violation[] {
  switch (change.kind) {
    case 'object': {
      const object = change[side];
      return object ? objectViolations(graph, object) : [];
    }
    case 'link': {
      const link = change[side];
      return link ? linkViolations(graph, link) : [];
    }
    case 'project':
      return projectViolations(change[side]);
  }
}

function defOf({ schema }: Graph, change: Change): PropDef {
  if (change.kind === 'project') return projectDef;
  const type = (change.after ?? change.before)?.type;
  return change.kind === 'object' ? objectDef(schema, type) : linkDef(schema, type);
}

/**
 * Reading keeps fields that the schema does not know, and so does every command.
 * But writing is strict (01-datenschema.md, section 1): no command adds one.
 */
function unknownFieldIssues(graph: Graph, change: Change): CommandIssue[] {
  if (change.kind === 'project' || !change.after) return [];
  const { before, after } = change;
  const topLevel: readonly string[] = change.kind === 'object' ? objectFields : linkFields;
  const props = innerDef(defOf(graph, change), 'props');
  const isKnown = (name: string): boolean => innerDef(props, name) !== undefined;
  const paths = [
    ...added(before ?? {}, after)
      .filter((name) => !topLevel.includes(name))
      .map((name) => [name]),
    ...added(before ? propsOf(before) : {}, propsOf(after))
      .filter((name) => !isKnown(name))
      .map((name) => ['props', name]),
  ];
  return paths.map((path) => broken(change, 'unknown-field', { path }));
}

function added(before: object, after: object): readonly string[] {
  return Object.keys(after).filter((name) => !Object.hasOwn(before, name));
}

/** Reading sets a line aside if it is nested more deeply (model/json.ts). */
const MAX_DEPTH = 100;

function nestingOf(value: JsonValue | undefined): number {
  if (typeof value !== 'object' || value === null) return 0;
  return (
    1 + Object.values(value).reduce<number>((most, item) => Math.max(most, nestingOf(item)), 0)
  );
}

/** Objects, links and the project share one space of identifiers; none is used twice. */
function identifierIssues(
  before: Graph,
  after: Graph,
  changes: readonly Change[],
  issuedIds: ReadonlySet<Id>,
): CommandIssue[] {
  const created = changes.filter(
    (change) => change.before === null && !issuedIds.has(idOf(change)),
  );
  // A reference that led nowhere, or a line that was set aside, still knows the identifier.
  const referred = new Set(referencesTo(before, created.map(idOf)).map(({ target }) => target));
  const isRemembered = (id: Id): boolean =>
    referred.has(id) || before.notes.setAside.some(({ text }) => text.includes(id));
  return created.flatMap((change) => {
    const id = idOf(change);
    if (!isId(id)) return [broken(change, 'invalid-id', { path: ['id'] })];
    return isShared(after, id) || isRemembered(id) ? [takenIssue(change)] : [];
  });
}

function isShared(graph: Graph, id: Id): boolean {
  const owners = [graph.object(id), graph.link(id), graph.project.id === id ? id : undefined];
  return owners.filter((owner) => owner !== undefined).length > 1;
}

function takenIssue(change: Change): CommandIssue {
  return broken(change, 'id-taken', { path: ['id'] });
}

function keyIssues(before: Graph, after: Graph, changes: readonly Change[]): CommandIssue[] {
  return changes.flatMap((change) => {
    const key = change.kind === 'object' && change.after ? keyOf(change.after) : undefined;
    if (key === undefined) return [];
    const count = after.objectsWithKey(key).length;
    const isNew = count > 1 && count > before.objectsWithKey(key).length;
    return isNew ? [broken(change, 'duplicate-key', { path: ['key'], params: { key } })] : [];
  });
}

/** What still points to objects that are gone, and the root element if it is one of them. */
function danglingIssues(before: Graph, after: Graph, changes: readonly Change[]): CommandIssue[] {
  const deleted = changes.filter((change) => change.kind === 'object' && !change.after).map(idOf);
  if (deleted.length === 0) return [];
  // In a record that changed itself, the reference is already found as a violation.
  const changed = new Set(changes.map(idOf));
  const references = referencesTo(after, deleted).filter(({ id }) => !changed.has(id));
  const links = deleted.flatMap((id) => after.linksOf(id)).filter(({ id }) => !changed.has(id));
  const { root } = after.project;
  const lostRoot = before.object(root)?.type === ROOT_TYPE && !after.object(root);
  return [
    ...(lostRoot ? [constraint('missing-root', { objectId: root })] : []),
    ...links.map(({ id }) => constraint('missing-end', { link: id })),
    ...references.map(({ kind, id, path }) =>
      constraint('missing-object', {
        path,
        ...(kind === 'object' ? { objectId: id } : { link: id }),
      }),
    ),
  ];
}

/** Phases and currency decide what is right in every object, not only in those that changed. */
function issuesOfOthers(before: Graph, after: Graph, changes: readonly Change[]): CommandIssue[] {
  const project = changes.find((change) => change.kind === 'project');
  if (
    !project ||
    (isSameJson(project.before.phases, project.after.phases) &&
      isSameJson(project.before.currency, project.after.currency))
  ) {
    return [];
  }
  const changed = new Set(changes.map(idOf));
  return after
    .objects()
    .filter(({ id }) => !changed.has(id))
    .flatMap((object) =>
      recordIssues(before, after, { kind: 'object', id: object.id, before: object, after: object }),
    );
}

function broken(change: Change, code: ConstraintCode, details: IssueDetails = {}): CommandIssue {
  return constraint(code, { ...aboutRecord(change), ...details });
}

/** What a text needs in order to say what would be right: "Use 40 characters or fewer." */
function limitsOf(def: PropDef | undefined): TextParams {
  if (!def) return {};
  return {
    expected: def.type,
    ...('min' in def && def.min !== undefined && { min: def.min }),
    ...('max' in def && def.max !== undefined && { max: def.max }),
  };
}
