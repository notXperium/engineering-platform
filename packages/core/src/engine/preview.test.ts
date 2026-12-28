import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import type { CommandCall } from './engine.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Same project, same time, same identifiers to come. */
function createBench(): Bench {
  const clock = createFixedClock('2026-12-22T10:00:00Z');
  return new Bench(benchProject(referenceSchema), { clock, ids: createFixedIds() });
}

const create: CommandCall = { name: 'object.create', input: { type: 'note', title: 'New' } };
const remove: CommandCall = { name: 'object.delete', input: { ids: [at.sensor] } };
const link: CommandCall = {
  name: 'link.create',
  input: { type: 'contains', source: at.housing, target: at.loose },
};

describe('preview', () => {
  it.each([create, remove, link])('gives the change set that execute gives: $name', (call) => {
    const { engine, state } = createBench();
    const previewed = engine.preview(state, [call]);
    const executed = createBench().run(call.name, call.input);
    expect(previewed).toEqual({ ok: true, ...executed });
    expect(executed.changeSet?.changes).not.toEqual([]);
  });

  it('takes several commands for one step, like a batch', () => {
    const calls = [
      { name: 'object.create', input: { id: '$new:a', type: 'element', title: 'New' } },
      { name: 'link.create', input: { type: 'contains', source: at.board, target: '$new:a' } },
      remove,
    ];
    const { engine, state } = createBench();
    const previewed = engine.preview(state, calls);
    expect(previewed).toEqual({ ok: true, ...createBench().run('batch', { commands: calls }) });
    expect(previewed).toMatchObject({ result: { ids: { a: fixedId(1) } } });
  });

  it('says how much would be deleted', () => {
    const { engine, state } = createBench();
    expect(engine.preview(state, [remove])).toMatchObject({ result: { links: 6 } });
  });

  it('changes nothing and gives no new state', () => {
    const bench = createBench();
    const files = bench.files();
    const { state } = bench;
    const previewed = bench.engine.preview(state, [remove]);
    expect(previewed).not.toHaveProperty('state');
    expect(bench.state).toBe(state);
    expect(state).toMatchObject({ rev: 0, undoStack: [], redoStack: [] });
    expect(bench.files()).toEqual(files);
  });

  it('refuses what execute refuses, for the same reasons', () => {
    const call = { name: 'object.delete', input: { ids: [benchId(999)] } };
    const { engine, state } = createBench();
    const refused = { ok: false, error: createBench().refusal(call.name, call.input) };
    expect(engine.preview(state, [call])).toEqual(refused);
    expect(engine.preview(state, [create, call])).toEqual(refused);
  });

  it('has nothing to say about no commands', () => {
    const { engine, state } = createBench();
    expect(engine.preview(state, [])).toMatchObject({ ok: true, changeSet: undefined });
  });
});
