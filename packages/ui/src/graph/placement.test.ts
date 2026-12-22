// Where boxes lie that nobody has placed, how big a frame is, and what moves
// along (01-datenschema.md, section 7.6; docs/design.md, 9.1 to 9.3).

import { createGraph, readProject, type Graph, type Id, type Link } from '@platform/core/model';
import { fixedId, loadSampleProject, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { areClose, boxSize, contains, HEADER, PADDING, type Rect } from './geometry.ts';
import { moveBoxes, placeBoxes, placeOf, smallestFrame, type Placement } from './placement.ts';
import { readStructure, type Layer, type Structure } from './structure.ts';
import { settingsOf, type Place } from './view-settings.ts';

const interfaces = { type: 'interface', ends: 'connects' };
const layers: readonly Layer[] = [
  { id: 'functions', types: ['function'], relations: ['realizes'], side: 'left' },
  { id: 'requirements', types: ['requirement'], relations: ['satisfies'], side: 'right' },
];

function sample(): Graph {
  const read = readProject(loadSampleProject(), referenceSchema);
  if (!read.ok) throw new Error('The sample project does not open');
  return read.graph;
}
const all = sample();
const idOf = (key: string): Id => all.objectsWithKey(key)[0]?.id ?? '';
const [tangara, mainboard, faceplate] = [idOf('EL-001'), idOf('EL-002'), idOf('EL-013')];

type Places = Readonly<Record<Id, Place>>;

function place(places: Places = {}, graph = all, before?: Placement) {
  const nodes = Object.fromEntries(Object.entries(places).map(([id, one]) => [id, { ...one }]));
  const settings = settingsOf({
    id: fixedId(999),
    type: 'view',
    props: { kind: 'graph', nodes, layers: ['functions', 'requirements'] },
  });
  const structure = readStructure({ interfaces, graph, settings, layers });
  return { structure, placement: placeBoxes(structure, settings.places, before) };
}
const rect = ({ onCanvas }: Placement, id: string): Rect => {
  const found = onCanvas.get(id);
  if (!found) throw new Error(`Nothing lies at ${id}`);
  return found;
};
const isElement = (structure: Structure, id: string) =>
  structure.boxes.get(id)?.object?.type === 'element' &&
  structure.boxes.get(id)?.kind !== 'open-end';

/** Boxes in the same frame keep away from each other, and stay inside of it. */
function expectOrder({ structure, placement }: ReturnType<typeof place>): void {
  const ids = [...structure.boxes.keys()].filter((id) => isElement(structure, id));
  for (const [index, id] of ids.entries()) {
    const box = rect(placement, id);
    const parent = structure.boxes.get(id)?.parent;
    for (const other of ids.slice(index + 1)) {
      if (structure.boxes.get(other)?.parent !== parent) continue;
      expect(areClose(box, rect(placement, other), 0)).toBe(false);
    }
    if (parent === undefined) continue;
    const frame = rect(placement, parent);
    expect(contains(frame, { x: box.x - PADDING, y: box.y - PADDING - HEADER })).toBe(true);
    expect(contains(frame, { x: box.x + box.w + PADDING, y: box.y + box.h + PADDING })).toBe(true);
  }
}

describe('without any stored place', () => {
  const shown = place();

  it('puts the boxes of the sample project into rows inside of their frames', () => {
    expectOrder(shown);
    expect(rect(shown.placement, idOf('EL-003'))).toMatchObject(boxSize);
  });

  it('is the same every time', () => {
    expect(place().placement).toEqual(shown.placement);
  });

  it('puts the functions to the left of the device and the requirements to its right', () => {
    const device = rect(shown.placement, tangara);
    const [first, second] = [idOf('FN-001'), idOf('FN-002')].map((id) => rect(shown.placement, id));
    expect((first?.x ?? 0) + (first?.w ?? 0)).toBeLessThan(device.x);
    expect(second?.x).toBe(first?.x);
    expect(second?.y ?? 0).toBeGreaterThanOrEqual((first?.y ?? 0) + (first?.h ?? 0));
    expect(rect(shown.placement, idOf('REQ-001')).x).toBeGreaterThan(device.x + device.w);
  });

  it('puts what has no parent below the device', () => {
    const links = all.linksOf(faceplate, { type: 'contains', direction: 'in' });
    const graph = all.with({ deleteLinks: links.map(({ id }) => id) });
    const { placement } = place({}, graph);
    const device = rect(placement, tangara);
    expect(rect(placement, faceplate).y).toBeGreaterThan(device.y + device.h);
  });

  it('puts a junction where no box is', () => {
    const { structure, placement } = shown;
    const junctions = [...structure.boxes.values()].filter(({ kind }) => kind === 'junction');
    expect(junctions.length).toBeGreaterThan(3);
    const places = new Set<string>();
    for (const { id, parent } of junctions) {
      const point = rect(placement, id);
      places.add(`${String(point.x)} ${String(point.y)}`);
      for (const box of structure.boxes.values()) {
        if (box.parent !== parent || !isElement(structure, box.id)) continue;
        expect(areClose(point, rect(placement, box.id), 0)).toBe(false);
      }
    }
    expect(places.size).toBe(junctions.length);
  });
});

describe('a stored place', () => {
  it('counts from the corner of the frame', () => {
    const { placement } = place({ [tangara]: { x: 100, y: 50 }, [mainboard]: { x: 40, y: 60 } });
    expect(rect(placement, tangara)).toMatchObject({ x: 100, y: 50 });
    expect(rect(placement, mainboard)).toMatchObject({ x: 140, y: 110 });
  });

  it('is the middle of a junction', () => {
    const id = idOf('IF-001');
    const { structure, placement } = place({ [id]: { x: 400, y: 300 } });
    const box = structure.boxes.get(id);
    const inFrame = placement.inFrame.get(id);
    expect(box && inFrame && placeOf(box, inFrame)).toEqual({ x: 400, y: 300 });
  });

  it('of one box leaves all others where they are', () => {
    const before = place().placement;
    const moved = idOf('EL-005');
    const now = place({ [moved]: { x: 2000, y: 1200 } }).placement;
    for (const id of ['EL-003', 'EL-004', 'EL-006', 'EL-012'].map(idOf)) {
      expect(now.inFrame.get(id)).toEqual(before.inFrame.get(id));
    }
  });

  it('makes the others give way that would lie below it', () => {
    const before = place().placement;
    const [first, last] = [idOf('EL-003'), idOf('EL-012')];
    const { x, y } = before.inFrame.get(first) as Rect;
    const shown = place({ [last]: { x: x + 8, y: y + 8 } });
    expectOrder(shown);
  });

  it('with a size makes the frame bigger, but never too small for what is in it', () => {
    const natural = place().placement.inFrame.get(mainboard) as Rect;
    const bigger = { x: 16, y: 48, w: natural.w + 400, h: natural.h + 300 };
    const wide = place({ [mainboard]: bigger }).placement;
    expect(wide.inFrame.get(mainboard)).toEqual(bigger);
    // Pulling the edge moves nothing inside.
    const inside = idOf('EL-012');
    expect(wide.inFrame.get(inside)).toEqual(place().placement.inFrame.get(inside));
    const narrow = place({ [mainboard]: { x: 16, y: 48, w: 520, h: 100 } });
    expectOrder(narrow);
    expect(narrow.placement.inFrame.get(mainboard)?.w).toBe(520);
  });

  it('gives way to a frame that has grown, and is as before when it is small again', () => {
    // The enclosure lies right below the mainboard, the battery to its right.
    const [enclosure, battery] = [idOf('EL-018'), idOf('EL-016')];
    const stored = {
      [mainboard]: { x: 16, y: 48 },
      [battery]: { x: 216, y: 48 },
      [enclosure]: { x: 16, y: 120 },
    };
    const open = place(stored);
    expectOrder(open);
    const closed = place({ ...stored, [mainboard]: { x: 16, y: 48, collapsed: true } });
    expect(closed.placement.inFrame.get(battery)).toMatchObject(stored[battery] as Place);
    expect(closed.placement.inFrame.get(enclosure)).toMatchObject(stored[enclosure] as Place);
  });

  it('of a collapsed box leaves out its size', () => {
    const { placement } = place({ [mainboard]: { x: 16, y: 48, w: 900, h: 700, collapsed: true } });
    expect(placement.inFrame.get(mainboard)).toEqual({ x: 16, y: 48, ...boxSize });
  });
});

describe('moving boxes', () => {
  const { structure, placement } = place();

  it('takes along what is inside, and nothing else', () => {
    const { x, y } = rect(placement, mainboard);
    const moved = moveBoxes(structure, placement, new Map([[mainboard, { x: x + 80, y: y - 16 }]]));
    const [inside, outside] = [idOf('EL-003'), idOf('EL-014')];
    const before = rect(placement, inside);
    expect(rect(moved, inside)).toEqual({ ...before, x: before.x + 80, y: before.y - 16 });
    expect(moved.inFrame.get(inside)).toBe(placement.inFrame.get(inside));
    expect(moved.onCanvas.get(outside)).toBe(placement.onCanvas.get(outside));
    // The device around it does not grow before the box is let go.
    expect(moved.onCanvas.get(tangara)).toBe(placement.onCanvas.get(tangara));
  });

  it('gives the same placement if nothing moves', () => {
    expect(moveBoxes(structure, placement, new Map())).toBe(placement);
  });
});

it('hands on the rectangles that have not changed', () => {
  const { placement } = place();
  const again = place({}, all, placement).placement;
  for (const [id, box] of again.onCanvas) expect(box).toBe(placement.onCanvas.get(id));
  for (const [id, box] of again.inFrame) expect(box).toBe(placement.inFrame.get(id));
});

/** Any tree of elements, some of them with a stored place that was given by this code. */
const tree = fc.record({
  parents: fc.array(fc.nat(), { maxLength: 30 }),
  collapsed: fc.array(fc.nat(), { maxLength: 6 }),
});

it('keeps order in any tree, whatever is collapsed', async () => {
  await fc.assert(
    fc.property(tree, ({ parents, collapsed }) => {
      const id = (index: number) => fixedId(index + 1);
      const links: Link[] = parents.map((parent, index) => ({
        id: fixedId(1000 + index),
        type: 'contains',
        source: id(parent % (index + 1)),
        target: id(index + 1),
      }));
      const objects = Array.from({ length: parents.length + 1 }, (_, index) => ({
        id: id(index),
        type: 'element',
        title: 'Any',
      }));
      const project = { formatVersion: 1, id: fixedId(0), title: 'Any', root: id(0) };
      const graph = createGraph({ schema: referenceSchema, project, objects, links });
      const places = Object.fromEntries(
        collapsed.map((one) => [id(one % objects.length), { x: 0, y: 0, collapsed: true }]),
      );
      const settings = settingsOf({
        id: fixedId(999),
        type: 'view',
        props: { kind: 'graph', nodes: places as never },
      });
      const structure = readStructure({ interfaces, graph, settings, layers });
      // Only "collapsed" is meant here, not the place.
      expectOrder({ structure, placement: placeBoxes(structure, new Map()) });
      for (const { id: frame, kind } of structure.boxes.values()) {
        if (kind !== 'frame') continue;
        const { w, h } = rect(placeBoxes(structure, new Map()), frame);
        expect(w).toBeGreaterThanOrEqual(smallestFrame.w);
        expect(h).toBeGreaterThanOrEqual(smallestFrame.h);
      }
    }),
  );
});
