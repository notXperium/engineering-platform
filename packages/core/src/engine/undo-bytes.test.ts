// For every command: undo gives back the bytes from before, except for the
// counters of the short names, and redo gives the bytes from after
// (02-befehle.md, section 6).

import {
  createFixedClock,
  createFixedIds,
  loadBrokenProject,
  loadEdgeCases,
  loadSampleProject,
  referenceSchema,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { readProject, schemaIndex, type Graph, type ProjectFiles } from '../model/index.ts';
import { kernelCommands } from './commands/index.ts';
import { BATCH, type CommandCall } from './engine.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

function createBench(graph: Graph = benchProject(referenceSchema)): Bench {
  return new Bench(graph, { clock: createFixedClock(), ids: createFixedIds() });
}

function open(files: ProjectFiles): Graph {
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

function expectUndoAndRedo(bench: Bench, { name, input }: CommandCall): void {
  const before = bench.filesWithoutCounters();
  const { changeSet } = bench.run(name, input);
  const after = bench.files();
  // Otherwise the rest would prove nothing.
  expect(changeSet?.changes).not.toEqual([]);
  expect(bench.filesWithoutCounters()).not.toEqual(before);

  const undone = bench.undo();
  expect(bench.filesWithoutCounters()).toEqual(before);
  expect(undone).toMatchObject({ origin: 'undo', label: changeSet?.label });
  const redone = bench.redo();
  expect(bench.files()).toEqual(after);
  expect(redone).toMatchObject({ origin: 'redo', label: changeSet?.label });
}

const create = (type: string, title: string, more: object = {}): CommandCall => ({
  name: 'object.create',
  input: { type, title, ...more },
});

const calls: readonly (readonly [string, CommandCall])[] = [
  ['a new name', { name: 'project.update', input: { title: 'Other', description: 'New.' } }],
  ['hidden modules', { name: 'project.setModules', input: { hidden: [], enabled: ['ee'] } }],
  ['an element', create('element', 'New', { props: { quantity: 3 }, variants: [at.blue] })],
  ['a requirement', create('requirement', 'New', { description: 'Why.\nHow.' })],
  ['a note', create('note', 'New')],
  ['a view', create('view', 'New', { props: { kind: 'graph', scope: at.board } })],
  [
    'several fields',
    {
      name: 'object.update',
      input: {
        id: at.sensor,
        patch: {
          title: 'New',
          description: null,
          variants: [at.green],
          props: { metrics: { mass: { value: 6 }, cost: { unit: 'EUR', value: 3 } }, phase: null },
        },
      },
    },
  ],
  ['an object without links', { name: 'object.delete', input: { ids: [at.loose] } }],
  [
    'objects with links, positions and references',
    { name: 'object.delete', input: { ids: [at.sensor, at.chip, at.housing, at.accuracy] } },
  ],
  ['what a view shows', { name: 'object.delete', input: { ids: [at.graphView, at.note] } }],
  [
    'a link',
    { name: 'link.create', input: { type: 'realizes', source: at.board, target: at.measure } },
  ],
  [
    'an end that drops a position',
    { name: 'link.create', input: { type: 'connects', source: at.plug, target: at.housing } },
  ],
  [
    'a parent that drops positions',
    { name: 'link.create', input: { type: 'contains', source: at.board, target: at.loose } },
  ],
  [
    'fields of a link',
    {
      name: 'link.update',
      input: {
        id: at.busAtSensor,
        patch: { props: { port: null, role: 'a' }, variants: [at.blue] },
      },
    },
  ],
  [
    'links',
    {
      name: 'link.delete',
      input: { ids: [at.deviceHoldsBoard, at.busAtHousing, at.noteConcerns] },
    },
  ],
  [
    'positions',
    {
      name: 'view.setNodes',
      input: {
        view: at.graphView,
        nodes: { [at.board]: { x: 1, y: 2 }, [at.measure]: { x: 3, y: 4 }, [at.loose]: null },
      },
    },
  ],
  [
    'several commands',
    {
      name: BATCH,
      input: {
        commands: [
          create('element', 'New', { id: '$new:part' }),
          {
            name: 'link.create',
            input: { type: 'contains', source: at.board, target: '$new:part' },
          },
          { name: 'object.update', input: { id: '$new:part', patch: { description: 'x' } } },
          { name: 'object.delete', input: { ids: [at.chip] } },
          { name: 'project.update', input: { title: 'Other' } },
        ],
      },
    },
  ],
];

describe('undo and redo', () => {
  it('are tried with every command', () => {
    const tried = new Set(calls.map(([, { name }]) => name));
    expect([...tried].sort()).toEqual([BATCH, ...kernelCommands.map(({ name }) => name)].sort());
    expect(tried.size).toBe(10);
  });

  it.each(calls)('restore the bytes: %s ($name)', (_, call) => {
    expectUndoAndRedo(createBench(), call);
  });

  /** Objects that may go: no element with elements inside, no variant in use. */
  function deletable(graph: Graph): readonly string[] {
    return graph
      .objects()
      .filter(({ id, type }) => type !== 'variant' && id !== graph.project.root)
      .map(({ id }) => id)
      .filter((id) => graph.linksOf(id, { type: 'contains', direction: 'out' }).length === 0);
  }

  it('restore the bytes of the sample project, every object and link changed and deleted', () => {
    const graph = open(loadSampleProject());
    for (const { id, type } of graph.objects()) {
      // Where the title belongs to a module, object.update does not set it.
      const isManaged = schemaIndex(graph.schema).types.get(type)?.managed?.includes('title');
      const patch = { ...(!isManaged && { title: 'New' }), description: 'New' };
      expectUndoAndRedo(createBench(graph), { name: 'object.update', input: { id, patch } });
    }
    for (const id of deletable(graph)) {
      expectUndoAndRedo(createBench(graph), { name: 'object.delete', input: { ids: [id] } });
    }
    for (const { id } of graph.links()) {
      expectUndoAndRedo(createBench(graph), { name: 'link.delete', input: { ids: [id] } });
    }
    expect(deletable(graph).length).toBeGreaterThan(40);
  });

  it('restore the bytes of the edge cases, unknown fields included', () => {
    const graph = open(loadEdgeCases());
    // One of the objects has unknown fields with these names.
    const unknown = { props: { '10': null, custom: null } };
    for (const { id, type } of graph.objects()) {
      // Where the title belongs to a module, object.update does not set it.
      const isManaged = schemaIndex(graph.schema).types.get(type)?.managed?.includes('title');
      const patch = { [isManaged ? 'description' : 'title']: 'New', ...unknown };
      expectUndoAndRedo(createBench(graph), { name: 'object.update', input: { id, patch } });
    }
    for (const id of deletable(graph)) {
      expectUndoAndRedo(createBench(graph), { name: 'object.delete', input: { ids: [id] } });
    }
    expect(deletable(graph).length).toBeGreaterThan(8);
  });

  it.each(['unknown-choice', 'wrong-data-type', 'duplicate-key', 'line-not-json'])(
    'restore the faults of a damaged project as well: %s',
    (name) => {
      const graph = open(loadBrokenProject(name));
      const patch = { title: 'New', props: null, description: null };
      for (const { id } of graph.objects()) {
        expectUndoAndRedo(createBench(graph), { name: 'object.update', input: { id, patch } });
      }
      for (const id of deletable(graph)) {
        expectUndoAndRedo(createBench(graph), { name: 'object.delete', input: { ids: [id] } });
      }
    },
  );

  it('go back and forth over many steps', () => {
    const bench = createBench();
    const states = [bench.filesWithoutCounters()];
    for (const [, { name, input }] of calls.filter(([, call]) => call.name !== BATCH)) {
      const done = bench.engine.execute(bench.state, { name, input });
      // Some no longer fit after the ones before; those change nothing.
      if (!done.ok) continue;
      bench.state = done.state;
      states.push(bench.filesWithoutCounters());
    }
    expect(states.length).toBeGreaterThan(10);
    for (const expected of states.slice(0, -1).reverse()) {
      bench.undo();
      expect(bench.filesWithoutCounters()).toEqual(expected);
    }
    for (const expected of states.slice(1)) {
      bench.redo();
      expect(bench.filesWithoutCounters()).toEqual(expected);
    }
  });

  it('never set a counter back, so no short name is given twice', () => {
    const bench = createBench();
    const createElement = (title: string): unknown =>
      bench.run('object.create', { type: 'element', title }).result;
    expect(createElement('A')).toMatchObject({ key: 'EL-007' });
    expect(createElement('B')).toMatchObject({ key: 'EL-008' });
    bench.undo();
    bench.undo();
    expect(bench.graph.project.counters).toMatchObject({ EL: 8 });
    // A comes back with its own short name, and C follows after B.
    bench.redo();
    expect(bench.graph.objectsWithKey('EL-007')).toHaveLength(1);
    expect(bench.graph.project.counters).toMatchObject({ EL: 8 });
    expect(createElement('C')).toMatchObject({ key: 'EL-009' });
  });

  it('restore an identifier that was given by hand', () => {
    const bench = createBench();
    bench.run('object.create', { type: 'function', title: 'X', id: benchId(900) });
    bench.undo();
    expect(bench.graph.object(benchId(900))).toBeUndefined();
    bench.redo();
    expect(bench.graph.object(benchId(900))?.title).toBe('X');
  });
});
