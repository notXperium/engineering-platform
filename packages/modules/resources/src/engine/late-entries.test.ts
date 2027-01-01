// The law "late entries do not disturb undo" (05-teststrategie.md, section 3;
// 02-befehle.md, section 6), with the commands for files.

import {
  createEngine,
  createModelState,
  kernelCommands,
  redo,
  undo,
  type CommandCall,
  type ModelState,
} from '@platform/core/engine';
import {
  compactJson,
  counterOf,
  propsOf,
  readProject,
  writeProject,
  type Graph,
  type Id,
  type JsonObject,
  type JsonValue,
} from '@platform/core/model';
import {
  CommandBench,
  createFixedClock,
  createFixedIds,
  fixedId,
  loadEdgeCases,
  loadSampleProject,
  openProject,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { faultyFields, nameOfPath } from '../model/index.ts';
import { resourcesEngine } from './index.ts';

const hashOf = (digit: number): string => `sha256:${String(digit).repeat(64)}`;

describe('undo of "Add file", after the file has changed', () => {
  const file = { path: 'files/a.step', size: 1, hash: hashOf(1) };
  const id = fixedId(800);
  const begin = () => {
    const graph = openProject(loadSampleProject());
    const bench = new CommandBench({
      graph,
      commands: [...kernelCommands, ...(resourcesEngine.commands ?? [])],
    });
    const element = bench.find('EL-002').id;
    return { bench, element, before: withoutCounters(graph) };
  };

  it.each<[string, JsonObject, JsonObject]>([
    ['artifact.updateFromDisk', { size: 2, hash: hashOf(2) }, { size: 2, hash: hashOf(2) }],
    ['artifact.relink', { path: 'files/b/c.step' }, { path: 'files/b/c.step' }],
    [
      'artifact.relink',
      { path: 'files/b/c.step', size: 2, hash: hashOf(2) },
      { path: 'files/b/c.step', size: 2, hash: hashOf(2) },
    ],
  ])('by %s with %j: takes it out, and redo brings it as it is now', (name, input, now) => {
    const { bench, before } = begin();
    bench.run('artifact.register', { ...file, id });
    bench.enter(name, { id, ...input });
    bench.undo();
    expect(withoutCounters(bench.graph)).toEqual(before);
    bench.redo();
    const props = { kind: 'file', ...file, ...now };
    expect(bench.graph.object(id)).toMatchObject({ title: nameOfPath(props.path), props });
  });

  it.each([['the file alone'], ['a whole folder, as one entry']])(
    'takes the link of the same batch out as well: %s',
    (what) => {
      const { bench, element, before } = begin();
      const link = {
        type: 'has-file',
        source: element,
        target: '$new:a',
        props: { role: 'original' },
      };
      const { result } = bench.run('batch', {
        commands: [
          { name: 'artifact.register', input: { ...file, id: '$new:a' } },
          { name: 'artifact.register', input: { ...file, path: 'files/b.step', id: '$new:b' } },
          { name: 'link.create', input: link },
        ],
      });
      const { a = '', b = '' } = (result as { readonly ids: Readonly<Record<string, Id>> }).ids;
      const content = {
        name: 'artifact.updateFromDisk',
        input: { id: a, size: 3, hash: hashOf(3) },
      };
      const move = (one: Id, name: string) => ({
        name: 'artifact.relink',
        input: { id: one, path: `files/moved/${name}` },
      });
      if (what === 'the file alone') bench.enter(content.name, content.input);
      else bench.enter('batch', { commands: [move(a, 'a.step'), move(b, 'b.step'), content] });
      bench.undo();
      expect(withoutCounters(bench.graph)).toEqual(before);
      bench.redo();
      expect(propsOf(bench.graph.object(a) ?? { id: '', type: '' })).toMatchObject({ size: 3 });
      expect(bench.graph.linksOf(a)).toHaveLength(1);
    },
  );
});

// ------------------------------------------------------------ any order of steps

/** What a step wants. Numbers stand for objects; which ones depends on what is there by then. */
type Step =
  | { readonly kind: 'undo' | 'redo' }
  | { readonly kind: 'register'; readonly file: File; readonly source: number | null }
  | { readonly kind: 'reference'; readonly name: string }
  | { readonly kind: 'rename'; readonly artifact: number; readonly name: string }
  | { readonly kind: 'describe'; readonly artifact: number; readonly text: string | null }
  | {
      readonly kind: 'link';
      readonly artifact: number;
      readonly source: number;
      readonly role: string;
    }
  | { readonly kind: 'delete'; readonly artifacts: readonly number[] }
  | { readonly kind: 'element'; readonly source: number; readonly text: string }
  | {
      readonly kind: 'relink';
      readonly artifact: number;
      readonly path: string;
      readonly content: Content | null;
    }
  | { readonly kind: 'update'; readonly artifact: number; readonly content: Content }
  | { readonly kind: 'folder'; readonly folder: string };

interface Content {
  readonly size: number;
  readonly hash: string;
}
type File = Content & { readonly path: string };

const number = fc.nat(30);
/** So few that the same values come up again and again. */
const path = fc.constantFrom('files/a.step', 'files/b.step', 'files/x/a.step', 'files/x/ä.pdf');
const content: fc.Arbitrary<Content> = fc
  .constantFrom(1, 2, 3)
  .map((digit) => ({ size: digit, hash: hashOf(digit) }));
const text = fc.constantFrom('A', 'B');

const commandStep: fc.Arbitrary<Step> = fc.oneof(
  {
    weight: 5,
    arbitrary: fc.record({
      kind: fc.constant('register' as const),
      file: fc.tuple(path, content).map(([where, what]) => ({ path: where, ...what })),
      source: fc.option(number),
    }),
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant('reference' as const), name: text }) },
  {
    weight: 1,
    arbitrary: fc.record({ kind: fc.constant('rename' as const), artifact: number, name: text }),
  },
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('describe' as const),
      artifact: number,
      text: fc.option(text),
    }),
  },
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('link' as const),
      artifact: number,
      source: number,
      role: fc.constantFrom('original', 'export'),
    }),
  },
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('delete' as const),
      artifacts: fc.array(number, { minLength: 1, maxLength: 2 }),
    }),
  },
  {
    weight: 1,
    arbitrary: fc.record({ kind: fc.constant('element' as const), source: number, text }),
  },
);
const lateStep: fc.Arbitrary<Step> = fc.oneof(
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant('relink' as const),
      artifact: number,
      path,
      content: fc.option(content),
    }),
  },
  {
    weight: 3,
    arbitrary: fc.record({ kind: fc.constant('update' as const), artifact: number, content }),
  },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant('folder' as const),
      folder: fc.constantFrom('files/x', 'files/y'),
    }),
  },
);
const back = fc.constant({ kind: 'undo' } as const);
const again = fc.constant({ kind: 'redo' } as const);
/** Besides single steps, a few in a row that lead to where entries and steps meet. */
const steps = fc
  .array(
    fc.oneof(
      { weight: 6, arbitrary: fc.tuple(commandStep) },
      { weight: 3, arbitrary: fc.tuple(lateStep) },
      { weight: 3, arbitrary: fc.tuple(back) },
      { weight: 1, arbitrary: fc.tuple(again) },
      { weight: 2, arbitrary: fc.tuple(commandStep, lateStep, back, again) },
      { weight: 2, arbitrary: fc.tuple(commandStep, back, lateStep, again) },
      { weight: 1, arbitrary: fc.tuple(back, back, lateStep, again, lateStep, again) },
    ),
    { minLength: 1, maxLength: 20, size: 'max' },
  )
  .map((parts): readonly Step[] => parts.flat());

