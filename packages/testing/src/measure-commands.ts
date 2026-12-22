// Measures how long commands take on a large project, with all checks. Not a
// test: the limits are checked in AP12. Run from the root of the repository:
//   node packages/testing/src/measure-commands.ts

import {
  createEngine,
  createModelState,
  kernelCommands,
  undo,
  type ModelState,
} from '@platform/core/engine';
import {
  createGraph,
  modelFindings,
  normalizeObject,
  objectViolations,
  type Id,
  type ModelObject,
} from '@platform/core/model';
import { createFixedClock, createFixedIds } from './fixed-ports.ts';
import { createLargeProject } from './large-project.ts';

const RUNS = 21;
const NAME_WIDTH = 34;

/** Prints the median, the largest value and every single run, in milliseconds. */
function measure(name: string, action: (run: number) => unknown, runs = RUNS): void {
  const times = Array.from({ length: runs }, (_, run) => {
    const start = performance.now();
    action(run);
    return performance.now() - start;
  });
  const sorted = [...times].sort((a, b) => a - b);
  const values = [sorted[runs >> 1] ?? 0, sorted.at(-1) ?? 0].map((time) => time.toFixed(1));
  const raw = times.map((time) => time.toFixed(1)).join(' ');
  console.log(`${name.padEnd(NAME_WIDTH)} ${values.join(' | ')} | ${raw}`);
}

const large = createLargeProject({ objects: 5000, links: 15_000 });
const engine = createEngine({
  commands: kernelCommands,
  modules: [],
  clock: createFixedClock(),
  ids: createFixedIds(100_000),
});

function execute(state: ModelState, name: string, input: object): ModelState {
  const done = engine.execute(state, { name, input });
  if (!done.ok) throw new Error(JSON.stringify(done.error), { cause: done.cause });
  return done.state;
}

/** One of a list that is long enough for all runs. */
function pick<T>(items: readonly T[], position: number): T {
  const item = items.at(position);
  if (item === undefined) throw new Error('Not enough of them.');
  return item;
}

const { root } = large.project;
const [elements, interfaces, requirements, notes] = [
  large.objects('element'),
  large.objects('interface'),
  large.objects('requirement'),
  large.objects('note'),
];
const childrenOf = (id: Id): readonly Id[] =>
  large.linksOf(id, { type: 'contains', direction: 'out' }).map(({ target }) => target);
const parts = elements.filter(({ id }) => childrenOf(id).length === 0);
const linkToParent = (id: Id): Id =>
  pick(large.linksOf(id, { type: 'contains', direction: 'in' }), 0).id;

const viewId = '01MD0000000000000000000001';
const start = createModelState(large);
/** With one view that has the positions of so many elements and interfaces. */
function withPositions(count: number): ModelState {
  const placed = [...elements, ...interfaces].slice(-count);
  const nodes = Object.fromEntries(placed.map(({ id }, x) => [id, { x, y: x }]));
  const props = { kind: 'graph', nodes };
  return execute(start, 'object.create', { type: 'view', title: 'View', id: viewId, props });
}
const all = elements.length + interfaces.length;

const sizes = childrenOf(root).map((id) => large.reachable(id, 'contains', 'out').length);
console.log(
  `Node ${process.version}, ${large.objects().length} objects, ${large.links().length} links; ` +
    `up to ${Math.max(...sizes)} elements inside of one below the root`,
);
console.log('Median | largest | all runs, in ms');

for (const [label, state] of [
  ['No view', start],
  ['A view with 500 positions', withPositions(500)],
  [`A view with ${all} positions`, withPositions(all)],
] as const) {
  console.log(`\n${label}`);
  const run = (name: string, inputOf: (run: number) => object): void =>
    measure(name, (n) => execute(state, name, inputOf(n)));
  run('object.create', () => ({ type: 'element', title: 'New' }));
  run('object.update', (n) => ({ id: pick(parts, n).id, patch: { title: 'New' } }));
  run('object.delete', (n) => ({ ids: [pick(parts, -1 - n).id] }));
  run('link.create', (n) => ({
    type: 'relates-to',
    source: pick(requirements, -1 - n).id,
    target: pick(notes, n).id,
  }));
  run('link.update', (n) => ({
    id: pick(large.links('connects'), n).id,
    patch: { props: { port: 'X' } },
  }));
  run('link.delete', (n) => ({ ids: [linkToParent(pick(parts, -1 - n).id)] }));
  measure('link.delete, just below the root', (n) => {
    const children = childrenOf(root);
    return execute(state, 'link.delete', {
      ids: [linkToParent(pick(children, n % children.length))],
    });
  });
  run('project.update', (n) => ({ title: `Project ${n}` }));
  if (state !== start) {
    run('view.setNodes', (n) => ({
      view: viewId,
      nodes: { [pick(parts, -1 - n).id]: { x: n, y: 2 } },
    }));
  }
  const deleted = execute(state, 'object.delete', { ids: [pick(parts, -1).id] });
  measure('undo of object.delete', () => undo(deleted));
}

console.log('\nParts of the work');
const { graph } = withPositions(all);
const view = graph.object(viewId) as ModelObject;
measure('normal form of the largest view', () => normalizeObject(graph.schema, view));
measure('checking the largest view', () => objectViolations(graph, view));
measure('all findings of the kernel', () => modelFindings(large));

console.log('\nThe whole project in one batch, on a project with nothing but the root');
const device = large.object(root) as ModelObject;
const empty = createGraph({
  schema: large.schema,
  project: { ...large.project, counters: { EL: 1 } },
  objects: [device],
});
const nameOf = (id: Id): string => (id === root ? id : `$new:${id}`);
const commands = [
  ...large
    .objects()
    .filter(({ id }) => id !== root)
    .map(({ id, type, title, status, props, description }) => ({
      name: 'object.create',
      input: { id: nameOf(id), type, title, status, props, description },
    })),
  ...large.links().map(({ type, source, target, props }) => ({
    name: 'link.create',
    input: { type, source: nameOf(source), target: nameOf(target), props },
  })),
];
const built = execute(createModelState(empty), 'batch', { commands });
measure(
  `batch of ${commands.length} commands`,
  () => execute(createModelState(empty), 'batch', { commands }),
  3,
);
measure('undo of this batch', () => undo(built), 3);
