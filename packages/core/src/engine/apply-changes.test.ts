// Undo, redo and unsaved steps meet a model that has changed since
// (02-befehle.md, section 6; 06-speicher.md, section 5).

import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  propsOf,
  type Graph,
  type JsonValue,
  type Link,
  type ModelObject,
} from '../model/index.ts';
import { applyChanges } from './apply-changes.ts';
import type { ChangeSet } from './change-set.ts';
import type { CommandCall } from './engine.ts';
import { redo, undo } from './model-state.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

function createBench(graph: Graph = benchProject(referenceSchema)): Bench {
  return new Bench(graph, { clock: createFixedClock(), ids: createFixedIds() });
}

const update = (id: string, patch: object): CommandCall => ({
  name: 'object.update',
  input: { id, patch },
});

/** The step of the user and then, behind its back, what somebody else did. */
function benchAfter(step: CommandCall, ...foreign: readonly CommandCall[]): Bench {
  const bench = createBench();
  bench.run(step.name, step.input);
  for (const { name, input } of foreign) bench.run(name, input, 'external');
  return bench;
}

function objectOf(graph: Graph, id: string): ModelObject {
  const object = graph.object(id);
  if (!object) throw new Error(`No object ${id}`);
  return object;
}

/** Undo must refuse, and nothing may change. */
function expectRefusedUndo(bench: Bench, code: string, issues: readonly object[]): void {
  const { state } = bench;
  const files = bench.files();
  const refused = undo(state);
  expect(refused).toMatchObject({ ok: false, error: { code, issues } });
  expect(bench.state).toBe(state);
  expect(state.undoStack).toHaveLength(1);
  expect(bench.files()).toEqual(files);
}

