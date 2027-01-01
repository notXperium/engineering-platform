// Laws that hold for any project and any sequence of commands, undo and redo
// (05-teststrategie.md, section 3). The generator also makes commands that do
// not fit; about half of them are refused.

import {
  arbitraryGraph,
  createFixedClock,
  createFixedIds,
  fixedId,
  referenceSchema,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  allowsType,
  compactJson,
  counterOf,
  keyOf,
  modelFindings,
  objectViolations,
  propsOf,
  readProject,
  schemaIndex,
  writeProject,
  type Graph,
  type Id,
  type JsonValue,
  type RelationEnd,
} from '../model/index.ts';
import { isJsonObject } from '../model/json.ts';
import type { ChangeSet } from './change-set.ts';
import { kernelCommands } from './commands/index.ts';
import { createEngine, type CommandCall, type Engine } from './engine.ts';
import { createModelState, redo, undo, type ModelState } from './model-state.ts';
import { at, benchModules, benchProject, filesWithoutCounters } from './test-bench.ts';

/** On the slowest computer of the test runs. Here, each takes a few seconds. */
const timeout = 120_000;

// ---------------------------------------------------------------- generator

/**
 * What a step wants to do. Numbers stand for objects and links; which ones
 * they are depends on what the project contains by then.
 */
type Step =
  | { readonly kind: 'undo' }
  | { readonly kind: 'redo' }
  | { readonly kind: 'create'; readonly type: string; readonly fields: Fields }
  | { readonly kind: 'update'; readonly object: number; readonly fields: Fields }
  | { readonly kind: 'delete'; readonly objects: readonly number[] }
  | {
      readonly kind: 'link';
      readonly relation: number;
      readonly source: number;
      readonly target: number;
      readonly fits: boolean;
      readonly variant: number | null;
    }
  | { readonly kind: 'updateLink'; readonly link: number; readonly patch: JsonValue }
  | { readonly kind: 'deleteLinks'; readonly links: readonly number[] }
  | {
      readonly kind: 'nodes';
      readonly view: number;
      readonly nodes: readonly (readonly [number, JsonValue])[];
    }
  | { readonly kind: 'project'; readonly name: string; readonly input: JsonValue }
  | { readonly kind: 'batch'; readonly steps: readonly Step[]; readonly type: string };

interface Fields {
  readonly title?: string | null;
  readonly status?: string | null;
  readonly description?: string | null;
  readonly variant?: number | null;
  readonly props?: { readonly [name: string]: JsonValue };
}

/** Mostly one of the values that fit, now and then another one. */
function mostly(
  fitting: readonly JsonValue[],
  others: readonly JsonValue[],
): fc.Arbitrary<JsonValue> {
  return fc.oneof(
    { weight: 12, arbitrary: fc.constantFrom(...fitting) },
    { weight: 1, arbitrary: fc.constantFrom(...others) },
  );
}

const index = fc.nat(60);

const fields: fc.Arbitrary<Fields> = fc.record(
  {
    title: mostly(['A', 'B', 'Ä 1'], ['', 'two\nlines', null]) as fc.Arbitrary<string | null>,
    status: fc.constantFrom('draft', 'approved', 'approved', null),
    description: fc.constantFrom('', 'One.\nTwo.', null),
    variant: fc.option(index),
    props: fc.record(
      {
        label: mostly(['System', '', null], [5]),
        quantity: mostly([1, 2, 3, null], [0, 'two']),
        phase: mostly(['concept', 'alpha', null], ['never']),
        disciplines: mostly([['software'], ['software', 'mechanical'], null], [['magic']]),
        metrics: mostly(
          [{ mass: { unit: 'g', value: 1 } }, { mass: null, power: { unit: 'W', value: 2 } }],
          [{ mass: { unit: 'W', value: 1 } }, { speed: { unit: 'g', value: 1 } }],
        ),
        date: mostly(['2026-12-21T20:15:00Z'], [null, 'today']),
        '10': fc.constantFrom<JsonValue>(null, { '9': 1, '10': [2] }),
      },
      { requiredKeys: [] },
    ),
  },
  { requiredKeys: [] },
);

