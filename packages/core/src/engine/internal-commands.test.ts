// A command that needs what only the service knows, and the lock in front of it
// (02-befehle.md, section 2). The commands of the files are in "resources".

import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { z } from '../model/index.ts';
import { idInput } from './command-input.ts';
import { defineCommand } from './command.ts';
import { createObject } from './objects.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Takes something in that the service has found. */
const takeIn = defineCommand({
  name: 'probe.takeIn',
  module: 'probe',
  internal: true,
  input: z.strictObject({ id: idInput.optional(), name: z.string() }),
  run: (tx, { id, name }) => createObject(tx, { type: 'function', title: name, id }),
  label: () => ({ key: 'command.probe.take-in' }),
});

const createBench = (): Bench =>
  new Bench(benchProject(referenceSchema), { clock: createFixedClock(), ids: createFixedIds() }, [
    takeIn,
  ]);

const call = { name: 'probe.takeIn', input: { name: 'Found' } };
const unknown = (command: string) => ({
  code: 'invalid-input',
  message: { key: 'error.invalid-input.unknown-command', params: { command } },
  issues: [{ path: '', code: 'unknown-command' }],
});

describe('an internal command', () => {
  it('is refused like one that does not exist, as long as nobody allows it', () => {
    const bench = createBench();
    const refused = bench.refusal(call.name, call.input);
    expect(refused).toMatchObject(unknown(call.name));
    // Nothing but the name tells the two apart.
    const other = bench.refusal('probe.nothing', call.input);
    expect(JSON.stringify(refused).replaceAll(call.name, 'x')).toBe(
      JSON.stringify(other).replaceAll('probe.nothing', 'x'),
    );
    for (const internal of [undefined, { internal: false }]) {
      const done = bench.engine.execute(bench.state, call, 'external', internal);
      expect(done).toMatchObject({ ok: false, error: unknown(call.name) });
    }
  });

  it('is refused inside a batch as well, and nothing of the batch happens', () => {
    const bench = createBench();
    const { state } = bench;
    const files = bench.files();
    const commands = [{ name: 'project.update', input: { title: 'Other' } }, call];
    expect(bench.refusal('batch', { commands })).toMatchObject(unknown(call.name));
    expect(bench.state).toBe(state);
    expect(bench.files()).toEqual(files);
  });

  it('is never part of a preview', () => {
    const { engine, state } = createBench();
    expect(engine.preview(state, [call])).toMatchObject({ error: unknown(call.name) });
    expect(engine.preview(state, [call, call])).toMatchObject({ error: unknown(call.name) });
  });

  it('runs if the caller allows it, for this one call', () => {
    const bench = createBench();
    const { changeSet } = bench.runInternal(call.name, call.input);
    expect(changeSet).toMatchObject({ origin: 'user', command: call });
    expect(bench.state.undoStack).toEqual([changeSet]);
    expect(bench.refusal(call.name, call.input)).toMatchObject(unknown(call.name));
  });

  it('runs together with public ones in a batch, as one step to undo', () => {
    const bench = createBench();
    const before = bench.filesWithoutCounters();
    const link = { type: 'realizes', source: at.board, target: '$new:found' };
    const { changeSet } = bench.runInternal('batch', {
      commands: [
        { name: 'probe.takeIn', input: { id: '$new:found', name: 'Found' } },
        { name: 'link.create', input: link },
      ],
    });
    expect(changeSet?.changes.map(({ kind }) => kind)).toEqual(['object', 'link', 'project']);
    expect(bench.state.undoStack).toHaveLength(1);
    bench.undo();
    expect(bench.filesWithoutCounters()).toEqual(before);
  });

  it('is still checked: its input, and what it leaves behind', () => {
    const bench = createBench();
    const refused = (input: unknown) =>
      bench.engine.execute(bench.state, { name: call.name, input }, 'user', { internal: true });
    expect(refused({})).toMatchObject({ error: { code: 'invalid-input' } });
    expect(refused({ name: '' })).toMatchObject({ error: { code: 'constraint' } });
    expect(refused({ name: 'X', id: benchId(11) })).toMatchObject({
      error: { issues: [{ code: 'id-taken' }] },
    });
  });
});