describe('undo after a foreign change', () => {
  it('to another field of the same object: takes back its own and leaves the other', () => {
    const bench = benchAfter(
      update(at.sensor, { title: 'Mine', props: { label: 'Mine', phase: null } }),
      update(at.sensor, { description: 'Foreign', props: { model: 'Foreign' } }),
    );
    const { changes } = bench.undo();
    const before = objectOf(benchProject(referenceSchema), at.sensor);
    expect(bench.graph.object(at.sensor)).toEqual({
      ...before,
      description: 'Foreign',
      props: { ...propsOf(before), model: 'Foreign' },
    });
    // What is reported is what really happened, not the change of the command turned round.
    expect(changes).toEqual([
      {
        kind: 'object',
        id: at.sensor,
        before: expect.objectContaining({ title: 'Mine', description: 'Foreign' }) as unknown,
        after: bench.graph.object(at.sensor),
      },
    ]);
    // And redo does the same the other way round.
    bench.redo();
    expect(bench.graph.object(at.sensor)).toMatchObject({
      title: 'Mine',
      description: 'Foreign',
      props: { label: 'Mine', model: 'Foreign' },
    });
    expect(propsOf(objectOf(bench.graph, at.sensor))).not.toHaveProperty('phase');
  });

  it('to another metric, another node of a view, another list of modules', () => {
    const bench = benchAfter(
      {
        name: 'batch',
        input: {
          commands: [
            update(at.sensor, { props: { metrics: { cost: { unit: 'EUR', value: 1 } } } }),
            { name: 'view.setNodes', input: { view: at.graphView, nodes: { [at.chip]: null } } },
            { name: 'project.setModules', input: { hidden: ['planning'] } },
            { name: 'link.update', input: { id: at.busAtChip, patch: { props: { port: 'A' } } } },
          ],
        },
      },
      update(at.sensor, { props: { metrics: { power: { unit: 'W', value: 2 } } } }),
      {
        name: 'view.setNodes',
        input: { view: at.graphView, nodes: { [at.measure]: { x: 7, y: 7 }, [at.board]: null } },
      },
      { name: 'project.setModules', input: { enabled: ['ee'] } },
      { name: 'link.update', input: { id: at.busAtChip, patch: { props: { role: 'B' } } } },
    );
    bench.undo();
    const { graph } = bench;
    expect(propsOf(objectOf(graph, at.sensor))['metrics']).toEqual({
      mass: { unit: 'g', value: 5, basis: 'total' },
      power: { unit: 'W', value: 2 },
    });
    const nodes = propsOf(objectOf(graph, at.graphView))['nodes'] as Record<string, JsonValue>;
    expect(nodes[at.chip]).toEqual({ x: 200, y: 40 });
    expect(nodes[at.measure]).toEqual({ x: 7, y: 7 });
    expect(nodes).not.toHaveProperty(at.board);
    expect(graph.project.modules).toEqual({ enabled: ['ee'], hidden: ['requirements'] });
    expect(graph.link(at.busAtChip)?.props).toEqual({ role: 'B' });
  });

  it('to another object: brings back what was deleted', () => {
    const bench = benchAfter(
      { name: 'object.delete', input: { ids: [at.sensor] } },
      update(at.board, { title: 'Foreign' }),
    );
    bench.undo();
    const before = benchProject(referenceSchema);
    expect(bench.graph.object(at.sensor)).toEqual(before.object(at.sensor));
    expect(bench.graph.linksOf(at.sensor)).toEqual(before.linksOf(at.sensor));
    expect(bench.graph.object(at.board)?.title).toBe('Foreign');
  });

  it.each<[string, CommandCall, CommandCall, string, readonly object[]]>([
    [
      'the same field',
      update(at.sensor, { title: 'Mine', props: { label: 'Mine' } }),
      update(at.sensor, { title: 'Foreign' }),
      'conflict',
      [
        {
          code: 'field-changed',
          path: 'title',
          objectId: at.sensor,
          message: { key: 'error.conflict.field-changed', params: { field: 'title' } },
        },
      ],
    ],
    [
      'the same field back to what it was',
      update(at.sensor, { title: 'Mine' }),
      update(at.sensor, { title: 'Sensor' }),
      'conflict',
      [{ code: 'field-changed', path: 'title' }],
    ],
    [
      'the unit, while the step changed the value',
      update(at.sensor, { props: { metrics: { mass: { value: 6 } } } }),
      update(at.sensor, { props: { metrics: { mass: { unit: 'kg' } } } }),
      'conflict',
      [{ code: 'field-changed', path: 'props.metrics.mass' }],
    ],
    [
      'the same list',
      update(at.sensor, { props: { disciplines: ['software'] } }),
      update(at.sensor, { props: { disciplines: ['software', 'mechanical'] } }),
      'conflict',
      [{ code: 'field-changed', path: 'props.disciplines' }],
    ],
    [
      'the same position',
      {
        name: 'view.setNodes',
        input: { view: at.graphView, nodes: { [at.chip]: { x: 1, y: 1 } } },
      },
      { name: 'view.setNodes', input: { view: at.graphView, nodes: { [at.chip]: null } } },
      'conflict',
      [
        { code: 'field-changed', path: `props.nodes.${at.chip}.x` },
        { code: 'field-changed', path: `props.nodes.${at.chip}.y` },
      ],
    ],
    [
      'the object that was changed is gone',
      update(at.loose, { title: 'Mine' }),
      { name: 'object.delete', input: { ids: [at.loose] } },
      'conflict',
      [{ code: 'record-missing', path: '', objectId: at.loose }],
    ],
    [
      'any field of an object that undo would delete',
      { name: 'object.create', input: { type: 'function', title: 'Mine' } },
      update(fixedId(1), { description: 'Foreign' }),
      'conflict',
      [{ code: 'record-changed', path: '', objectId: fixedId(1) }],
    ],
    [
      'the name of the project',
      { name: 'project.update', input: { title: 'Mine' } },
      { name: 'project.update', input: { title: 'Foreign' } },
      'conflict',
      [{ code: 'field-changed', path: 'title' }],
    ],
    [
      'a link, and undo would delete its end',
      { name: 'object.create', input: { type: 'function', title: 'Mine' } },
      { name: 'link.create', input: { type: 'realizes', source: at.chip, target: fixedId(1) } },
      'constraint',
      [{ code: 'missing-end', message: { params: { link: fixedId(2) } } }],
    ],
    [
      'an object that is now meant for a variant undo would delete',
      { name: 'object.create', input: { type: 'variant', title: 'Mine' } },
      update(at.loose, { variants: [fixedId(1)] }),
      'constraint',
      [{ code: 'missing-object', path: 'variants.0', objectId: at.loose }],
    ],
    [
      'the end of a link that undo would bring back',
      { name: 'link.delete', input: { ids: [at.noteConcerns] } },
      { name: 'object.delete', input: { ids: [at.note] } },
      'constraint',
      [{ code: 'missing-end', message: { params: { link: at.noteConcerns } } }],
    ],
    [
      'the parent of an element that undo would put back',
      { name: 'link.delete', input: { ids: [at.boardHoldsChip] } },
      { name: 'link.create', input: { type: 'contains', source: at.housing, target: at.chip } },
      'constraint',
      [{ code: 'too-many-incoming' }],
    ],
    [
      'part of a position undo would remove',
      {
        name: 'view.setNodes',
        input: { view: at.graphView, nodes: { [at.measure]: { x: 1, y: 1 } } },
      },
      {
        name: 'view.setNodes',
        input: { view: at.graphView, nodes: { [at.measure]: { x: 1, y: 1, w: 50 } } },
      },
      'constraint',
      [
        { code: 'required', path: `props.nodes.${at.measure}.x` },
        { code: 'required', path: `props.nodes.${at.measure}.y` },
      ],
    ],
  ])('refuses and changes nothing: %s', (_, step, foreign, code, issues) => {
    expectRefusedUndo(benchAfter(step, foreign), code, issues);
  });

  it('redo refuses for the same reasons', () => {
    const bench = createBench();
    bench.run('object.update', { id: at.sensor, patch: { title: 'Mine' } });
    bench.undo();
    bench.run('object.update', { id: at.sensor, patch: { title: 'Foreign' } }, 'external');
    const { state } = bench;
    expect(redo(state)).toMatchObject({
      ok: false,
      error: { code: 'conflict', issues: [{ code: 'field-changed', path: 'title' }] },
    });
    expect(state.redoStack).toHaveLength(1);
  });
});

