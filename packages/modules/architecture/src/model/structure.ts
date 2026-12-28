import {
  STRUCTURE_RELATION,
  type Finding,
  type GraphReader,
  type Id,
  type Link,
  type ModelObject,
  type RuleDef,
} from '@platform/core/model';
import type { QueryDef } from '@platform/extension-api/model';
import { ELEMENT } from './schema.ts';

/** The link from the element that contains this one, if there is one. */
export function parentLinkOf(graph: GraphReader, element: Id): Link | undefined {
  return graph.linksOf(element, { type: STRUCTURE_RELATION, direction: 'in' })[0];
}

/** Elements without a parent, except the root (01-datenschema.md, section 8.1). */
export const unplacedElements = {
  name: 'architecture.unplacedElements',
  run: (graph): readonly ModelObject[] =>
    graph
      .objects(ELEMENT)
      .filter(({ id }) => id !== graph.project.root && !parentLinkOf(graph, id)),
} satisfies QueryDef;

export const unplacedElementsRule: RuleDef = {
  id: 'architecture.unplaced-elements',
  evaluate: (graph) =>
    unplacedElements.run(graph).map(({ id }): Finding => ({
      rule: 'architecture.unplaced-elements',
      severity: 'warning',
      objects: [id],
      message: { key: 'finding.unplaced-element' },
    })),
};