const isLate = ({ kind }: Step): boolean =>
  kind === 'relink' || kind === 'update' || kind === 'folder';
const textOf = (value: JsonValue | undefined): string => (typeof value === 'string' ? value : '');
const pathOf = (graph: Graph, id: Id): string => {
  const file = graph.object(id);
  return textOf(file && propsOf(file)['path']);
};
const isFile = (graph: Graph, id: Id): boolean => {
  const artifact = graph.object(id);
  return artifact !== undefined && propsOf(artifact)['kind'] === 'file';
};

/** `ever`: all files that were ever there, also those that are gone right now. */
function callOf(graph: Graph, ever: readonly Id[], step: Step): CommandCall {
  const pick = (ids: readonly Id[], place: number): Id => ids[place % ids.length] ?? fixedId(9999);
  const element = (place: number) =>
    pick(
      graph.objects('element').map(({ id }) => id),
      place,
    );
  const there = graph.objects('artifact').map(({ id }) => id);
  switch (step.kind) {
    case 'register': {
      const { file, source } = step;
      if (source === null) return { name: 'artifact.register', input: file };
      const link = { type: 'has-file', source: element(source), target: '$new:a' };
      return {
        name: 'batch',
        input: {
          commands: [
            { name: 'artifact.register', input: { ...file, id: '$new:a' } },
            { name: 'link.create', input: { ...link, props: { role: 'original' } } },
          ],
        },
      };
    }
    case 'reference':
      return {
        name: 'artifact.addReference',
        input: { title: step.name, url: 'https://example.com' },
      };
    case 'rename':
      return {
        name: 'artifact.updateReference',
        input: { id: pick(there, step.artifact), title: step.name },
      };
    case 'describe': {
      const patch = { description: step.text };
      return { name: 'object.update', input: { id: pick(there, step.artifact), patch } };
    }
    case 'link': {
      const ends = { source: element(step.source), target: pick(there, step.artifact) };
      return {
        name: 'link.create',
        input: { type: 'has-file', ...ends, props: { role: step.role } },
      };
    }
    case 'delete':
      return {
        name: 'object.delete',
        input: { ids: step.artifacts.map((place) => pick(there, place)) },
      };
    case 'element':
      return {
        name: 'object.update',
        input: { id: element(step.source), patch: { title: step.text } },
      };
    case 'relink': {
      const input = { id: pick(ever, step.artifact), path: step.path, ...step.content };
      return { name: 'artifact.relink', input };
    }
    case 'update':
      return {
        name: 'artifact.updateFromDisk',
        input: { id: pick(ever, step.artifact), ...step.content },
      };
    case 'folder': {
      const commands = there
        .filter((id) => isFile(graph, id))
        .map((id) => {
          const name = nameOfPath(pathOf(graph, id));
          return { name: 'artifact.relink', input: { id, path: `${step.folder}/${name}` } };
        });
      return { name: 'batch', input: { commands } };
    }
    case 'undo':
    case 'redo':
      throw new Error('That is no command.');
  }
}