const typeIds = referenceSchema.types.map(({ id }) => id);
const position = mostly(
  [{ x: 1, y: 2 }, { x: 5, y: -6, w: 100, h: 50, collapsed: true }, null],
  [{ x: 1 }, { x: 0.5, y: 0 }],
);

const simpleStep: fc.Arbitrary<Step> = fc.oneof(
  {
    weight: 4,
    arbitrary: fc.record({
      kind: fc.constant('create' as const),
      type: fc.constantFrom(...typeIds, 'element', 'element', 'interface'),
      fields,
    }),
  },
  {
    weight: 4,
    arbitrary: fc.record({ kind: fc.constant('update' as const), object: index, fields }),
  },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant('delete' as const),
      objects: fc.array(index, { maxLength: 2 }),
    }),
  },
  {
    weight: 6,
    arbitrary: fc.record({
      kind: fc.constant('link' as const),
      relation: fc.nat(referenceSchema.relations.length - 1),
      source: index,
      target: index,
      fits: fc.constantFrom(true, true, true, true, false),
      variant: fc.option(index),
    }),
  },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant('updateLink' as const),
      link: index,
      patch: fc.record({ props: fc.record({ port: mostly(['J1', null], [7]) }) }),
    }),
  },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant('deleteLinks' as const),
      links: fc.array(index, { maxLength: 3 }),
    }),
  },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant('nodes' as const),
      view: index,
      nodes: fc.array(fc.tuple(index, position), { maxLength: 4 }),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.oneof(
      fc.record({
        kind: fc.constant('project' as const),
        name: fc.constant('project.update'),
        input: fc.record({ title: mostly(['P', 'Q'], ['']) }),
      }),
      fc.record({
        kind: fc.constant('project' as const),
        name: fc.constant('project.setModules'),
        input: fc.record({ hidden: mostly([[], ['planning']], ['planning']) }),
      }),
    ),
  },
);

const step: fc.Arbitrary<Step> = fc.oneof(
  { weight: 24, arbitrary: simpleStep },
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('batch' as const),
      steps: fc.array(simpleStep, { maxLength: 3 }),
      type: fc.constantFrom('element', 'function', 'requirement'),
    }),
  },
  { weight: 5, arbitrary: fc.record({ kind: fc.constant('undo' as const) }) },
  { weight: 3, arbitrary: fc.record({ kind: fc.constant('redo' as const) }) },
);

const steps = fc.array(step, { minLength: 1, maxLength: 20, size: 'max' });
const commandSteps = fc.array(step, { minLength: 1, maxLength: 8, size: 'max' });

function pick<T extends { readonly id: Id }>(records: readonly T[], number: number): Id {
  // Now and then there is no such thing.
  return number === 60 ? fixedId(9999) : (records[number % records.length]?.id ?? fixedId(9999));
}

/** The properties that objects of this type have, and now and then one that is unknown. */
function propsFor(graph: Graph, type: string, props: Fields['props']): { props?: JsonValue } {
  if (!props) return {};
  const known = schemaIndex(graph.schema).types.get(type)?.props ?? {};
  const fitting = Object.entries(props).filter(
    ([name]) => Object.hasOwn(known, name) || name === '10',
  );
  return { props: Object.fromEntries(fitting) };
}