describe('a record that comes back', () => {
  const graphView = (more: object): object => ({ kind: 'graph', ...more });

  /** Creates something, deletes it, and then somebody else deletes what it pointed to. */
  function benchWithout(created: object, target: string): Bench {
    const bench = createBench();
    bench.run('object.create', { ...created, id: benchId(900), title: 'X' });
    bench.run('object.delete', { ids: [benchId(900)] });
    // The only record that is still meant for the variant "blue".
    bench.run('link.delete', { ids: [at.relatedInBlue] }, 'external');
    bench.run('object.delete', { ids: [target] }, 'external');
    return bench;
  }

  it.each<[string, object, string, string, string]>([
    [
      'scope',
      { type: 'view', props: graphView({ scope: at.loose }) },
      at.loose,
      'missing-object',
      'props.scope',
    ],
    [
      'variants',
      { type: 'function', variants: [at.blue] },
      at.blue,
      'missing-object',
      'variants.0',
    ],
    [
      'position',
      { type: 'view', props: graphView({ nodes: { [at.loose]: { x: 1, y: 1 } } }) },
      at.loose,
      'missing-object-of-entry',
      `props.nodes.${at.loose}`,
    ],
  ])('is refused if it points to nothing by now: %s', (_, created, target, code, path) => {
    const bench = benchWithout(created, target);
    const { state } = bench;
    expect(undo(state)).toMatchObject({
      ok: false,
      error: { code: 'constraint', issues: [{ code, path, objectId: benchId(900) }] },
    });
    expect(bench.state).toBe(state);
  });

  it('is refused if it points to nothing by now: variants of a link', () => {
    const bench = benchAfter(
      { name: 'link.delete', input: { ids: [at.relatedInBlue] } },
      { name: 'object.delete', input: { ids: [at.blue] } },
    );
    expectRefusedUndo(bench, 'constraint', [
      {
        code: 'missing-object',
        path: 'variants.0',
        message: { params: { link: at.relatedInBlue } },
      },
    ]);
  });

  it('is refused as well if only a field comes back', () => {
    const bench = benchAfter(
      { name: 'view.setNodes', input: { view: at.graphView, nodes: { [at.loose]: null } } },
      { name: 'object.delete', input: { ids: [at.loose] } },
    );
    expectRefusedUndo(bench, 'constraint', [
      { code: 'missing-object-of-entry', path: `props.nodes.${at.loose}`, objectId: at.graphView },
    ]);
  });

  it('is refused on a model that was loaded again without what it points to', () => {
    const bench = createBench();
    const created = { type: 'view', title: 'X', props: graphView({ scope: at.loose }) };
    const step = bench.run('object.create', created).changeSet;
    const saved = benchProject(referenceSchema);
    const without = saved.with({ deleteObjects: [at.loose] });
    expect(applyChanges(without, step?.changes ?? [], 'forward')).toMatchObject({
      ok: false,
      error: { code: 'constraint', issues: [{ code: 'missing-object', path: 'props.scope' }] },
    });
    expect(applyChanges(saved, step?.changes ?? [], 'forward').ok).toBe(true);
  });

  /** Points to nothing in every way there is, since before the project was opened. */
  function graphWithOldFaults(): Graph {
    const graph = benchProject(referenceSchema);
    const nodes = { [benchId(990)]: { x: 1, y: 1 }, [at.chip]: { x: 2, y: 2 } };
    return graph.with({
      putObjects: [
        {
          id: benchId(900),
          type: 'view',
          title: 'Faulty',
          variants: [benchId(991), at.green],
          // Not an element, so it does not fit either, although it exists.
          props: graphView({ scope: at.measure, nodes }) as Record<string, JsonValue>,
        },
      ],
      putLinks: [{ ...(graph.link(at.rangeDerives) as Link), variants: [benchId(992)] }],
    });
  }

  it.each([
    { name: 'object.delete', input: { ids: [benchId(900)] } },
    { name: 'link.delete', input: { ids: [at.rangeDerives] } },
    update(benchId(900), { title: 'New', variants: null, props: { scope: null, nodes: null } }),
    { name: 'link.update', input: { id: at.rangeDerives, patch: { variants: null } } },
  ])('may have the faults it had before: $name', ({ name, input }) => {
    const graph = graphWithOldFaults();
    const bench = createBench(graph);
    const done = bench.run(name, input).changeSet;
    const undone = bench.undo();
    expect(bench.files()).toEqual(createBench(graph).files());
    // Also when both steps are applied again, on a model that was changed outside.
    const foreign = { ...objectOf(graph, at.board), title: 'Foreign' };
    let reloaded = graph.with({ putObjects: [foreign] });
    for (const step of [done, undone]) {
      const applied = applyChanges(reloaded, step?.changes ?? [], 'forward');
      if (!applied.ok) throw new Error(JSON.stringify(applied.error));
      reloaded = applied.graph;
    }
    expect(reloaded.object(benchId(900))).toEqual(graph.object(benchId(900)));
    expect(reloaded.link(at.rangeDerives)).toEqual(graph.link(at.rangeDerives));
  });

  it('is refused for a new fault next to an old one', () => {
    const bench = createBench(graphWithOldFaults());
    bench.run('object.delete', { ids: [benchId(900)] });
    bench.run('object.update', { id: at.chip, patch: { variants: null } }, 'external');
    bench.run('object.delete', { ids: [at.green] }, 'external');
    const refused = undo(bench.state);
    if (refused.ok) throw new Error('Not refused.');
    expect(refused.error.issues).toMatchObject([
      { code: 'missing-object', path: 'variants.0', objectId: benchId(900) },
    ]);
  });
});

