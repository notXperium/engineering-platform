import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { z, type GraphReader } from '../model/index.ts';
import { issue, refuse } from './command-error.ts';
import { defineCommand } from './command.ts';
import { kernelCommands } from './commands/index.ts';
import { createEngine } from './engine.ts';
import { createObject } from './objects.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Commands as a module will register them. They exist only here. */
const stampAll = defineCommand({
  name: 'probe.stamp-all',
  module: 'probe',
  input: z.strictObject({ type: z.string() }),
  run(tx, { type }) {
    const objects = tx.graph.objects(type);
    for (const { id } of objects) {
      tx.patchObject(id, { description: `Seen at ${tx.now()}` });
      createObject(tx, { type: 'note', title: `About ${id}` });
    }
    return { stamped: objects.length };
  },
  label: ({ type }, { stamped }, before) => ({
    key: 'command.probe.stamp-all',
    params: { type, stamped, before: before.objects('note').length },
  }),
});

const fail = defineCommand({
  name: 'probe.fail',
  module: 'probe',
  input: z.strictObject({ how: z.enum(['refuse', 'throw']) }),
  run(tx, { how }) {
    tx.deleteObject(at.loose);
    if (how === 'throw') throw new TypeError('A mistake in the code.');
    refuse('constraint', [issue('constraint', 'probe', { objectId: at.loose })]);
  },
  label: () => ({ key: 'command.probe.fail' }),
});

function createBench(): Bench {
  const clock = createFixedClock('2026-12-22T10:00:00Z');
  return new Bench(benchProject(referenceSchema), { clock, ids: createFixedIds() }, [
    stampAll,
    fail,
  ]);
}

describe('execute', () => {
  it('runs the command of a module and gives a change set', () => {
    const bench = createBench();
    const { graph } = bench;
    const { result, changeSet } = bench.run('probe.stamp-all', { type: 'function' });
    expect(result).toEqual({ stamped: 1 });
    expect(changeSet).toEqual({
      rev: 1,
      origin: 'user',
      command: { name: 'probe.stamp-all', input: { type: 'function' } },
      label: {
        key: 'command.probe.stamp-all',
        params: { type: 'function', stamped: 1, before: 1 },
      },
      changes: [
        {
          kind: 'object',
          id: fixedId(1),
          before: null,
          after: bench.graph.object(fixedId(1)),
        },
        {
          kind: 'object',
          id: at.measure,
          before: graph.object(at.measure),
          after: { ...graph.object(at.measure), description: 'Seen at 2026-12-22T10:00:00Z' },
        },
      ],
    });
  });

  it('has one time for everything a command does, however long it takes', () => {
    let seconds = 10;
    const clock = { now: () => `2026-12-22T10:00:${seconds++}Z` };
    const graph = benchProject(referenceSchema);
    const bench = new Bench(graph, { clock, ids: createFixedIds() }, [stampAll]);
    bench.run('probe.stamp-all', { type: 'element' });
    const elements = bench.graph.objects('element');
    expect(new Set(elements.map(({ description }) => description))).toEqual(
      new Set(['Seen at 2026-12-22T10:00:10Z']),
    );
    const notes = bench.graph.objects('note').filter(({ id }) => id !== at.note);
    expect(notes).toHaveLength(elements.length);
    expect(new Set(notes.map(({ props }) => JSON.stringify(props))).size).toBe(1);
  });

  it('gives each command a revision of its own', () => {
    const bench = createBench();
    for (const rev of [1, 2, 3]) {
      const { changeSet } = bench.run('object.create', { type: 'element', title: 'X' });
      expect(changeSet?.rev).toBe(rev);
      expect(bench.state.rev).toBe(rev);
    }
  });

  it('records the whole project if a counter rises', () => {
    const bench = createBench();
    const before = bench.graph.project;
    const { changeSet } = bench.run('object.create', { type: 'function', title: 'X' });
    expect(changeSet?.changes.at(-1)).toEqual({
      kind: 'project',
      before,
      after: { ...before, counters: { EL: 6, FN: 2, IF: 2, REQ: 2 } },
    });
  });

  it('leaves out what ends up as it was', () => {
    const bench = createBench();
    const { changeSet } = bench.run('batch', {
      commands: [
        { name: 'object.create', input: { id: '$new:a', type: 'note', title: 'Short life' } },
        { name: 'object.update', input: { id: at.board, patch: { title: 'X' } } },
        { name: 'object.update', input: { id: at.board, patch: { title: 'Board' } } },
        { name: 'object.update', input: { id: at.housing, patch: { title: 'Case' } } },
        { name: 'object.delete', input: { ids: ['$new:a'] } },
      ],
    });
    expect(changeSet?.changes.map((change) => change.kind === 'object' && change.id)).toEqual([
      at.housing,
    ]);
  });

  it('keeps the input as it was given, whatever the caller does with it later', () => {
    const bench = createBench();
    const props = { label: 'A', extra: undefined, disciplines: ['software'] };
    const input = { type: 'element', title: 'X', props };
    const { changeSet } = bench.run('object.create', input);
    props.label = 'B';
    props.disciplines.push('mechanical');
    expect(changeSet?.command?.input).toEqual({
      type: 'element',
      title: 'X',
      props: { label: 'A', disciplines: ['software'] },
    });
    expect(bench.graph.object(fixedId(1))?.props).toEqual({
      label: 'A',
      disciplines: ['software'],
    });
  });

  it('refuses unknown commands', () => {
    expect(createBench().refusal('object.paint', {})).toEqual({
      code: 'invalid-input',
      message: { key: 'error.invalid-input.unknown-command', params: { command: 'object.paint' } },
      issues: [
        {
          path: '',
          code: 'unknown-command',
          message: {
            key: 'error.invalid-input.unknown-command',
            params: { command: 'object.paint' },
          },
        },
      ],
    });
  });

  it('gives the refusal of a command as a value, and nothing it did before stays', () => {
    const bench = createBench();
    const { state } = bench;
    expect(bench.refusal('probe.fail', { how: 'refuse' })).toMatchObject({
      code: 'constraint',
      issues: [{ code: 'probe', objectId: at.loose }],
    });
    expect(bench.refusal('probe.fail', { how: 'shout' })).toMatchObject({
      code: 'invalid-input',
      issues: [{ code: 'wrong-value', path: 'how' }],
    });
    expect(bench.state).toBe(state);
    expect(bench.graph.object(at.loose)).toBeDefined();
  });

  it('gives a mistake in the code as "internal", with its cause', () => {
    const bench = createBench();
    const call = { name: 'probe.fail', input: { how: 'throw' } };
    const failed = bench.engine.execute(bench.state, call);
    expect(failed).toEqual({
      ok: false,
      error: { code: 'internal', message: { key: 'error.internal' } },
      cause: new TypeError('A mistake in the code.'),
    });
  });

  it('gives only plain JSON to those who listen', () => {
    const bench = createBench();
    const { changeSet } = bench.run('object.delete', { ids: [at.sensor] });
    expect(JSON.parse(JSON.stringify(changeSet))).toEqual(changeSet);
    const error = bench.refusal('object.delete', { ids: [at.board] });
    expect(JSON.parse(JSON.stringify(error))).toEqual(error);
  });
});