const withoutCounters = (graph: Graph) =>
  writeProject(graph.with({ project: { ...graph.project, counters: {} } }));

/** An application with the commands for files. Each has its own identifiers, always the same ones. */
function createSession(graph: Graph): {
  readonly run: (state: ModelState, step: Step, call?: CommandCall) => Outcome;
  state: ModelState;
} {
  const engine = createEngine({
    commands: [...kernelCommands, ...(resourcesEngine.commands ?? [])],
    modules: [],
    clock: createFixedClock(),
    ids: createFixedIds(5000),
  });
  return {
    state: createModelState(graph),
    run: (state, step, call) => {
      if (step.kind === 'undo') return undo(state);
      if (step.kind === 'redo') return redo(state);
      if (!call) throw new Error('No command.');
      return engine.execute(state, call, isLate(step) ? 'external' : 'user', { internal: true });
    },
  };
}
type Outcome =
  | { readonly ok: true; readonly state: ModelState }
  | { readonly ok: false; readonly error: { readonly code: string }; readonly cause?: unknown };

/** The entries of each artifact on top of what it is without them. */
function withEntries(graph: Graph, entries: ReadonlyMap<Id, JsonObject>): Graph {
  const putObjects = [...entries].flatMap(([id, props]) => {
    const artifact = graph.object(id);
    if (!artifact) return [];
    const merged = { ...propsOf(artifact), ...props };
    const title = nameOfPath(textOf(props['path'] ?? propsOf(artifact)['path']));
    return [{ ...artifact, title, props: merged }];
  });
  return graph.with({ putObjects });
}

/** What a step changed at an artifact, and whether it made it. */
const madeBy = (state: ModelState, stack: 'undoStack' | 'redoStack'): readonly Id[] =>
  (state[stack].at(-1)?.changes ?? []).flatMap((change) =>
    change.kind === 'object' && change.before === null ? [change.id] : [],
  );

