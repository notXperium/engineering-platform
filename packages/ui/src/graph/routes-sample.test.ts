// In the whole sample project, no line runs through a box that it does not
// connect (docs/design.md, 9.4, "Ausweichen"; AP3 of v0.1b, point 1).

import { keyOf, propsOf, readProject, type Id } from '@platform/core/model';
import { loadSampleProject, referenceSchema } from '@platform/testing';
import ELK from 'elkjs/lib/elk.bundled.js';
import { describe, expect, it } from 'vitest';
import { graphForElk, placesFromElk } from './arrange.ts';
import { textOn } from './flow.ts';
import { areClose, type Rect } from './geometry.ts';
import { createLabels, needOf, withName } from './labels.ts';
import { placeBoxes, type Placement } from './placement.ts';
import { routeLines, type Route } from './routes.ts';
import { readStructure, type Layer, type Structure } from './structure.ts';
import { alongHeaders, CLEARANCE, trespasses } from './test-lines.ts';
import { isGraphView, settingsOf, type Place } from './view-settings.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error('The sample project cannot be read');
const { graph } = read;
const interfaces = { type: 'interface', ends: 'connects' };
/** As the modules of the application have them. */
const layers: readonly Layer[] = [
  {
    id: 'functions',
    types: ['function'],
    relations: ['realizes', 'depends-on', 'relates-to'],
    side: 'left',
  },
  {
    id: 'requirements',
    types: ['requirement'],
    relations: ['satisfies', 'derives-from', 'depends-on', 'relates-to'],
    side: 'right',
  },
];
/** The view as it lies in the repository. */
const stored = settingsOf(graph.objects('view').find(isGraphView));
const both = new Set(layers.map(({ id }) => id));
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const nameOf = (id: string) => {
  const [object] = id.split(':').flatMap((part) => graph.object(part) ?? []);
  return object ? `${keyOf(object) ?? object.type} ${id}` : id;
};

interface View {
  readonly on: ReadonlySet<string>;
  readonly places: ReadonlyMap<Id, Place>;
}
const structureOf = ({ on, places }: View) =>
  readStructure({ graph, interfaces, layers, settings: { ...stored, layers: on, places } });

/** What runs through a box, and what comes too close to one. */
function look(view: View) {
  const structure = structureOf(view);
  const placement = placeBoxes(structure, view.places);
  const routes = routeLines(structure, placement);
  expect(routes.size).toBe(structure.lines.length);
  const named = (gap: number) =>
    trespasses(structure, placement, routes, gap).map(
      ({ line, box }) => `${nameOf(line)} at ${nameOf(box)}`,
    );
  const inHeaders = alongHeaders(structure, placement, routes);
  const { labels, hidden, covered } = labelsOf(structure, placement, routes);
  return {
    labels,
    hidden,
    covered,
    lines: structure.lines.length,
    through: named(0),
    close: named(CLEARANCE),
    inHeaders: inHeaders.map(({ line, box }) => `${nameOf(line)} at ${nameOf(box)}`),
  };
}

/** Every label as wide as it may be, the texts that have no room, and what lies on each other. */
function labelsOf(structure: Structure, placement: Placement, routes: ReadonlyMap<string, Route>) {
  const placed = createLabels(structure, placement, undefined, {
    routes,
    textOn,
    selection: new Set(),
  });
  const labels: { readonly text: string; readonly area: Rect }[] = [];
  const hidden: string[] = [];
  for (const line of structure.lines) {
    const route = routes.get(line.id);
    const text = line.kind === 'merged' ? String(line.links.length) : textOn(line);
    if (!route || text === undefined || line.kind === 'relation') continue;
    const place = placed.placeOf(line.id, route, needOf(text));
    if (!place) hidden.push(text);
    const isCount = line.kind === 'merged';
    const { x, y } = place?.at ?? route.middle;
    const [w, h] = isCount ? [22, 18] : [place?.room ?? 0, 16];
    if (place || isCount) labels.push({ text, area: { x: x - w / 2, y: y - h / 2, w, h } });
  }
  const names = [...structure.boxes.values()].flatMap(({ id, kind, object }) => {
    const rect = placement.onCanvas.get(id);
    return rect && kind === 'junction' ? [{ text: id, area: withName(rect, object) }] : [];
  });
  const covered = labels.flatMap(({ text, area }, index) =>
    [...labels.slice(index + 1), ...names]
      .filter((other) => areClose(area, other.area, 0))
      .map((other) => `${text} / ${other.text}`),
  );
  return { labels: labels.length, hidden, covered };
}

const collapsed = (...keys: readonly string[]): ReadonlyMap<Id, Place> =>
  new Map([
    ...stored.places,
    ...keys.map((key) => {
      const id = idOf(key);
      return [id, { x: 0, y: 0, ...stored.places.get(id), collapsed: true }] as const;
    }),
  ]);
const expanded = new Map(
  [...stored.places].map(([id, { x, y, w, h }]) => [
    id,
    { x, y, ...(w !== undefined && { w }), ...(h !== undefined && { h }) },
  ]),
);

async function arranged(view: View): Promise<View> {
  const structure = structureOf(view);
  const answer = await new ELK().layout(graphForElk(structure, view.places));
  return { ...view, places: placesFromElk(answer, structure, view.places) };
}

describe('the lines of the sample project keep out of the way of boxes', () => {
  const none = new Set<string>();
  const start: View = { on: stored.layers, places: stored.places };
  it.each<readonly [string, View]>([
    ['as it lies in the repository', start],
    ['with everything expanded', { on: none, places: expanded }],
    ['with both layers', { on: both, places: stored.places }],
    ['with both layers and everything expanded', { on: both, places: expanded }],
    ['with the mainboard collapsed', { on: both, places: collapsed('EL-002') }],
    ['with the faceplate collapsed', { on: both, places: collapsed('EL-013') }],
    [
      'with every subsystem collapsed',
      { on: both, places: collapsed('EL-002', 'EL-013', 'EL-018') },
    ],
    ['with no place stored', { on: both, places: new Map() }],
  ])('%s', (_, view) => {
    const { lines, through, close, inHeaders, labels, covered } = look(view);
    expect(lines).toBeGreaterThan(5);
    expect(through).toEqual([]);
    expect(close).toEqual([]);
    expect(inHeaders).toEqual([]);
    expect(labels).toBeGreaterThan(0);
    expect(covered).toEqual([]);
  });

  it.each<readonly [string, View]>([
    ['as it lies in the repository', start],
    ['with both layers and everything expanded', { on: both, places: expanded }],
    [
      'with every subsystem collapsed',
      { on: both, places: collapsed('EL-002', 'EL-013', 'EL-018') },
    ],
  ])('%s, after "Arrange"', async (_, view) => {
    const { through, close, inHeaders, labels, covered } = look(await arranged(view));
    expect(through).toEqual([]);
    expect(close).toEqual([]);
    expect(inHeaders).toEqual([]);
    expect(labels).toBeGreaterThan(0);
    expect(covered).toEqual([]);
  });
});

it('knows the sample project as it was meant', () => {
  expect(stored.id).toBeDefined();
  expect(propsOf(graph.objects('view').find(isGraphView) ?? { id: '', type: '' })['kind']).toBe(
    'graph',
  );
});
