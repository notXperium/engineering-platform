import {
  changeLinks,
  createLink,
  createObject,
  defineCommand,
  deleteLinks,
  deleteObjects,
  idInput,
  propsInput,
  type Transaction,
} from '@platform/core/engine';
import { STRUCTURE_RELATION, z, type Id } from '@platform/core/model';
import { endsOf, MIN_ENDS } from '../model/interface-ends.ts';
import { CONNECTS, ELEMENT } from '../model/schema.ts';
import { parentLinkOf } from '../model/structure.ts';
import { positionInput, refuseBy, requireElement, setPosition } from './elements.ts';

/** Without a parent, the element counts as not placed yet. */
export const createElement = defineCommand({
  name: 'element.create',
  module: 'architecture',
  input: z.strictObject({
    title: z.string(),
    parent: idInput.optional(),
    props: propsInput.optional(),
    description: z.string().optional(),
    variants: z.array(idInput).optional(),
    id: idInput.optional(),
    position: positionInput.optional(),
  }),
  run(tx, { parent, position, ...element }) {
    if (parent !== undefined) requireElement(tx, parent, 'parent');
    const created = createObject(tx, { type: ELEMENT, ...element });
    if (parent !== undefined) place(tx, created.id, parent);
    if (position) setPosition(tx, created.id, position);
    return created;
  },
  label: () => ({ key: 'command.element.create' }),
});

/**
 * Moves an element with everything inside it to another parent; null takes it
 * out of the structure. Positions that counted from the old box are dropped.
 */
export const moveElement = defineCommand({
  name: 'element.move',
  module: 'architecture',
  input: z.strictObject({
    id: idInput,
    parent: idInput.nullable(),
    position: positionInput.optional(),
  }),
  run(tx, { id, parent, position }) {
    requireElement(tx, id, 'id');
    if (id === tx.graph.project.root) refuseBy('root-with-parent', { path: ['id'], objectId: id });
    if (parent !== null) {
      requireElement(tx, parent, 'parent');
      if (parent === id) refuseBy('into-itself', { path: ['parent'], objectId: id });
      const inside = tx.graph.reachable(id, STRUCTURE_RELATION, 'out');
      if (inside.some((element) => element.id === parent)) {
        refuseBy('into-own-child', { path: ['parent'], objectId: id });
      }
    }
    place(tx, id, parent);
    // After the step before, which drops the old position.
    if (position) setPosition(tx, id, position);
  },
  label: () => ({ key: 'command.element.move' }),
});

/** The link to the old parent stays the same link; only its source changes. */
function place(tx: Transaction, id: Id, parent: Id | null): void {
  const link = parentLinkOf(tx.graph, id);
  if (link && parent === null) deleteLinks(tx, [link]);
  if (link && parent !== null) {
    changeLinks(tx, [link], () => tx.patchLink(link.id, { source: parent }));
  }
  if (!link && parent !== null) {
    createLink(tx, { type: STRUCTURE_RELATION, source: parent, target: id });
  }
}

/**
 * Deletes an element with everything that hangs on it. Interfaces that lose an
 * end by that and have fewer than two left go with it.
 */
export const deleteElement = defineCommand({
  name: 'element.delete',
  module: 'architecture',
  input: z.strictObject({ id: idInput, children: z.enum(['delete', 'lift']) }),
  run(tx, { id, children }) {
    requireElement(tx, id, 'id');
    if (id === tx.graph.project.root) refuseBy('root-element', { path: ['id'], objectId: id });
    if (children === 'lift') liftChildren(tx, id);
    // After lifting, nothing is inside any more, unless there was no parent to lift to.
    const inside = children === 'delete' ? tx.graph.reachable(id, STRUCTURE_RELATION, 'out') : [];
    const elements = new Set([id, ...inside.map(idOf)]);
    const interfaces = interfacesLostWith(tx, elements);
    // Those of the elements. What else hangs on the interfaces goes without saying.
    const links = new Set([...elements].flatMap((each) => tx.graph.linksOf(each)).map(idOf));
    deleteObjects(tx, [...elements, ...interfaces]);
    return { objects: elements.size, links: links.size, interfaces: interfaces.length };
  },
  label: () => ({ key: 'command.element.delete' }),
});

const idOf = (record: { readonly id: Id }): Id => record.id;

/** One level up. Without a parent there is none: then the children are not placed any more. */
function liftChildren(tx: Transaction, id: Id): void {
  const parent = parentLinkOf(tx.graph, id)?.source;
  if (parent === undefined) return;
  const links = tx.graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'out' });
  changeLinks(tx, links, () => {
    for (const link of links) tx.patchLink(link.id, { source: parent });
  });
}

function interfacesLostWith(tx: Transaction, elements: ReadonlySet<Id>): readonly Id[] {
  const { graph } = tx;
  const touched = new Set(
    [...elements].flatMap((id) =>
      graph.linksOf(id, { type: CONNECTS, direction: 'in' }).map(({ source }) => source),
    ),
  );
  return [...touched].filter((id) => {
    const left = endsOf(graph, id).filter(({ target }) => !elements.has(target));
    return left.length < MIN_ENDS;
  });
}
