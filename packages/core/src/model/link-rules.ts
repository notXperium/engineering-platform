// What a link must fulfil together with the rest of the model
// (01-datenschema.md, sections 6 and 8).

import type { GraphReader, LinkProblem } from './graph.ts';
import type { Id } from './identifiers.ts';
import { STRUCTURE_RELATION, variantsOf, type Link, type Project } from './record.ts';
import { allowsType, schemaIndex, type Schema } from './schema.ts';

/** The part of a graph that the rules need. */
export type LinkSurroundings = Pick<GraphReader, 'object' | 'linksOf'> & {
  readonly schema: Schema;
  readonly project: Project;
};

/**
 * The first rule the link breaks among the other links, or undefined. The link
 * itself may already be part of the graph.
 */
export function linkProblem(graph: LinkSurroundings, link: Link): LinkProblem | undefined {
  return problemWithoutCycle(graph, link) ?? (closesCycle(graph, link) ? 'cycle' : undefined);
}

/** Like linkProblem, without looking for a cycle. */
export function problemWithoutCycle(graph: LinkSurroundings, link: Link): LinkProblem | undefined {
  const relation = schemaIndex(graph.schema).relations.get(link.type);
  const source = graph.object(link.source);
  const target = graph.object(link.target);
  if (!source || !target) return 'missing-end';
  if (source === target) return 'same-ends';
  if (
    !relation ||
    !allowsType(graph.schema, relation.from, source.type) ||
    !allowsType(graph.schema, relation.to, target.type)
  ) {
    return 'forbidden-ends';
  }
  if (link.type === STRUCTURE_RELATION && link.target === graph.project.root) {
    return 'root-with-parent';
  }
  const direction = relation.symmetric === true ? 'both' : 'out';
  const isDuplicate = graph
    .linksOf(link.source, { type: link.type, direction })
    .some(
      (other) =>
        other.id !== link.id &&
        (other.target === link.target || other.source === link.target) &&
        variantsOverlap(other, link),
    );
  if (isDuplicate) return 'duplicate-link';
  if (relation.maxIn !== undefined) {
    const incoming = graph.linksOf(link.target, { type: link.type, direction: 'in' });
    if (incoming.filter((other) => other.id !== link.id).length >= relation.maxIn) {
      return 'too-many-incoming';
    }
  }
  return undefined;
}

/** Without a note, a link is meant for all variants (section 6). */
export function variantsOverlap(a: Link, b: Link): boolean {
  const variantsOfA = variantsOf(a);
  const variantsOfB = variantsOf(b);
  if (!variantsOfA || !variantsOfB) return true;
  return variantsOfA.some((variant) => variantsOfB.includes(variant));
}

/** Does the link lead back to its source, along other links of an acyclic type? */
export function closesCycle(graph: LinkSurroundings, link: Link): boolean {
  if (schemaIndex(graph.schema).relations.get(link.type)?.acyclic !== true) return false;
  // Upwards from the source: along "contains" that is only the chain of parents.
  const above = new Set<Id>([link.source]);
  for (const id of above) {
    if (id === link.target) return true;
    for (const other of graph.linksOf(id, { type: link.type, direction: 'in' })) {
      if (other.id !== link.id) above.add(other.source);
    }
  }
  return false;
}

/**
 * Links of acyclic types that could be part of a cycle: what is left after
 * taking away, again and again, objects where such links only begin or only end.
 */
export function linksNearCycles(schema: Schema, links: readonly Link[]): ReadonlySet<Id> {
  const near = new Set<Id>();
  for (const relation of schema.relations) {
    if (relation.acyclic !== true) continue;
    let rest: readonly Link[] = links.filter((link) => link.type === relation.id);
    for (const [from, to] of [
      ['source', 'target'],
      ['target', 'source'],
    ] as const) {
      rest = withoutLooseEnds(rest, from, to);
    }
    for (const link of rest) near.add(link.id);
  }
  return near;
}

/** Takes away links, starting at objects at which no link arrives. */
function withoutLooseEnds(
  links: readonly Link[],
  from: 'source' | 'target',
  to: 'source' | 'target',
): readonly Link[] {
  const arriving = new Map<Id, number>();
  const leaving = new Map<Id, Link[]>();
  for (const link of links) {
    arriving.set(link[to], (arriving.get(link[to]) ?? 0) + 1);
    const others = leaving.get(link[from]);
    if (others) others.push(link);
    else leaving.set(link[from], [link]);
  }
  const loose = [...leaving.keys()].filter((id) => !arriving.has(id));
  const removed = new Set<Link>();
  for (let id = loose.pop(); id !== undefined; id = loose.pop()) {
    for (const link of leaving.get(id) ?? []) {
      removed.add(link);
      const left = (arriving.get(link[to]) ?? 0) - 1;
      arriving.set(link[to], left);
      if (left === 0) loose.push(link[to]);
    }
  }
  return links.filter((link) => !removed.has(link));
}
