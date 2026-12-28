// The whole structure of the sample project, created and linked in the graph
// alone, with the keyboard; the pointer has the same commands (graph.test.ts).
// Functions and requirements are there from the start: tables create them.

import { loadSampleProject } from '@platform/testing';
import { relationTexts } from '@platform/texts';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { GraphBench } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

interface Row {
  readonly id: string;
  readonly type: string;
  readonly key?: string;
  readonly title?: string;
  readonly source?: string;
  readonly target?: string;
}

const files = loadSampleProject();
const rowsOf = (name: string) =>
  (files[`data/${name}.jsonl`] ?? '')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Row);
const objects = ['elements', 'interfaces', 'functions', 'requirements'].flatMap(rowsOf);
const keys = new Map(objects.map(({ id, key = '' }) => [id, key]));
const titles = new Map(objects.map(({ key = '', title = '' }) => [key, title]));
/** Each link as "contains EL-001 EL-002"; those of notes belong elsewhere. */
const links = rowsOf('links').flatMap(({ type, source = '', target = '' }) => {
  const [from, to] = [keys.get(source), keys.get(target)];
  return from !== undefined && to !== undefined ? [{ type, from, to }] : [];
});

/** The sample project with nothing but the device, its functions and its requirements. */
function almostEmpty() {
  const project = JSON.parse(files['project.json'] ?? '{}') as { counters: object };
  const [device] = rowsOf('elements').filter(({ key }) => key === 'EL-001');
  const view = {
    id: '01KDVDEW000000000000000000',
    type: 'view',
    title: 'Overview',
    props: { kind: 'graph', layers: ['functions', 'requirements'] },
  };
  const counters = { ...project.counters, EL: 1, IF: 0 };
  return {
    files: {
      'schema.json': files['schema.json'] ?? '',
      'project.json': `${JSON.stringify({ ...project, counters }, null, 2)}\n`,
      'data/elements.jsonl': `${JSON.stringify(device)}\n`,
      'data/functions.jsonl': files['data/functions.jsonl'] ?? '',
      'data/requirements.jsonl': files['data/requirements.jsonl'] ?? '',
      'data/views.jsonl': `${JSON.stringify(view)}\n`,
    },
  };
}

let bench: GraphBench;
beforeAll(async () => {
  bench = new GraphBench(await openShowcase({ projects: [almostEmpty()], system: 'mac' }));
  await bench.box('EL-001').waitFor();
});
afterAll(() => bench.showcase.close());

/** One step for the model, and no more. */
async function step(work: () => Promise<void>): Promise<void> {
  const { rev } = await bench.history();
  await work();
  await poll(async () => (await bench.history()).rev).toBe(rev + 1);
}
const press = (keys: string) => bench.page.keyboard.press(keys);

/** By its box, its junction or its line. */
async function choose(key: string): Promise<void> {
  const place = bench.box(key).or(bench.line(`${titles.get(key) ?? ''}: `));
  await place.first().focus();
  const id = await bench.idOf(key);
  await press('Escape');
  await place.first().focus();
  await press('Space');
  await poll(() => bench.selection()).toEqual([id]);
}

async function linkTo(entry: string, key: string): Promise<void> {
  await press('Meta+l');
  await bench.page.getByRole('menuitem', { name: entry, exact: true }).press('Enter');
  const field = bench.page.getByRole('combobox', { name: 'Search' });
  await field.fill(key);
  await poll(() => bench.page.getByRole('option').first().innerText()).toContain(titles.get(key));
  await field.press('Enter');
}

async function typeTitle(title: string): Promise<void> {
  const field = bench.page.locator('.g-name__input');
  await field.waitFor();
  await field.fill(title);
  await field.press('Enter');
}

it('is all there afterwards, link by link', { timeout: 300_000 }, async () => {
  const parentOf = new Map(
    links.filter(({ type }) => type === 'contains').map(({ from, to }) => [to, from]),
  );
  for (const { key = '', title = '' } of rowsOf('elements')) {
    const parent = parentOf.get(key);
    if (parent === undefined) continue;
    await choose(parent);
    await step(async () => {
      await press('Meta+n');
      await typeTitle(title);
    });
    await bench.box(key).waitFor();
  }
  for (const { key = '', title = '' } of rowsOf('interfaces')) {
    const [first = '', second = '', ...others] = links
      .filter(({ type, from }) => type === 'connects' && from === key)
      .map(({ to }) => to);
    await choose(first);
    await step(() => linkTo('New interface', second));
    await step(() => typeTitle(title));
    for (const other of others) {
      await choose(key);
      await step(() => linkTo(relationTexts.connects.forward, other));
    }
  }
  const relations: Readonly<Record<string, { readonly forward: string }>> = relationTexts;
  for (const { type, from, to } of links) {
    if (type === 'contains' || type === 'connects') continue;
    await choose(from);
    await step(() => linkTo(relations[type]?.forward ?? type, to));
  }

  const made = await bench.page.evaluate(() => {
    const { app } = globalThis as unknown as {
      app: {
        store: { getState(): { session?: { store: { getState(): { graph: Graph } } } } };
      };
    };
    interface Graph {
      links(): readonly { type: string; source: string; target: string }[];
      object(id: string): { key?: string; title?: string } | undefined;
    }
    const graph = app.store.getState().session?.store.getState().graph;
    const name = (id: string) => graph?.object(id)?.title ?? id;
    return graph
      ?.links()
      .map(({ type, source, target }) => `${type}: ${name(source)} – ${name(target)}`);
  });
  const wanted = links.map(
    ({ type, from, to }) => `${type}: ${titles.get(from) ?? ''} – ${titles.get(to) ?? ''}`,
  );
  expect(made?.toSorted()).toEqual(wanted.toSorted());
  await bench.canvas.focus();
  await bench.press('Shift+Digit1');
  await bench.showcase.picture('graph-built');
  expect(bench.showcase.complaints).toEqual([]);
});