function callOf(graph: Graph, wanted: Exclude<Step, { kind: 'undo' | 'redo' }>): CommandCall {
  const object = (number: number): Id => pick(graph.objects(), number);
  const variantsOf = (number: number | null | undefined): object => {
    if (number === undefined) return {};
    const variants = graph.objects('variant');
    return { variants: number === null || variants.length === 0 ? null : [pick(variants, number)] };
  };
  switch (wanted.kind) {
    case 'create': {
      const { variant, props, ...others } = wanted.fields;
      const type = schemaIndex(graph.schema).types.get(wanted.type);
      const given = Object.entries({ title: 'New', ...others, ...variantsOf(variant) });
      const kind = wanted.type === 'view' ? { kind: 'graph' } : {};
      const fit = given.filter(
        ([name, value]) => value !== null && (name !== 'status' || type?.statuses !== undefined),
      );
      const input = {
        type: wanted.type,
        ...propsFor(graph, wanted.type, { ...props, ...kind }),
        ...Object.fromEntries(fit),
      };
      return { name: 'object.create', input };
    }
    case 'update': {
      const { variant, props, status, ...others } = wanted.fields;
      const id = object(wanted.object);
      const type = graph.object(id)?.type ?? '';
      const patch = {
        ...others,
        ...(type === 'requirement' && status !== undefined && { status }),
        ...variantsOf(variant),
        ...propsFor(graph, type, props),
      };
      return { name: 'object.update', input: { id, patch } };
    }
    case 'delete':
      return { name: 'object.delete', input: { ids: wanted.objects.map(object) } };
    case 'link': {
      const relation = graph.schema.relations[wanted.relation];
      const end = (allowed: RelationEnd | undefined, number: number): Id => {
        const fitting = graph
          .objects()
          .filter(({ type }) => allowed && allowsType(graph.schema, allowed, type));
        return wanted.fits && fitting.length > 0 ? pick(fitting, number) : object(number);
      };
      const { variants } = variantsOf(wanted.variant) as { variants?: JsonValue };
      const input = {
        type: relation?.id,
        source: end(relation?.from, wanted.source),
        target: end(relation?.to, wanted.target),
        ...(Array.isArray(variants) && { variants }),
      };
      return { name: 'link.create', input };
    }
    case 'updateLink': {
      const input = { id: pick(graph.links(), wanted.link), patch: wanted.patch };
      return { name: 'link.update', input };
    }
    case 'deleteLinks': {
      const ids = wanted.links.map((number) => pick(graph.links(), number));
      return { name: 'link.delete', input: { ids } };
    }
    case 'nodes': {
      const views = graph.objects('view').filter((view) => propsOf(view)['kind'] === 'graph');
      const nodes = wanted.nodes.map(([number, place]) => [object(number), place] as const);
      const input = { view: pick(views, wanted.view), nodes: Object.fromEntries(nodes) };
      return { name: 'view.setNodes', input };
    }
    case 'project':
      return { name: wanted.name, input: wanted.input };
    case 'batch': {
      const create = {
        name: 'object.create',
        input: { id: '$new:a', type: wanted.type, title: 'In a batch' },
      };
      const link = {
        name: 'link.create',
        input: { type: 'depends-on', source: '$new:a', target: graph.project.root },
      };
      const others = wanted.steps
        .filter((inner) => inner.kind !== 'undo' && inner.kind !== 'redo')
        .map((inner) => callOf(graph, inner));
      return { name: 'batch', input: { commands: [create, ...others, link] } };
    }
  }
}

// ------------------------------------------------------------------ running

function createSession(graph: Graph): { engine: Engine; state: ModelState } {
  const clock = createFixedClock('2026-12-22T10:00:00Z');
  // Far away from the identifiers in the generated projects.
  const ids = createFixedIds(5000);
  const engine = createEngine({ commands: kernelCommands, modules: benchModules, clock, ids });
  return { engine, state: createModelState(graph) };
}

type Outcome =
  | { readonly ok: true; readonly state: ModelState; readonly changeSet: ChangeSet | undefined }
  | { readonly ok: false; readonly error: { readonly code: string }; readonly cause?: unknown };

function run(engine: Engine, state: ModelState, wanted: Step): Outcome {
  if (wanted.kind === 'undo') return undo(state);
  if (wanted.kind === 'redo') return redo(state);
  return engine.execute(state, callOf(state.graph, wanted));
}

const bytes = (graph: Graph): string => JSON.stringify(writeProject(graph));

/** Judged by reading what was written, not by the check that let the command pass. */
function expectValid(graph: Graph): void {
  const read = readProject(writeProject(graph), graph.schema);
  if (!read.ok) throw new Error(read.problem.code);
  expect(read.graph.notes.setAside).toEqual([]);
  expect(modelFindings(read.graph).filter(({ severity }) => severity !== 'info')).toEqual([]);
  // A position of an object that is gone is no finding, but a command must not leave one.
  expect(read.graph.objects('view').flatMap((view) => objectViolations(graph, view))).toEqual([]);
  expect(read.graph.linksOf(graph.project.root, { type: 'contains', direction: 'in' })).toEqual([]);
  expect(bytes(read.graph)).toBe(bytes(graph));
}

