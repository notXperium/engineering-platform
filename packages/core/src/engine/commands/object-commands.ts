import {
  schemaIndex,
  STRUCTURE_RELATION,
  z,
  type GraphReader,
  type Id,
  type JsonObject,
} from '../../model/index.ts';
import { idInput, propsInput } from '../command-input.ts';
import { constraint, hasIssues, issue, refuse } from '../command-error.ts';
import { defineCommand, type Transaction } from '../command.ts';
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
  run(tx, object) {
    refuseManaged(tx, object.type, object);
    return createObject(tx, object);
  },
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
    refuseManaged(tx, requireObject(tx, id, 'id').type, patch);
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

const PROPS = 'props.';

/** Only the module that owns a type may set its managed fields (01-datenschema.md, section 12). */
function refuseManaged(
  tx: Transaction,
  typeId: string,
  { title, props }: { readonly title?: unknown; readonly props?: JsonObject | null | undefined },
): void {
  const managed = schemaIndex(tx.graph.schema).types.get(typeId)?.managed ?? [];
  const isSet = (field: string): boolean => {
    if (field === 'title') return title !== undefined;
    // null would clear all properties.
    return (
      props === null || (props !== undefined && Object.hasOwn(props, field.slice(PROPS.length)))
    );
  };
  const issues = managed
    .filter(isSet)
    .map((field) => issue('read-only', 'managed-field', { path: field.split('.') }));
  if (hasIssues(issues)) refuse('read-only', issues);
}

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
        refuse('constraint', [constraint('root-element', { objectId: id })]);
      }
      const inside = tx.graph.linksOf(id, { type: STRUCTURE_RELATION, direction: 'out' });
      if (inside.length > 0) {
        const params = { count: inside.length };
        refuse('constraint', [constraint('has-children', { objectId: id, params })]);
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
