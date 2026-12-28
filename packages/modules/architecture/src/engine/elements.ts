// What the commands about elements have in common.

import {
  idInput,
  issue,
  refuse,
  requireObject,
  type ConstraintCode,
  type IssueDetails,
  type Transaction,
} from '@platform/core/engine';
import { propsOf, z, type Id, type ModelObject } from '@platform/core/model';
import { ELEMENT } from '../model/schema.ts';

/** Reasons that only the commands of this module know. */
export type ArchitectureConstraint = 'not-an-element' | 'into-itself' | 'into-own-child';

export function refuseBy(
  code: ConstraintCode | ArchitectureConstraint,
  details: IssueDetails,
): never {
  return refuse('constraint', [issue('constraint', code, details)]);
}

export function requireElement(tx: Transaction, id: Id, field: string): ModelObject {
  const element = requireObject(tx, id, field);
  if (element.type === ELEMENT) return element;
  return refuseBy('not-an-element', { path: [field], objectId: id });
}

export const positionInput = z.strictObject({ view: idInput, x: z.int(), y: z.int() });

/** Places the element in a graph view. */
export function setPosition(
  tx: Transaction,
  element: Id,
  { view: id, x, y }: z.infer<typeof positionInput>,
): void {
  const view = requireObject(tx, id, 'position.view');
  if (view.type !== 'view' || propsOf(view)['kind'] !== 'graph') {
    refuseBy('no-graph-view', { path: ['position', 'view'], objectId: id });
  }
  tx.patchObject(id, { props: { nodes: { [element]: { x, y } } } });
}
