// The third check: no command may break a rule anew, and none has to repair
// what was broken before (02-befehle.md, section 4).

import {
  createFixedClock,
  createFixedIds,
  loadBrokenProject,
  referenceSchema,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import {
  isId,
  readProject,
  writeProject,
  type Graph,
  type GraphReader,
  type JsonValue,
  type Link,
  type ModelObject,
} from '../model/index.ts';
import { defineCommand, type ProjectPatch, type Transaction } from './command.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Writes whatever it is told to: stands for a command of a module with a mistake in it. */
let write: (tx: Transaction) => void = () => undefined;
const careless = defineCommand({
  name: 'probe.careless',
  module: 'probe',
  input: z.strictObject({}),
  run(tx) {
    write(tx);
  },
  label: () => ({ key: 'probe' }),
});

function createBench(graph: Graph = benchProject(referenceSchema)): Bench {
  return new Bench(graph, { clock: createFixedClock(), ids: createFixedIds() }, [careless]);
}

function damaged(name: string): Graph {
  const read = readProject(loadBrokenProject(name), referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

function objectOf(graph: GraphReader, id: string): ModelObject {
  const object = graph.object(id);
  if (!object) throw new Error(`No object ${id}`);
  return object;
}

describe('an object with a faulty field', () => {
  /** A requirement with the priority "urgent", which does not exist. */
  const choice = { name: 'unknown-choice', id: '01MB0000000000000000000030', field: 'priority' };
  /** An element with the quantity "two". */
  const type = { name: 'wrong-data-type', id: '01MB0000000000000000000011', field: 'quantity' };
  const cases = [
    { ...choice, faulty: 'urgent', valid: 'must', otherFault: 'soon', next: 'rationale' },
    { ...type, faulty: 'two', valid: 3, otherFault: 'three', next: 'label' },
  ];

  it.each(cases)('lets its other fields be changed: $name', ({ name, id, field, faulty, next }) => {
    const bench = createBench(damaged(name));
    bench.run('object.update', { id, patch: { title: 'New', description: null } });
    expect(objectOf(bench.graph, id)).toMatchObject({ title: 'New', props: { [field]: faulty } });
    // Also a neighbour in the same object, and by a command that writes the whole object.
    bench.run('object.update', { id, patch: { props: { [next]: 'New' } } });
    write = (tx) => tx.putObject({ ...objectOf(bench.graph, id), title: 'Newer' });
    bench.run('probe.careless', {});
    expect(objectOf(bench.graph, id)).toMatchObject({
      title: 'Newer',
      props: { [field]: faulty, [next]: 'New' },
    });
  });

  it.each(cases)('lets the field be replaced or cleared: $name', ({ name, id, field, valid }) => {
    for (const value of [valid, null]) {
      const bench = createBench(damaged(name));
      bench.run('object.update', { id, patch: { props: { [field]: value } } });
      const { props } = objectOf(bench.graph, id);
      expect((props as Record<string, JsonValue>)[field]).toBe(value ?? undefined);
    }
  });

  it.each(cases)('refuses a new fault: $name', ({ name, id, field, otherFault }) => {
    const bench = createBench(damaged(name));
    // In the same field, in another one, and next to a change that would be fine.
    for (const [patch, path] of [
      [{ props: { [field]: otherFault } }, `props.${field}`],
      [{ title: 'a\nb' }, 'title'],
      [{ description: 'New', variants: [id] }, 'variants.0'],
    ] as const) {
      const error = bench.refusal('object.update', { id, patch });
      expect(error.code).toBe('constraint');
      expect(error.issues?.map((issue) => issue.path)).toEqual([path]);
    }
  });

  it('counts for links and for the project as well', () => {
    const graph = benchProject(referenceSchema);
    const faulty = graph.with({
      putLinks: [{ ...(graph.link(at.busAtSensor) as Link), props: { port: 5 } }],
      project: { ...graph.project, description: 7 },
    });
    const bench = createBench(faulty);
    bench.run('link.update', { id: at.busAtSensor, patch: { variants: [at.green] } });
    bench.run('project.update', { title: 'New' });
    expect(bench.graph.link(at.busAtSensor)?.props).toEqual({ port: 5 });
    expect(bench.graph.project.description).toBe(7);
    const patch = { props: { port: 6 } };
    expect(bench.refusal('link.update', { id: at.busAtSensor, patch }).issues).toMatchObject([
      { code: 'wrong-type', path: 'props.port', message: { params: { link: at.busAtSensor } } },
    ]);
    bench.run('link.update', { id: at.busAtSensor, patch: { props: { port: 'J1' } } });
    bench.run('project.update', { description: 'Repaired.' });
  });

  it('may stay among objects with the same short name, but no command adds one', () => {
    const graph = damaged('duplicate-key');
    const [first, second] = graph
      .objects()
      .filter(({ key }) => typeof key === 'string' && graph.objectsWithKey(key).length > 1);
    if (!first || !second) throw new Error('The project has no short name twice.');
    const bench = createBench(graph);
    bench.run('object.update', { id: first.id, patch: { title: 'New' } });
    write = (tx) => tx.putObject({ ...second, id: tx.newId() });
    expect(bench.refusal('probe.careless', {}).issues).toMatchObject([
      { code: 'duplicate-key', path: 'key', message: { params: { key: second.key } } },
    ]);
  });
});

describe('a careless command of a module', () => {
  const graph = benchProject(referenceSchema);
  const board = objectOf(graph, at.board);
  const deep = (levels: number): JsonValue => (levels === 0 ? 1 : [deep(levels - 1)]);
  const link = (type: string, source: string, target: string): Link => ({
    id: benchId(900),
    type,
    source,
    target,
  });

  it.each<[string, string, (tx: Transaction) => void]>([
    [
      'the root element deleted',
      'missing-root',
      (tx) => {
        for (const { id } of tx.graph.linksOf(at.device)) tx.deleteLink(id);
        tx.patchObject(at.graphView, { props: { nodes: { [at.device]: null } } });
        tx.deleteObject(at.device);
      },
    ],
    [
      'a link left behind',
      'missing-end',
      (tx) => {
        tx.patchObject(at.graphView, { props: { nodes: { [at.loose]: null } } });
        tx.putLink({ ...link('realizes', at.loose, at.measure) });
        tx.deleteObject(at.loose);
      },
    ],
    ['a link from before left behind', 'missing-end', (tx) => tx.deleteObject(at.note)],
    ['a position left behind', 'missing-object', (tx) => tx.deleteObject(at.loose)],
    [
      'a position left behind in a view that changed too',
      'missing-object-of-entry',
      (tx) => {
        tx.patchObject(at.graphView, { title: 'New' });
        tx.deleteObject(at.loose);
      },
    ],
    ['a reference left behind', 'missing-object', (tx) => tx.deleteObject(at.green)],
    [
      'an element that gets another type',
      'type-changed',
      (tx) => tx.putObject({ ...objectOf(tx.graph, at.loose), type: 'function', key: 'FN-002' }),
    ],
    [
      'a short name in use',
      'duplicate-key',
      (tx) => tx.putObject({ ...board, id: tx.newId(), variants: null }),
    ],
    [
      'a short name of another type',
      'wrong-form',
      (tx) => tx.putObject({ ...board, key: 'REQ-009' }),
    ],
    [
      'no short name',
      'required',
      (tx) => tx.putObject({ id: tx.newId(), type: 'element', title: 'X' }),
    ],
    [
      'an unknown type',
      'unknown-choice',
      (tx) => tx.putObject({ id: tx.newId(), type: 'gadget', title: 'X' }),
    ],
    ['an unknown relation', 'unknown-choice', (tx) => tx.putLink(link('likes', at.chip, at.loose))],
    [
      'an identifier of another form',
      'invalid-id',
      (tx) => tx.putObject({ id: 'x', type: 'function', key: 'FN-002', title: 'X' }),
    ],
    [
      'one identifier for an object and a link',
      'id-taken',
      (tx) => tx.putObject({ id: at.busAtChip, type: 'function', key: 'FN-002', title: 'X' }),
    ],
    [
      'one identifier for a link and an object',
      'id-taken',
      (tx) => tx.putLink({ ...link('realizes', at.chip, at.measure), id: at.board }),
    ],
    [
      'one identifier for the project and an object',
      'id-taken',
      (tx) => tx.putObject({ id: at.project, type: 'function', key: 'FN-002', title: 'X' }),
    ],
    [
      'a parent for the root',
      'root-with-parent',
      (tx) => tx.putLink(link('contains', at.loose, at.device)),
    ],
    [
      'a circle by moving a link',
      'cycle',
      (tx) => tx.patchLink(at.deviceHoldsBoard, { source: at.sensor }),
    ],
    [
      'values nested too deeply to be read again',
      'nested-too-deep',
      (tx) => tx.patchObject(at.board, { props: { legacy: deep(99) } }),
    ],
  ])('is stopped: %s', (_, code, step) => {
    write = step;
    const error = createBench().refusal('probe.careless', {});
    expect(error.code).toBe('constraint');
    expect(error.issues?.map((issue) => issue.code)).toContain(code);
  });

  it('may nest values as deeply as they can be read', () => {
    write = (tx) => tx.patchObject(at.board, { props: { legacy: deep(98) } });
    const bench = createBench();
    bench.run('probe.careless', {});
    const again = readProject(writeProject(bench.graph), referenceSchema);
    expect(again).toMatchObject({ ok: true, graph: { notes: { setAside: [] } } });
  });

  it('cannot take phases or the currency away from objects that use them', () => {
    const bench = createBench();
    const change = (patch: ProjectPatch): void => {
      write = (tx) => tx.patchProject(patch);
    };
    change({ phases: [{ id: 'release', title: 'Release' }] });
    expect(bench.refusal('probe.careless', {}).issues).toMatchObject([
      { code: 'unknown-phase', path: 'props.phase', objectId: at.sensor },
    ]);
    change({ phases: [{ id: 'concept', title: 'Idea' }] });
    bench.run('probe.careless', {});
    const cost = { metrics: { cost: { unit: 'EUR', value: 5 } } };
    bench.run('object.update', { id: at.chip, patch: { props: cost } });
    change({ currency: 'USD' });
    expect(bench.refusal('probe.careless', {}).issues).toMatchObject([
      { code: 'wrong-unit', path: 'props.metrics.cost.unit', objectId: at.chip },
    ]);
  });
});

describe('fields that the schema does not know', () => {
  it('are kept, and can be changed and removed', () => {
    const bench = createBench();
    const board = objectOf(bench.graph, at.board);
    bench.run('object.update', { id: at.board, patch: { title: 'New' } });
    expect(objectOf(bench.graph, at.board)).toEqual({ ...board, title: 'New' });
    bench.run('object.update', { id: at.board, patch: { props: { legacy: { a: 5 } } } });
    expect(objectOf(bench.graph, at.board).props).toMatchObject({ legacy: { a: 5, b: [2] } });
    bench.run('object.update', { id: at.board, patch: { props: { legacy: null } } });
    expect(objectOf(bench.graph, at.board).props).toEqual({ label: 'Assembly', quantity: 2 });
  });

  it.each([
    [
      'object.create',
      { type: 'element', title: 'X', props: { partnumber: '1' } },
      'props.partnumber',
    ],
    ['object.update', { id: at.board, patch: { props: { colour: 'red' } } }, 'props.colour'],
    ['link.update', { id: at.busAtChip, patch: { props: { pin: 'A' } } }, 'props.pin'],
  ])('are not added by a command: %s', (name, input, path) => {
    const error = createBench().refusal(name, input);
    expect(error).toMatchObject({ code: 'constraint', issues: [{ code: 'unknown-field', path }] });
  });

  it('are not added at the top level either', () => {
    write = (tx) => tx.putObject({ ...objectOf(tx.graph, at.chip), colour: 'red' });
    expect(createBench().refusal('probe.careless', {}).issues).toMatchObject([
      { code: 'unknown-field', path: 'colour', objectId: at.chip },
    ]);
  });
});

describe('an identifier that the project knows from before', () => {
  it('is not used again if a line that was set aside carries it', () => {
    const graph = damaged('id-in-two-files');
    const id = graph.notes.setAside
      .map(({ text }) => /"id":"(\w+)"/.exec(text)?.[1])
      .find((found) => isId(found));
    expect(graph.object(id ?? '')).toBeUndefined();
    const error = createBench(graph).refusal('object.create', { id, type: 'function', title: 'X' });
    expect(error.issues).toMatchObject([{ code: 'id-taken', path: 'id', objectId: id }]);
  });

  it('is not used again if a reference that leads nowhere names it', () => {
    const graph = benchProject(referenceSchema);
    const chip = { ...objectOf(graph, at.chip), variants: [benchId(999)] };
    const bench = createBench(graph.with({ putObjects: [chip] }));
    const input = { id: benchId(999), type: 'variant', title: 'X' };
    expect(bench.refusal('object.create', input).issues).toMatchObject([{ code: 'id-taken' }]);
  });
});
