// What "Delete" would do with a selection, and what goes with it (docs/design.md,
// section 15.3). The numbers come from a preview by the service.

import {
  ROOT_TYPE,
  STRUCTURE_RELATION,
  type GraphReader,
  type Id,
  type JsonObject,
  type TextRef,
} from '@platform/core/model';
import type { MethodMap } from '@platform/protocol';
import type { StructureCommands } from '../graph/steps.ts';
import type { Interfaces } from '../graph/structure.ts';

/** Every project has notes, whatever modules it uses. */
const NOTE_TYPE = 'note';

export type Changes = MethodMap['session.preview']['result']['changes'];
/** What becomes of the elements inside of a deleted one. */
export type Children = 'delete' | 'lift';

export interface DeletePlan {
  /** Without those inside of another one of them. */
  readonly elements: readonly Id[];
  /** Elements that were selected although one around them is, too. */
  readonly inner: readonly Id[];
  /** Everything else that is an object. */
  readonly others: readonly Id[];
  readonly links: readonly Id[];
  /** Whether there is something inside of the elements that is not selected itself. */
  readonly hasChildren: boolean;
}

export function planOf(graph: GraphReader, selection: readonly Id[]): DeletePlan {
  const objects = selection.flatMap((id) => graph.object(id) ?? []);
  const chosen = new Set(objects.filter(({ type }) => type === ROOT_TYPE).map(({ id }) => id));
  const isInner = (id: Id) =>
    graph.reachable(id, STRUCTURE_RELATION, 'in').some((box) => chosen.has(box.id));
  const inner = [...chosen].filter(isInner);
  const elements = [...chosen].filter((id) => !inner.includes(id));
  return {
    elements,
    inner,
    others: objects.filter(({ type }) => type !== ROOT_TYPE).map(({ id }) => id),
    links: selection.filter((id) => graph.link(id) !== undefined),
    hasChildren: elements.some((id) =>
      graph.reachable(id, STRUCTURE_RELATION, 'out').some((box) => !chosen.has(box.id)),
    ),
  };
}

export const countOfPlan = ({ elements, inner, others, links }: DeletePlan): number =>
  elements.length + inner.length + others.length + links.length;

/** The type that all of it has, "link" for nothing but links, or "object". */
export function typeOfPlan(graph: GraphReader, plan: DeletePlan): string {
  const ids = [...plan.elements, ...plan.inner, ...plan.others];
  if (ids.length === 0) return 'link';
  const types = new Set(ids.map((id) => graph.object(id)?.type ?? 'object'));
  const [only, ...more] = types;
  return only !== undefined && more.length === 0 && plan.links.length === 0 ? only : 'object';
}

export interface Command {
  readonly name: string;
  readonly input: JsonObject;
}

/** Elements only ever go through the command of their module (02-befehle.md, section 7). */
export function commandsOf(
  plan: DeletePlan,
  children: Children,
  remove: StructureCommands['remove'],
): readonly Command[] {
  const { elements, inner, others, links } = plan;
  const all = children === 'lift' ? [...elements, ...inner] : elements;
  return [
    ...(links.length > 0 ? [{ name: 'link.delete', input: { ids: links } }] : []),
    // Before the elements, which could take an interface along.
    ...(others.length > 0 ? [{ name: 'object.delete', input: { ids: others } }] : []),
    ...all.map((id) => remove({ id, children })),
  ];
}

/** What "Undo" calls it. undefined: the name of the only command is right. */
export function labelOf(graph: GraphReader, plan: DeletePlan): TextRef | undefined {
  const count = countOfPlan(plan);
  if (count === 1) return undefined;
  const type = typeOfPlan(graph, plan);
  return type === 'link'
    ? { key: 'command.link.delete', params: { count } }
    : { key: 'command.object.delete', params: { type, count } };
}

export interface Consequences {
  readonly childElements: number;
  readonly links: number;
  readonly interfaces: number;
}

/** What goes besides the selection itself, read from the changes that a preview gives. */
export function consequencesOf(
  plan: DeletePlan,
  changes: Changes,
  { ends }: Interfaces,
): Consequences {
  const chosen = new Set([...plan.elements, ...plan.inner, ...plan.others]);
  const gone = changes.flatMap((change) =>
    change.kind === 'object' && change.after === null && change.before ? [change.before] : [],
  );
  const elements = new Set(gone.filter(({ type }) => type === ROOT_TYPE).map(({ id }) => id));
  // A note is only about things; nothing depends on it (docs/design.md, 15.3).
  const own = new Set(
    gone
      .filter(({ id, type }) => type !== NOTE_TYPE && plan.others.includes(id))
      .map(({ id }) => id),
  );
  const links = changes.filter((change) => {
    if (change.kind !== 'link' || change.after !== null || !change.before) return false;
    const { id, source, target, type } = change.before;
    if (plan.links.includes(id)) return false;
    if (elements.has(source) || elements.has(target)) return true;
    // The ends are what an interface consists of.
    return (own.has(source) || own.has(target)) && !(type === ends && own.has(source));
  });
  return {
    childElements: [...elements].filter((id) => !chosen.has(id)).length,
    links: links.length,
    interfaces: gone.filter(({ id, type }) => type !== ROOT_TYPE && !chosen.has(id)).length,
  };
}

/**
 * Whether it takes something along that the user has to know about. The link to
 * the box around an element is no reason to ask: everything lies somewhere.
 */
export function needsQuestion(
  graph: GraphReader,
  plan: DeletePlan,
  { childElements, links, interfaces }: Consequences,
): boolean {
  if (plan.hasChildren || childElements > 0 || interfaces > 0) return true;
  const places = [...plan.elements, ...plan.inner].flatMap((id) =>
    graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'in' }),
  );
  return links > new Set(places.map(({ id }) => id)).size;
}
