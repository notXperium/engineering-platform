// Modules and "protocol" may not import Zod (04-code-aufbau.md, section 3).
// What the entries of the core hand out has to be enough, so this file imports
// them by name, as a module does, and never "zod".

import {
  createEngine,
  createModelState,
  createObject,
  defineCommand,
  idInput,
  issue,
  kernelCommands,
  refuse,
  type CommandDef,
} from '@platform/core/engine';
import { readProject, z } from '@platform/core/model';
import {
  createFixedClock,
  createFixedIds,
  fixedId,
  loadSampleProject,
  referenceSchema,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';

const input = z.strictObject({
  title: z.string().min(1),
  about: z.array(idInput).optional(),
  priority: z.enum(['low', 'high']).default('low'),
});
/** The type of the input follows from its description. */
type Input = z.infer<typeof input>;

const describeInput = ({ title, priority }: Input): string => `${title} (${priority})`;

const probe: CommandDef = defineCommand({
  name: 'probe.create',
  module: 'probe',
  input,
  run(tx, given) {
    const targets: readonly string[] = given.about ?? [];
    for (const id of targets) {
      if (!tx.graph.object(id)) refuse('not-found', [issue('not-found', 'object')]);
    }
    return createObject(tx, { type: 'note', title: describeInput(given) });
  },
  label: ({ priority }) => ({ key: 'command.probe.create', params: { priority } }),
});

/** A description that somebody else can name in a signature. */
function accepts<T>(form: z.ZodType<T>, value: unknown): value is T {
  return form.safeParse(value).success;
}

describe('a command of a module', () => {
  it('is described and run with nothing but the entries of the core', () => {
    const read = readProject(loadSampleProject(), referenceSchema);
    if (!read.ok) throw new Error(read.problem.code);
    const engine = createEngine({
      commands: [...kernelCommands, probe],
      modules: [{ id: 'kernel' }, { id: 'probe', hideable: true }],
      clock: createFixedClock(),
      ids: createFixedIds(),
    });
    const state = createModelState(read.graph);
    const done = engine.execute(state, { name: 'probe.create', input: { title: 'New' } });
    expect(done).toMatchObject({
      ok: true,
      result: { id: fixedId(1) },
      changeSet: { label: { key: 'command.probe.create', params: { priority: 'low' } } },
    });
    expect(done.ok && done.state.graph.object(fixedId(1))?.title).toBe('New (low)');
    const refused = engine.execute(state, { name: 'probe.create', input: { title: '' } });
    expect(refused).toMatchObject({ ok: false, error: { code: 'invalid-input' } });
  });

  it('can describe other values the same way', () => {
    expect(accepts(input, { title: 'New', priority: 'high' })).toBe(true);
    expect(accepts(input, { title: 'New', priority: 'urgent' })).toBe(false);
  });
});