describe('for any order of commands, undo, redo and late entries', () => {
  it('late entries disturb no undo and no redo', { timeout: 120_000 }, async () => {
    const graph = openProject(loadEdgeCases());
    const count = {
      entries: 0,
      'entries into a step to undo': 0,
      'entries into a step to redo': 0,
      'entries at an artifact that undo or a command has taken out': 0,
      undone: 0,
      'undone after an entry': 0,
      '"Add file" undone after an entry at this file': 0,
      redone: 0,
      '"Add file" redone with an entry at this file': 0,
      'deletion undone, with an entry at this file': 0,
      'nothing to undo or redo': 0,
    };
    await fc.assert(
      fc.property(steps, (wanted) => {
        // The same steps, once with the entries and once without.
        const [real, plain] = [createSession(graph), createSession(graph)];
        const ever = new Set<Id>();
        const entries = new Map<Id, JsonObject>();
        for (const step of wanted) {
          const isMove = step.kind === 'undo' || step.kind === 'redo';
          const call = isMove ? undefined : callOf(real.state.graph, [...ever], step);
          const before = real.state;
          const done = real.run(before, step, call);
          if (!done.ok) expect(done.cause).toBeUndefined();

          if (isLate(step)) {
            if (!done.ok) {
              const input = call?.input as { readonly id: Id };
              expect(['not-found', 'constraint']).toContain(done.error.code);
              if (!before.graph.object(input.id))
                count['entries at an artifact that undo or a command has taken out']++;
              continue;
            }
            real.state = done.state;
            if (done.state === before) continue;
            count.entries++;
            for (const [name, stack] of [
              ['entries into a step to undo', 'undoStack'],
              ['entries into a step to redo', 'redoStack'],
            ] as const) {
              expect(done.state[stack]).toHaveLength(before[stack].length);
              if (done.state[stack] !== before[stack]) count[name]++;
            }
            for (const artifact of done.state.graph.objects('artifact')) {
              const { path: where, size, hash } = propsOf(artifact);
              const old = propsOf(before.graph.object(artifact.id) ?? artifact);
              const now = { path: where, size, hash };
              const changed = Object.entries(now).filter(([field, value]) => value !== old[field]);
              if (changed.length === 0) continue;
              entries.set(artifact.id, {
                ...entries.get(artifact.id),
                ...Object.fromEntries(changed),
              });
            }
          } else {
            const without = plain.run(plain.state, step, call);
            // What would work without the entries works with them, and nothing else does.
            expect(done.ok ? 'done' : done.error.code).toBe(
              without.ok ? 'done' : without.error.code,
            );
            if (!done.ok || !without.ok) {
              if (isMove) count['nothing to undo or redo']++;
              continue;
            }
            if (step.kind === 'undo') {
              count.undone++;
              if (entries.size > 0) count['undone after an entry']++;
              const isBack = (id: Id) => !before.graph.object(id) && done.state.graph.object(id);
              if (madeBy(before, 'undoStack').some((id) => entries.has(id)))
                count['"Add file" undone after an entry at this file']++;
              if ([...entries.keys()].some(isBack))
                count['deletion undone, with an entry at this file']++;
            }
            if (step.kind === 'redo') {
              count.redone++;
              if (madeBy(before, 'redoStack').some((id) => entries.has(id)))
                count['"Add file" redone with an entry at this file']++;
            }
            real.state = done.state;
            plain.state = without.state;
          }

          const { state } = real;
          for (const { id } of state.graph.objects('artifact')) {
            if (isFile(state.graph, id)) ever.add(id);
          }
          // The state without the step, with the entries at everything that is still there.
          expect(writeProject(state.graph)).toEqual(
            writeProject(withEntries(plain.state.graph, entries)),
          );
          // And the laws that held before: valid, and no counter goes back.
          expect(counterOf(state.graph.project, 'FILE')).toBeGreaterThanOrEqual(
            counterOf(before.graph.project, 'FILE'),
          );
          for (const artifact of state.graph.objects('artifact')) {
            expect([artifact.id, faultyFields(artifact)]).toEqual([artifact.id, []]);
          }
          const read = readProject(writeProject(state.graph), state.graph.schema);
          expect(read.ok && read.graph.notes.setAside).toEqual([]);
          expect(read.ok && writeProject(read.graph)).toEqual(writeProject(state.graph));
        }
        // All the way back: nothing stands in the way.
        while (real.state.undoStack.length > 0) {
          const undone = undo(real.state);
          if (!undone.ok) throw new Error(compactJson(undone.error as unknown as JsonValue));
          real.state = undone.state;
        }
        const first = withEntries(graph, entries);
        expect(withoutCounters(real.state.graph)).toEqual(withoutCounters(first));
      }),
      { numRuns: 400 },
    );
    console.log(
      Object.entries(count)
        .map(([what, times]) => `${String(times).padStart(6)}  ${what}`)
        .join('\n'),
    );
    // Without all of these, the test would prove nothing.
    for (const [what, times] of Object.entries(count))
      expect([what, times > 50]).toEqual([what, true]);
  });
});
