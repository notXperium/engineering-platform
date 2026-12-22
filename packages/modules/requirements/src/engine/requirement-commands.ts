import {
  createLink,
  createObject,
  defineCommand,
  idInput,
  propsInput,
  requireObject,
} from '@platform/core/engine';
import { z } from '@platform/core/model';

/** Creates a requirement that is derived from another one, in one step. */
export const deriveRequirement = defineCommand({
  name: 'requirement.derive',
  module: 'requirements',
  input: z.strictObject({
    from: idInput,
    title: z.string(),
    props: propsInput.optional(),
    description: z.string().optional(),
    id: idInput.optional(),
  }),
  run(tx, { from, ...requirement }) {
    requireObject(tx, from, 'from');
    const created = createObject(tx, { type: 'requirement', ...requirement });
    createLink(tx, { type: 'derives-from', source: created.id, target: from });
    return created;
  },
  label: () => ({ key: 'command.requirement.derive' }),
});