describe('for any project and any sequence of commands, undo and redo', () => {
  it('the project stays valid, and what is refused changes nothing', { timeout }, async () => {
    const count = { accepted: 0, refused: 0 };
    const codes = new Map<string, number>();
    await fc.assert(
      fc.property(arbitraryGraph(), steps, (graph, wanted) => {
        const session = createSession(graph);
        let { state } = session;
        expectValid(state.graph);
        for (const next of wanted) {
          const before = bytes(state.graph);
          const done = run(session.engine, state, next);
          expect(bytes(state.graph)).toBe(before);
          if (next.kind !== 'undo' && next.kind !== 'redo')
            count[done.ok ? 'accepted' : 'refused']++;
          if (done.ok) {
            state = done.state;
            expectValid(state.graph);
          } else {
            const { code } = done.error;
            codes.set(code, (codes.get(code) ?? 0) + 1);
            expect(done.cause).toBeUndefined();
          }
        }
      }),
      { numRuns: 400 },
    );
    // Without both, half of this test would prove nothing.
    const share = count.refused / (count.accepted + count.refused);
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.6);
    expect([...codes.keys()].sort()).toEqual([
      'constraint',
      'invalid-input',
      'not-found',
      'read-only',
    ]);
  });

  it('the same if somebody else changes it in between', { timeout }, async () => {
    const count = { undone: 0, refused: 0 };
    /** Objects that the records of the next step to be undone point to, but not these themselves. */
    const pointedTo = ({ graph, undoStack }: ModelState): readonly Id[] => {
      const changes = undoStack.at(-1)?.changes ?? [];
      const ids = new Set(JSON.stringify(changes).match(/01[0-9A-Z]{24}/g) ?? []);
      for (const change of changes) if (change.kind !== 'project') ids.delete(change.id);
      ids.delete(graph.project.root);
      return [...ids].filter((id) => graph.object(id));
    };
    const turn = fc.record({ next: step, isForeign: fc.boolean(), strike: fc.option(index) });
    await fc.assert(
      fc.property(
        arbitraryGraph(),
        fc.array(turn, { maxLength: 16, size: 'max' }),
        (graph, turns) => {
          const session = createSession(graph);
          let { state } = session;
          const accept = (done: Outcome): void => {
            if (!done.ok) return;
            state = done.state;
            expectValid(state.graph);
          };
          for (const { next, isForeign, strike } of turns) {
            const isCommand = next.kind !== 'undo' && next.kind !== 'redo';
            accept(
              isForeign && isCommand
                ? session.engine.execute(state, callOf(state.graph, next), 'external')
                : run(session.engine, state, next),
            );
            const targets = pointedTo(state);
            if (strike === null || targets.length === 0) continue;
            // Somebody else deletes one of them, and the user takes the step back.
            const input = { ids: [targets[strike % targets.length]] };
            accept(session.engine.execute(state, { name: 'object.delete', input }, 'external'));
            const undone = undo(state);
            count[undone.ok ? 'undone' : 'refused']++;
            accept(undone);
          }
        },
      ),
      { numRuns: 300 },
    );
    expect(Math.min(count.undone, count.refused)).toBeGreaterThan(50);
  });

  it('undo gives the bytes from before, redo those from after', { timeout }, async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), steps, (graph, wanted) => {
        const session = createSession(graph);
        let { state } = session;
        for (const next of wanted) {
          const done = run(session.engine, state, next);
          if (!done.ok || !done.changeSet) continue;
          if (next.kind !== 'undo' && next.kind !== 'redo' && done.state.undoStack.length > 0) {
            const undone = undo(done.state);
            if (!undone.ok) throw new Error(JSON.stringify(undone.error));
            const isStep = done.state.undoStack.at(-1) === done.changeSet;
            if (isStep) {
              expect(filesWithoutCounters(undone.state.graph)).toEqual(
                filesWithoutCounters(state.graph),
              );
            }
            const redone = redo(undone.state);
            if (!redone.ok) throw new Error(JSON.stringify(redone.error));
            expect(bytes(redone.state.graph)).toBe(bytes(done.state.graph));
          }
          state = done.state;
        }
        // And all the way back.
        while (state.undoStack.length > 0) {
          const undone = undo(state);
          if (!undone.ok) throw new Error(JSON.stringify(undone.error));
          state = undone.state;
        }
        expect(filesWithoutCounters(state.graph)).toEqual(filesWithoutCounters(graph));
      }),
      { numRuns: 300 },
    );
  });

  it('counters never go back, and no short name is given twice', { timeout }, async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), steps, (graph, wanted) => {
        const session = createSession(graph);
        let { state } = session;
        const owners = new Map<string, Id>();
        for (const next of wanted) {
          const { project } = state.graph;
          const done = run(session.engine, state, next);
          if (!done.ok) continue;
          state = done.state;
          for (const prefix of ['EL', 'FN', 'IF', 'REQ']) {
            const counter = counterOf(state.graph.project, prefix);
            expect(counter).toBeGreaterThanOrEqual(counterOf(project, prefix));
          }
          for (const object of state.graph.objects()) {
            const key = keyOf(object);
            if (key === undefined) continue;
            expect(owners.get(key) ?? object.id).toBe(object.id);
            owners.set(key, object.id);
          }
        }
      }),
      { numRuns: 200 },
    );
  });

  it('the change sets alone keep a copy up to date', { timeout }, async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), steps, (graph, wanted) => {
        const session = createSession(graph);
        let { state } = session;
        let copy = graph;
        for (const next of wanted) {
          const done = run(session.engine, state, next);
          if (!done.ok) continue;
          expect(done.state.rev).toBe(state.rev + (done.changeSet ? 1 : 0));
          state = done.state;
          for (const change of done.changeSet?.changes ?? []) {
            if (change.kind === 'project') copy = copy.with({ project: change.after });
            if (change.kind === 'object') {
              copy = copy.with(
                change.after ? { putObjects: [change.after] } : { deleteObjects: [change.id] },
              );
            }
            if (change.kind === 'link') {
              copy = copy.with(
                change.after ? { putLinks: [change.after] } : { deleteLinks: [change.id] },
              );
            }
          }
          expect(bytes(copy)).toBe(bytes(state.graph));
        }
      }),
      { numRuns: 200 },
    );
  });

  it('two runs with the same clock and identifiers give the same bytes', { timeout }, async () => {
    const play = (graph: Graph, wanted: readonly Step[]): readonly string[] => {
      const session = createSession(graph);
      let { state } = session;
      return wanted.map((next) => {
        const done = run(session.engine, state, next);
        if (!done.ok) return JSON.stringify(done.error);
        state = done.state;
        return bytes(state.graph) + JSON.stringify(done.changeSet);
      });
    };
    await fc.assert(
      fc.property(arbitraryGraph(), steps, (graph, wanted) => {
        expect(play(graph, wanted)).toEqual(play(graph, wanted));
      }),
      { numRuns: 150 },
    );
  });

  it('preview says what execute does', { timeout }, async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), commandSteps, (graph, wanted) => {
        // Two engines that hand out the same identifiers.
        const [first, second] = [createSession(graph), createSession(graph)];
        let { state } = first;
        for (const next of wanted) {
          if (next.kind === 'undo' || next.kind === 'redo') continue;
          const call = callOf(state.graph, next);
          const previewed = first.engine.preview(state, [call]);
          const executed = second.engine.execute(state, call);
          if (!executed.ok) expect(previewed).toEqual(executed);
          else {
            const { state: after, ...others } = executed;
            expect(previewed).toEqual(others);
            state = after;
          }
        }
      }),
      { numRuns: 150 },
    );
  });

  /** Fields of an object that count on their own, and what a patch may put there. */
  const places: readonly (readonly [readonly string[], readonly JsonValue[]])[] = [
    [['title'], ['A', 'B']],
    [['description'], ['A', null]],
    [['variants'], [[at.green], [at.blue, at.green], null]],
    [
      ['props', 'label'],
      ['A', null],
    ],
    [
      ['props', 'phase'],
      ['release', null],
    ],
    [
      ['props', 'disciplines'],
      [['software'], ['electronics', 'software'], null],
    ],
    [
      ['props', 'metrics', 'mass'],
      [{ unit: 'g', value: 6 }, { unit: 'kg', value: 5 }, null],
    ],
    [
      ['props', 'metrics', 'power'],
      [
        { unit: 'W', value: 1 },
        { unit: 'mW', value: 1 },
      ],
    ],
    // Unknown to the schema, so it is one field, whatever it holds.
    [
      ['props', 'legacy'],
      [{ a: 1 }, { b: 2 }],
    ],
  ];
  const valueAt = (graph: Graph, path: readonly string[]): string => {
    let value: JsonValue | undefined = graph.object(at.sensor);
    for (const name of path) value = isJsonObject(value) ? value[name] : undefined;
    return compactJson(value ?? null);
  };
  /** One time in three, so that the two patches often keep out of each other's way. */
  const sometimes = (value: fc.Arbitrary<JsonValue>): fc.Arbitrary<JsonValue | undefined> =>
    fc.oneof({ weight: 2, arbitrary: fc.constant(undefined) }, { weight: 1, arbitrary: value });
  const patches: fc.Arbitrary<JsonValue> = fc
    .tuple(...places.map(([, values]) => sometimes(fc.constantFrom(...values))))
    .map((values) =>
      values.reduce<JsonValue>((patch, value, number) => {
        if (value === undefined) return patch;
        const path = places[number]?.[0] ?? [];
        const nested = path.reduceRight<JsonValue>((inner, name) => ({ [name]: inner }), value);
        // Merging would drop null, which means something here.
        return deepMerge(patch, nested);
      }, {}),
    );

  it('undo takes back its own fields only, or refuses', { timeout }, async () => {
    const count = { undone: 0, refused: 0 };
    await fc.assert(
      fc.property(patches, patches, (mine, foreign) => {
        const bench = benchProject(referenceSchema);
        const sensor = bench.object(at.sensor);
        if (!sensor) throw new Error('No sensor.');
        const props = { ...propsOf(sensor), legacy: { a: 0, b: 0 } };
        const graph = bench.with({ putObjects: [{ ...sensor, props }] });
        const session = createSession(graph);
        const update = (state: ModelState, patch: JsonValue, origin: 'user' | 'external') => {
          const input = { id: at.sensor, patch };
          const done = session.engine.execute(state, { name: 'object.update', input }, origin);
          if (!done.ok) throw new Error(JSON.stringify(done.error));
          return done.state;
        };
        const mineDone = update(session.state, mine, 'user');
        const foreignDone = update(mineDone, foreign, 'external');
        fc.pre(mineDone !== session.state);

        const changed = ([path]: (typeof places)[number], from: Graph, to: Graph): boolean =>
          valueAt(from, path) !== valueAt(to, path);
        const own = places.filter((place) => changed(place, graph, mineDone.graph));
        const isDisturbed = own.some((place) => changed(place, mineDone.graph, foreignDone.graph));
        const undone = undo(foreignDone);
        expect(undone.ok).toBe(!isDisturbed);
        count[undone.ok ? 'undone' : 'refused']++;
        if (!undone.ok) return;
        for (const [path] of places) {
          const source = own.some(([other]) => other === path) ? graph : foreignDone.graph;
          expect(valueAt(undone.state.graph, path), path.join('.')).toBe(valueAt(source, path));
        }
      }),
      { numRuns: 1000 },
    );
    expect(Math.min(count.undone, count.refused)).toBeGreaterThan(100);
  });
});

function deepMerge(a: JsonValue, b: JsonValue): JsonValue {
  if (!isJsonObject(a) || !isJsonObject(b)) return b;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return Object.fromEntries(
    [...keys].map((key) => {
      const [left, right] = [a[key], b[key]];
      return [
        key,
        left === undefined || right === undefined ? (left ?? right) : deepMerge(left, right),
      ];
    }),
  );
}
