import { z } from '../../model/index.ts';
import { idInput, propsInput } from '../command-input.ts';
import { defineCommand } from '../command.ts';
import { createLink, deleteLinks, requireLink } from '../objects.ts';

export const createLinkCommand = defineCommand({
  name: 'link.create',
  module: 'kernel',
  input: z.strictObject({
    type: z.string(),
    source: idInput,
    target: idInput,
    props: propsInput.optional(),
    variants: z.array(idInput).optional(),
    id: idInput.optional(),
  }),
  run: createLink,
  label: () => ({ key: 'command.link.create' }),
});

/** `patch` works as in object.update. The ends of a link stay what they are. */
export const updateLink = defineCommand({
  name: 'link.update',
  module: 'kernel',
  input: z.strictObject({
    id: idInput,
    patch: z.strictObject({
      props: propsInput.nullable().optional(),
      variants: z.array(idInput).nullable().optional(),
    }),
  }),
  run(tx, { id, patch }) {
    requireLink(tx, id, 'id');
    tx.patchLink(id, patch);
  },
  label: () => ({ key: 'command.link.update' }),
});

export const deleteLinkCommand = defineCommand({
  name: 'link.delete',
  module: 'kernel',
  input: z.strictObject({ ids: z.array(idInput) }),
  run(tx, { ids }) {
    const links = new Map(ids.map((id) => [id, requireLink(tx, id, 'ids')]));
    deleteLinks(tx, [...links.values()]);
  },
  label: ({ ids }) => ({ key: 'command.link.delete', params: { count: new Set(ids).size } }),
});
