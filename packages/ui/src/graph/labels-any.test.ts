// What holds for the texts on the lines of any graph (docs/design.md, 9.4; AP3
// of v0.1b, K2): none lies on a box, on the name of a junction or on another
// text, and of two that do not both have room, the first one stays.

import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { areClose, type Point, type Rect } from './geometry.ts';
import { createLabels, needOf, withName, type Labels } from './labels.ts';
import type { Placement } from './placement.ts';
import { routeLines, type Route } from './routes.ts';
import type { SceneBox, SceneLine, SingleLine, Structure } from './structure.ts';

interface Made {
  readonly kinds: readonly ('box' | 'junction' | undefined)[];
  readonly lines: readonly {
    readonly ends: readonly [number, number];
    readonly kind: 'merged' | 'interface' | 'relation';
    readonly length: number;
  }[];
}
const anyGraph: fc.Arbitrary<Made> = fc.record({
  kinds: fc.array(fc.constantFrom('box', 'box', 'box', 'junction', undefined), {
    minLength: 6,
    maxLength: 20,
  }),
  lines: fc.array(
    fc.record({
      ends: fc.tuple(fc.nat(), fc.nat()),
      kind: fc.constantFrom('merged', 'interface', 'interface', 'interface', 'relation'),
      length: fc.integer({ min: 1, max: 40 }),
    }),
    { minLength: 4, maxLength: 24 },
  ),
});

/** Boxes in five columns, 64 apart; the narrow gaps make the lines lie close together. */
function graphOf({ kinds, lines }: Made) {
  const boxes = new Map<string, SceneBox>();
  const onCanvas = new Map<string, Rect>();
  const object = { id: 'some', type: 'interface', key: 'IF-001', title: 'Bus' };
  for (const [index, kind] of kinds.entries()) {
    if (!kind) continue;
    const id = `box ${String(index)}`;
    const [x, y] = [(index % 5) * 244, Math.floor(index / 5) * 120];
    boxes.set(id, { id, kind, object: kind === 'junction' ? object : undefined } as SceneBox);
    onCanvas.set(id, kind === 'junction' ? { x, y, w: 9, h: 9 } : { x, y, w: 180, h: 56 });
  }
  const ids = [...boxes.keys()];
  const found = lines.flatMap(({ ends: [one, other], kind, length }, index): SceneLine[] => {
    const [from, to] = [ids[one % ids.length], ids[other % ids.length]];
    if (from === undefined || to === undefined || from === to) return [];
    const id = `line ${String(index)}`;
    const text = 'm'.repeat(length);
    return [
      kind === 'merged'
        ? ({ id, from, to, kind, links: Array.from({ length }) } as unknown as SceneLine)
        : ({
            ...{ id, from, to, kind, stands: id, label: text },
            relation: kind === 'relation' ? text : undefined,
          } as unknown as SceneLine),
    ];
  });
  const structure = { boxes, lines: found } as unknown as Structure;
  const placement: Placement = { inFrame: onCanvas, onCanvas };
  return { structure, placement, routes: routeLines(structure, placement) };
}
const textOn = ({ label }: SingleLine) => label;

interface Written {
  readonly line: SceneLine;
  readonly area: Rect | undefined;
}
/** Each text as wide as it may become. */
function writtenOn(
  labels: Labels,
  lines: readonly SceneLine[],
  routes: ReadonlyMap<string, Route>,
) {
  return lines.flatMap((line): readonly Written[] => {
    const route = routes.get(line.id);
    if (!route) return [];
    const text = line.kind === 'merged' ? '' : (line.label ?? '');
    const place = labels.placeOf(line.id, route, needOf(text));
    const areaAt = ({ x, y }: Point, w: number, h: number) => ({
      x: x - w / 2,
      y: y - h / 2,
      w,
      h,
    });
    const isCount = line.kind === 'merged';
    return [
      { line, area: place && areaAt(place.at, isCount ? 22 : place.room, isCount ? 18 : 16) },
    ];
  });
}

it('a text lies on nothing, and the first one stays', async () => {
  let shown = 0;
  let hidden = 0;
  await fc.assert(
    fc.property(anyGraph, (made) => {
      const { structure, placement, routes } = graphOf(made);
      const selection = new Set(structure.lines.map(({ id }) => id));
      const others = { routes, textOn, selection };
      const written = writtenOn(
        createLabels(structure, placement, undefined, others),
        structure.lines,
        routes,
      );
      const areas = written.flatMap(({ area }) => area ?? []);
      for (const [index, area] of areas.entries()) {
        for (const other of areas.slice(index + 1)) expect(areClose(area, other, 0)).toBe(false);
        for (const { id, kind, object } of structure.boxes.values()) {
          const rect = placement.onCanvas.get(id);
          const whole = rect && kind === 'junction' ? withName(rect, object) : rect;
          if (whole) expect(areClose(area, whole, 0)).toBe(false);
        }
      }
      shown += areas.length;
      hidden += written.length - areas.length;

      // Without the last text, all others stand where they did.
      const last = structure.lines.findLast(({ kind }) => kind === 'relation');
      const fewer = {
        ...others,
        selection: new Set([...selection].filter((id) => id !== last?.id)),
      };
      const then = writtenOn(
        createLabels(structure, placement, undefined, fewer),
        structure.lines.filter((line) => line !== last),
        routes,
      );
      expect(then).toEqual(written.filter(({ line }) => line !== last));
    }),
    { seed: 20_270_101, numRuns: 200 },
  );
  expect(Math.min(shown, hidden)).toBeGreaterThan(40);
});
