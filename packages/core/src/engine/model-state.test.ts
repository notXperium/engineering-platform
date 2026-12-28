import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createModelState, redo, undo, UNDO_LIMIT } from './model-state.ts';
import { at, Bench, benchProject } from './test-bench.ts';

function createBench(): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(benchProject(referenceSchema), ports);
}

const rename = (bench: Bench, title: string): void => {
  bench.run('object.update', { id: at.board, patch: { title } });
};

describe('the undo stack', () => {
  it('refuses undo and redo if there is nothing, and says so', () => {
    const state = createModelState(benchProject(referenceSchema));
    expect(undo(state)).toMatchObject({
      ok: false,
      error: { code: 'constraint', message: { key: 'error.constraint.nothing-to-undo' } },
    });
    expect(redo(state)).toMatchObject({
      ok: false,
      error: { code: 'constraint', message: { key: 'error.constraint.nothing-to-redo' } },
    });
  });

  it('gives undo and redo a revision, an origin and the name of the step', () => {
    const bench = createBench();
    rename(bench, 'X');
    const step = bench.state.undoStack[0];
    expect(bench.undo()).toMatchObject({
      rev: 2,
      origin: 'undo',
      command: step?.command,
      label: { key: 'command.object.rename' },
    });
    expect(bench.state.redoStack).toEqual([step]);
    expect(bench.redo()).toMatchObject({ rev: 3, origin: 'redo', label: step?.label });
    expect(bench.state).toMatchObject({ rev: 3, undoStack: [step], redoStack: [] });
  });

  it('forgets what was undone once there is a new command', () => {
    const bench = createBench();
    rename(bench, 'X');
    bench.undo();
    rename(bench, 'Y');
    expect(bench.state.redoStack).toEqual([]);
    expect(redo(bench.state).ok).toBe(false);
  });

  it('keeps the last 200 steps', () => {
    expect(UNDO_LIMIT).toBe(200);
    const bench = createBench();
    for (let step = 1; step <= 203; step++) rename(bench, `Step ${step}`);
    expect(bench.state.undoStack).toHaveLength(200);
    for (let step = 1; step <= 200; step++) bench.undo();
    expect(undo(bench.state).ok).toBe(false);
    expect(bench.graph.object(at.board)?.title).toBe('Step 3');
    for (let step = 1; step <= 200; step++) bench.redo();
    expect(bench.graph.object(at.board)?.title).toBe('Step 203');
  });

  it('takes no step that only raised a counter', () => {
    const bench = createBench();
    rename(bench, 'X');
    const { changeSet } = bench.run('batch', {
      commands: [
        { name: 'object.create', input: { id: '$new:a', type: 'element', title: 'Short life' } },
        { name: 'object.delete', input: { ids: ['$new:a'] } },
      ],
    });
    // It must be saved, so it has a revision; but the next undo is about the name.
    expect(changeSet).toMatchObject({ rev: 2, changes: [{ kind: 'project' }] });
    expect(bench.state.undoStack).toHaveLength(1);
    bench.undo();
    expect(bench.graph.object(at.board)?.title).toBe('Board');
    expect(bench.graph.project.counters).toMatchObject({ EL: 7 });
  });

  it('starts empty, with the revision that is given', () => {
    const graph = benchProject(referenceSchema);
    expect(createModelState(graph)).toEqual({ graph, rev: 0, undoStack: [], redoStack: [] });
    expect(createModelState(graph, 17).rev).toBe(17);
  });

  it('keeps a step that cannot be undone on top, until it can', () => {
    const bench = createBench();
    bench.run('project.update', { title: 'First' });
    rename(bench, 'Second');
    const { undoStack } = bench.state;
    bench.run('object.update', { id: at.board, patch: { title: 'Foreign' } }, 'external');
    for (let attempt = 1; attempt <= 2; attempt++) {
      expect(undo(bench.state)).toMatchObject({ ok: false, error: { code: 'conflict' } });
      expect(bench.state.undoStack).toEqual(undoStack);
      expect(bench.state.redoStack).toEqual([]);
    }
    // The step below is out of reach as long as this lasts.
    expect(bench.graph.project.title).toBe('First');
    bench.run('object.update', { id: at.board, patch: { title: 'Second' } }, 'external');
    bench.undo();
    bench.undo();
    expect(bench.graph.object(at.board)?.title).toBe('Board');
    expect(bench.graph.project.title).toBe('Bench');
  });

  it('is out of reach for everybody who gets a state or a change set', () => {
    const bench = createBench();
    rename(bench, 'X');
    const { state } = bench;
    const step = state.undoStack[0];
    for (const kept of [state, state.undoStack, state.redoStack, step, step?.changes]) {
      expect(Object.isFrozen(kept)).toBe(true);
    }
    expect(step?.changes.every((change) => Object.isFrozen(change))).toBe(true);
    expect(Object.isFrozen(bench.undo())).toBe(true);
    expect(Object.isFrozen(bench.state.redoStack)).toBe(true);
  });

  it('never changes a state that is given', () => {
    const bench = createBench();
    const states = [bench.state];
    rename(bench, 'X');
    states.push(bench.state);
    bench.undo();
    states.push(bench.state);
    bench.redo();
    expect(states.map(({ rev, graph }) => [rev, graph.object(at.board)?.title])).toEqual([
      [0, 'Board'],
      [1, 'X'],
      [2, 'Board'],
    ]);
    expect(states.map(({ undoStack, redoStack }) => [undoStack.length, redoStack.length])).toEqual([
      [0, 0],
      [1, 0],
      [0, 1],
    ]);
  });
});
