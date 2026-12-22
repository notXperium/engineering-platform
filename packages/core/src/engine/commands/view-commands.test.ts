import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { nodesOf } from '../positions.ts';
import { at, Bench, benchId, benchProject } from '../test-bench.ts';

function createBench(): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(benchProject(referenceSchema), ports);
}

describe('view.setNodes', () => {
  it('sets, replaces and removes positions and leaves the others alone', () => {
    const bench = createBench();
    const view = bench.graph.object(at.graphView) ?? { id: '', type: '' };
    const { changeSet } = bench.run('view.setNodes', {
      view: at.graphView,
      nodes: {
        [at.board]: { x: 5, y: 6, collapsed: false },
        [at.measure]: { x: -20, y: 0, w: 100, h: 50 },
        [at.loose]: null,
        // Was never there: nothing to remove, and no reason to refuse.
        [benchId(999)]: null,
      },
    });
    const others = Object.entries(nodesOf(view)).filter(([id]) => id !== at.loose);
    expect(bench.graph.object(at.graphView)).toEqual({
      ...view,
      props: {
        kind: 'graph',
        scope: at.board,
        nodes: {
          ...Object.fromEntries(others),
          // The whole position is replaced, "collapsed" is gone.
          [at.board]: { x: 5, y: 6 },
          [at.measure]: { x: -20, y: 0, w: 100, h: 50 },
        },
      },
    });
    expect(changeSet?.label).toEqual({ key: 'command.view.set-nodes', params: { count: 4 } });
  });

  const position = { x: 1, y: 1 };
  it.each([
    ['unknown view', { view: benchId(999), nodes: {} }, 'not-found', 'object', 'view'],
    ['no view', { view: at.board, nodes: {} }, 'constraint', 'no-graph-view', 'view'],
    ['a table', { view: at.tableView, nodes: {} }, 'constraint', 'no-graph-view', 'view'],
    [
      'unknown object',
      { view: at.graphView, nodes: { [benchId(999)]: position } },
      'not-found',
      'object',
      'nodes',
    ],
    [
      'a link',
      { view: at.graphView, nodes: { [at.busAtChip]: position } },
      'not-found',
      'object',
      'nodes',
    ],
    [
      'no identifier',
      { view: at.graphView, nodes: { x: position } },
      'invalid-input',
      'invalid-id',
      'nodes.x',
    ],
    [
      'half a position',
      { view: at.graphView, nodes: { [at.chip]: { x: 1 } } },
      'invalid-input',
      'missing',
      `nodes.${at.chip}.y`,
    ],
    [
      'half a pixel',
      { view: at.graphView, nodes: { [at.chip]: { x: 1, y: 0.5 } } },
      'invalid-input',
      'wrong-type',
      `nodes.${at.chip}.y`,
    ],
    [
      'no width',
      { view: at.graphView, nodes: { [at.chip]: { x: 1, y: 1, w: 0 } } },
      'invalid-input',
      'wrong-value',
      `nodes.${at.chip}.w`,
    ],
    [
      'no height',
      { view: at.graphView, nodes: { [at.chip]: { x: 1, y: 1, h: -1 } } },
      'invalid-input',
      'wrong-value',
      `nodes.${at.chip}.h`,
    ],
    [
      'unknown field',
      { view: at.graphView, nodes: { [at.chip]: { x: 1, y: 1, z: 1 } } },
      'invalid-input',
      'unknown-field',
      `nodes.${at.chip}.z`,
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const error = createBench().refusal('view.setNodes', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});
