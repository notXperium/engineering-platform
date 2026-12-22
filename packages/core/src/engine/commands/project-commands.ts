import { z } from '../../model/index.ts';
import { isJsonList, isJsonObject } from '../../model/json.ts';
import { constraint, hasIssues, refuse, type CommandIssue } from '../command-error.ts';
import { defineCommand, type Transaction } from '../command.ts';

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
    const issues = [
      ...unfitting(tx, 'hidden', input.hidden),
      ...unfitting(tx, 'enabled', input.enabled),
    ];
    if (hasIssues(issues)) refuse('constraint', issues);
    tx.patchProject({ modules: input });
  },
  label: () => ({ key: 'command.project.set-modules' }),
});

/** What is in the list already may stay: a command need not repair it. */
function unfitting(
  { graph, modules }: Transaction,
  list: 'hidden' | 'enabled',
  names: readonly string[] = [],
): readonly CommandIssue[] {
  const before = isJsonObject(graph.project.modules) ? graph.project.modules[list] : undefined;
  return names.flatMap((name, index) => {
    if (isJsonList(before) && before.includes(name)) return [];
    const module = modules.find(({ id }) => id === name);
    if (module && (list === 'enabled' || module.hideable === true)) return [];
    const code = module ? 'module-not-hideable' : 'unknown-module';
    return [constraint(code, { path: [list, index], params: { module: name } })];
  });
}
