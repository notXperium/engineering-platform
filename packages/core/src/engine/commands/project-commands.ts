import { z } from '../../model/index.ts';
import { defineCommand } from '../command.ts';

/** An empty description clears it. */
export const updateProject = defineCommand({
  name: 'project.update',
  module: 'kernel',
  input: z.strictObject({ title: z.string().optional(), description: z.string().optional() }),
  run(tx, input) {
    tx.patchProject(input);
  },
  label: ({ title, description }) => ({
    key:
      title !== undefined && description === undefined
        ? 'command.project.rename'
        : 'command.project.update',
  }),
});

const moduleIds = z.array(z.string());

/** Each list replaces the one before; without one, that list stays. Never deletes data. */
export const setModules = defineCommand({
  name: 'project.setModules',
  module: 'kernel',
  input: z.strictObject({ hidden: moduleIds.optional(), enabled: moduleIds.optional() }),
  run(tx, input) {
    tx.patchProject({ modules: input });
  },
  label: () => ({ key: 'command.project.set-modules' }),
});
