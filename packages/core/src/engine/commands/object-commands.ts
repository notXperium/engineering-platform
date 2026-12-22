import * as z from 'zod';
import { STRUCTURE_RELATION, type GraphReader, type Id } from '../../model/index.ts';
import { idInput, propsInput } from '../command-input.ts';
import { issue, refuse } from '../command-error.ts';
import { defineCommand } from '../command.ts';
import { createObject, deleteObjects, requireObject } from '../objects.ts';

export const createObjectCommand = defineCommand({
  name: 'object.create',
  module: 'kernel',
  input: z.strictObject({
    type: z.string(),
    title: z.string(),
    status: z.string().optional(),
    variants: z.array(idInput).optional(),
    props: propsInput.optional(),
    description: z.string().optional(),
    id: idInput.optional(),
  }),
  run: createObject,
  label: ({ type }) => ({ key: 'command.object.create', params: { type } }),
});

/** `patch` is a JSON Merge Patch: null clears a field, objects are merged, lists replaced. */
export const updateObject = defineCommand({
  name: 'object.update',
  module: 'kernel',
  input: z.strictObject({
    id: idInput,
    patch: z.strictObject({
      title: z.string().nullable().optional(),
      status: z.string().nullable().optional(),
      variants: z.array(idInput).nullable().optional(),
      props: propsInput.nullable().optional(),
      description: z.string().nullable().optional(),
    }),
  }),
  run(tx, { id, patch }) {
    requireObject(tx, id, 'id');
    tx.patchObject(id, patch);
  },
  label({ id, patch }, _, before) {
    const type = before.object(id)?.type ?? '';
    const [field, ...others] = Object.keys(patch);
    const key =
      others.length > 0 || (field !== 'title' && field !== 'status') ? 'update' : renamed[field];
    return { key: `command.object.${key}`, params: { type } };
  },
});

const renamed = { title: 'rename', status: 'change-status' } as const;

/**
 * Deletes objects with their links, their positions in views and all
 * references to them. For elements with elements inside there is
 * element.delete, which asks what becomes of them.
 */
export const deleteObjectCommand = defineCommand({
  name: 'object.delete',
  module: 'kernel',
  input: z.strictObject({ ids: z.array(idInput) }),
  run(tx, { ids }) {
    for (const id of ids) {
      requireObject(tx, id, 'ids');
      if (id === tx.graph.project.root) {
        refuse('constraint', [issue('constraint', 'root-element', { objectId: id })]);
      }
      const inside = tx.graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'out' });
      if (inside.length > 0) {
        const params = { count: inside.length };
        refuse('constraint', [issue('constraint', 'has-children', { objectId: id, params })]);
      }
    }
    return deleteObjects(tx, ids);
  },
  label: ({ ids }, _, before) => ({
    key: 'command.object.delete',
    params: { type: commonType(before, ids), count: new Set(ids).size },
  }),
});

/** "object" stands for objects of different types. */
function commonType(graph: GraphReader, ids: readonly Id[]): string {
  const types = new Set(ids.map((id) => graph.object(id)?.type ?? 'object'));
  const [type = 'object', ...others] = types;
  return others.length > 0 ? 'object' : type;
}