describe('steps that were not saved, on a model that was loaded again', () => {
  /** What the service keeps: all change sets since the last time it saved. */
  function unsaved(...calls: readonly CommandCall[]): readonly ChangeSet[] {
    const bench = createBench();
    const steps = calls.map(({ name, input }) => bench.run(name, input).changeSet);
    return steps.filter((step) => step !== undefined);
  }

  function applyAll(
    graph: Graph,
    steps: readonly ChangeSet[],
  ): { graph: Graph; skipped: number[] } {
    const skipped: number[] = [];
    let current = graph;
    for (const { rev, changes } of steps) {
      const applied = applyChanges(current, changes, 'forward');
      if (applied.ok) current = applied.graph;
      else skipped.push(rev);
    }
    return { graph: current, skipped };
  }

  it('are applied in their order, and one that does not fit is left out', () => {
    const steps = unsaved(
      update(at.sensor, { title: 'Mine' }),
      update(at.board, { title: 'Mine' }),
      { name: 'object.create', input: { type: 'element', title: 'Mine' } },
      { name: 'link.create', input: { type: 'contains', source: at.board, target: fixedId(1) } },
      update(at.loose, { description: 'Mine' }),
    );
    const saved = benchProject(referenceSchema);
    const changedOutside = saved.with({
      putObjects: [
        { ...objectOf(saved, at.sensor), description: 'Foreign' },
        { ...objectOf(saved, at.board), title: 'Foreign' },
      ],
      deleteObjects: [at.loose],
    });
    const { graph, skipped } = applyAll(changedOutside, steps);
    expect(skipped).toEqual([2, 5]);
    expect(graph.object(at.sensor)).toMatchObject({ title: 'Mine', description: 'Foreign' });
    expect(graph.object(at.board)?.title).toBe('Foreign');
    expect(graph.object(fixedId(1))).toMatchObject({ title: 'Mine', key: 'EL-007' });
    expect(graph.link(fixedId(2))).toMatchObject({ source: at.board, target: fixedId(1) });
    expect(graph.project.counters).toMatchObject({ EL: 7 });
  });

  it('include undo and redo', () => {
    const bench = createBench();
    const steps = [
      bench.run('object.delete', { ids: [at.chip] }).changeSet,
      bench.undo(),
      bench.redo(),
      bench.undo(),
    ].filter((step) => step !== undefined);
    const saved = benchProject(referenceSchema);
    const foreign = { ...objectOf(saved, at.board), title: 'Foreign' };
    const changedOutside = saved.with({ putObjects: [foreign] });
    const { graph, skipped } = applyAll(changedOutside, steps);
    expect(skipped).toEqual([]);
    expect(graph.object(at.chip)).toEqual(saved.object(at.chip));
    expect(graph.linksOf(at.chip)).toEqual(saved.linksOf(at.chip));
    expect(graph.object(at.board)?.title).toBe('Foreign');
  });

  it('never set a counter back', () => {
    const steps = unsaved({ name: 'object.create', input: { type: 'element', title: 'Mine' } });
    const saved = benchProject(referenceSchema);
    const { project } = saved;
    const ahead = saved.with({ project: { ...project, counters: { EL: 20, REQ: 1 } } });
    expect(applyAll(ahead, steps).graph.project.counters).toEqual({
      EL: 20,
      FN: 1,
      IF: 2,
      REQ: 2,
    });
  });

  it('refuse an object that exists already', () => {
    const [step] = unsaved({ name: 'object.create', input: { type: 'function', title: 'Mine' } });
    const saved = benchProject(referenceSchema);
    const theirs = { id: fixedId(1), type: 'function', key: 'FN-009', title: 'Foreign' };
    const other = saved.with({ putObjects: [theirs] });
    expect(applyChanges(other, step?.changes ?? [], 'forward')).toMatchObject({
      ok: false,
      error: { code: 'conflict', issues: [{ code: 'record-exists', objectId: fixedId(1) }] },
    });
    // The identifier can also have gone to a link.
    const link: Link = { id: fixedId(1), type: 'realizes', source: at.chip, target: at.measure };
    expect(
      applyChanges(saved.with({ putLinks: [link] }), step?.changes ?? [], 'forward'),
    ).toMatchObject({ ok: false, error: { code: 'constraint', issues: [{ code: 'id-taken' }] } });
  });

  it('do not lose an object because it had a fault or shares its short name by now', () => {
    const saved = benchProject(referenceSchema);
    const faulty = { ...objectOf(saved, at.loose), props: { quantity: 'two' }, variants: ['x'] };
    const bench = createBench(saved.with({ putObjects: [faulty] }));
    const deleted = bench.run('object.delete', { ids: [at.loose] }).changeSet;
    const restored = bench.undo();
    const twin = { ...faulty, id: benchId(900) };
    const reloaded = saved.with({ putObjects: [faulty, twin] });
    const steps = [deleted, restored].filter((step) => step !== undefined);
    const { graph, skipped } = applyAll(reloaded, steps);
    expect(skipped).toEqual([]);
    expect(graph.object(at.loose)).toEqual(bench.graph.object(at.loose));
  });
});

describe('applyChanges', () => {
  it('counts a field that both sides changed in the same way as changed', () => {
    const step = benchAfter(update(at.sensor, { title: 'Same' })).state.undoStack[0];
    const saved = benchProject(referenceSchema);
    const theirs = { ...objectOf(saved, at.sensor), title: 'Same' };
    const other = saved.with({ putObjects: [theirs] });
    expect(applyChanges(other, step?.changes ?? [], 'forward').ok).toBe(false);
  });

  it('does not mistake a field that holds something else entirely for an empty one', () => {
    const step = benchAfter(
      update(at.board, { props: { metrics: { mass: { unit: 'g', value: 1 } } } }),
    ).state.undoStack[0];
    const saved = benchProject(referenceSchema);
    const theirs = { ...objectOf(saved, at.board), props: { metrics: 'none', label: 'Assembly' } };
    const other = createGraph({
      schema: saved.schema,
      project: saved.project,
      objects: [...saved.objects().filter(({ id }) => id !== at.board), theirs],
      links: saved.links(),
    });
    expect(applyChanges(other, step?.changes ?? [], 'forward')).toMatchObject({
      ok: false,
      error: { issues: [{ code: 'field-changed', path: 'props.metrics' }] },
    });
  });
});