describe('the origin of a change', () => {
  it.each(['user', 'ai', 'import'] as const)('%s: can be undone', (origin) => {
    const bench = createBench();
    const { changeSet } = bench.run('project.update', { title: 'X' }, origin);
    expect(changeSet).toMatchObject({ origin, command: { name: 'project.update' } });
    expect(bench.state.undoStack).toEqual([changeSet]);
  });

  it.each(['external', 'sync'] as const)(
    '%s: is an entry of the application, without a command and never undone',
    (origin) => {
      const bench = createBench();
      bench.run('project.update', { title: 'X' });
      bench.run('project.update', { title: 'Y' });
      bench.undo();
      const { undoStack, redoStack } = bench.state;
      const { changeSet } = bench.run(
        'object.update',
        {
          id: at.board,
          patch: { description: 'Changed outside.' },
        },
        origin,
      );
      expect(changeSet).toMatchObject({ rev: 4, origin });
      expect(changeSet).not.toHaveProperty('command');
      // It is not on the stack, and what was undone can still be redone.
      expect(bench.state.undoStack).toBe(undoStack);
      expect(bench.state.redoStack).toBe(redoStack);
      bench.undo();
      expect(bench.graph.project.title).toBe('Bench');
      expect(bench.graph.object(at.board)?.description).toBe('Changed outside.');
    },
  );
});

describe('createEngine', () => {
  const ports = { modules: [], clock: createFixedClock(), ids: createFixedIds() };

  it('refuses two commands with one name, and another "batch"', () => {
    const twice = [...kernelCommands, ...kernelCommands.slice(0, 1)];
    expect(() => createEngine({ ...ports, commands: twice })).toThrow();
    const batch = { ...stampAll, name: 'batch' };
    expect(() => createEngine({ ...ports, commands: [batch] })).toThrow();
  });
});

describe('the model a command sees', () => {
  it('contains what the command has changed so far', () => {
    const seen: unknown[] = [];
    const look = (graph: GraphReader): void => {
      const { counters } = graph.project;
      seen.push([graph.objects('note').length, graph.link(at.noteConcerns)?.id, counters]);
    };
    const probe = defineCommand({
      name: 'probe.look',
      module: 'probe',
      input: z.strictObject({}),
      run(tx) {
        look(tx.graph);
        const { id } = createObject(tx, { type: 'note', title: 'A' });
        tx.deleteLink(at.noteConcerns);
        tx.nextKey('EL');
        look(tx.graph);
        tx.deleteObject(id);
        tx.putObject({ id, type: 'note', title: 'B' });
        tx.patchObject(id, { props: { date: '2026-01-01T00:00:00Z' } });
        look(tx.graph);
        // Neither exists, so nothing happens.
        tx.patchObject(benchId(999), { title: 'X' });
        tx.patchLink(benchId(999), { props: null });
        tx.deleteObject(benchId(999));
        look(tx.graph);
        return null;
      },
      label: () => ({ key: 'probe' }),
    });
    const ports = { clock: createFixedClock(), ids: createFixedIds() };
    const bench = new Bench(benchProject(referenceSchema), ports, [probe]);
    bench.run('probe.look', {});
    const counters = { FN: 1, IF: 2, REQ: 2 };
    expect(seen).toEqual([
      [1, at.noteConcerns, { ...counters, EL: 6 }],
      [2, undefined, { ...counters, EL: 7 }],
      [2, undefined, { ...counters, EL: 7 }],
      [2, undefined, { ...counters, EL: 7 }],
    ]);
    expect(bench.graph.object(fixedId(1))?.title).toBe('B');
  });
});
