import type { Finding, GraphReader, Id, Link, RuleDef } from '@platform/core/model';
import { CONNECTS, INTERFACE } from './schema.ts';

/** An interface is complete from this number of ends on (01-datenschema.md, section 8.2). */
export const MIN_ENDS = 2;

/** The ends of an interface: one link each, to the element there. */
export function endsOf(graph: GraphReader, interfaceId: Id): readonly Link[] {
  return graph.linksOf(interfaceId, { type: CONNECTS, direction: 'out' });
}

export const interfaceEndsRule: RuleDef = {
  id: 'architecture.interface-ends',
  evaluate: (graph) =>
    graph
      .objects(INTERFACE)
      .map(({ id }) => ({ id, count: endsOf(graph, id).length }))
      .filter(({ count }) => count < MIN_ENDS)
      .map(({ id, count }): Finding => ({
        rule: 'architecture.interface-ends',
        severity: 'warning',
        objects: [id],
        message: { key: 'finding.interface-ends', params: { count } },
      })),
};
