import { createLink, createObject, defineCommand, idInput } from '@platform/core/engine';
import { z } from '@platform/core/model';
import { CONNECTS, INTERFACE } from '../model/schema.ts';
import { refuseBy, requireElement } from './elements.ts';

/** Drags a connection from one element to another. More ends come with "link.create". */
export const connectElements = defineCommand({
  name: 'interface.connect',
  module: 'architecture',
  input: z.strictObject({
    from: idInput,
    to: idInput,
    /** The user interface always sends one, if need be its default. */
    title: z.string(),
    kind: z.string().optional(),
    spec: z.string().optional(),
    id: idInput.optional(),
  }),
  run(tx, { from, to, title, kind, spec, id }) {
    requireElement(tx, from, 'from');
    requireElement(tx, to, 'to');
    if (from === to) refuseBy('same-ends', { path: ['to'], objectId: to });
    const props = { kind: kind ?? null, spec: spec ?? null };
    const created = createObject(tx, { type: INTERFACE, title, props, id });
    for (const target of [from, to]) {
      createLink(tx, { type: CONNECTS, source: created.id, target });
    }
    return created;
  },
  label: () => ({ key: 'command.interface.connect' }),
});
