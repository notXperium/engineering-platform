// How much work the lines may be, however big the graph is (AP3 of v0.1b, K1 and
// K5). Counted is what the search looks at, so it is the same on every computer.

import { createGraphProject } from '@platform/testing';
import type { Graph } from '@platform/core/model';
import { expect, it } from 'vitest';
import { AT_ONCE } from './editor.ts';
import type { Rect } from './geometry.ts';
import { MOST_WORK } from './line-way.ts';
import { moveBoxes, placeBoxes } from './placement.ts';
import { effortOf, isBehind, isComplete, routeBetween, routeLines, type Route } from './routes.ts';
import { readStructure, type SceneBox, type SceneLine, type Structure } from './structure.ts';
import { isGraphView, settingsOf } from './view-settings.ts';

const interfaces = { type: 'interface', ends: 'connects' };
function sceneOf(graph: Graph) {
  const settings = settingsOf(graph.objects('view').find(isGraphView));
  const structure = readStructure({ graph, interfaces, layers: [], settings });
  return { structure, placement: placeBoxes(structure, settings.places) };
}
const pathsOf = (routes: ReadonlyMap<string, Route>) =>
  [...routes].map(([id, { path }]) => [id, path]);

/** What one line is at most, after which it is given up; the last look at the room is not broken off. */
const ONE_LINE = 1.1 * MOST_WORK;

it('looks for the lines of 500 boxes at once, and for those of 2,000 only so far', () => {
  const some = sceneOf(createGraphProject({ elements: 500 }));
  expect(isComplete(routeLines(some.structure, some.placement, undefined, { most: AT_ONCE }))).toBe(
    true,
  );
  // All of them would be many times as much. In a bigger project it is the same.
  const { structure, placement } = sceneOf(createGraphProject({ elements: 2000 }));
  const first = routeLines(structure, placement, undefined, { most: AT_ONCE });
  expect(effortOf(first)).toBeLessThan(AT_ONCE + ONE_LINE);
  expect(isComplete(first)).toBe(false);
  // Every line is there from the start; those that wait take the direct way.
  expect(first.size).toBe(structure.lines.length);
});

it('comes to the same ways in pieces as at once', () => {
  const { structure, placement } = sceneOf(createGraphProject({ elements: 700 }));
  const whole = routeLines(structure, placement);
  let routes = routeLines(structure, placement, undefined, { most: AT_ONCE / 40 });
  let pieces = 1;
  while (!isComplete(routes)) {
    routes = routeLines(structure, placement, routes, { most: AT_ONCE / 40 });
    pieces++;
  }
  expect(pieces).toBeGreaterThan(5);
  expect(pathsOf(routes)).toEqual(pathsOf(whole));
});

/** A line from the middle of the first of five rows to that of the last one. No row lets it through. */
function rowsOf(count: number, ...more: readonly Rect[]) {
  const rects: Rect[] = [];
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < count; column++) {
      // Not all of the same height, and open at alternating ends.
      const lower = ((row * 7 + column * 3) % 3) * 8;
      const x = (row % 2 === 0 ? -400 : 400) + column * 188 + (row % 3) * 8;
      rects.push({ x, y: row * 96, w: 180, h: 56 - lower });
    }
  }
  rects.push(...more);
  const ids = rects.map((_, index) => `box ${String(index)}`);
  const boxes = new Map(ids.map((id) => [id, { id, kind: 'box' } as SceneBox]));
  const onCanvas = new Map(rects.map((rect, index) => [ids[index] ?? '', rect]));
  const [one, other] = [Math.floor(count / 2), 4 * count + Math.floor(count / 2)];
  const lines = [{ id: 'line', from: ids[one], to: ids[other] } as SceneLine];
  const structure = { boxes, lines } as unknown as Structure;
  const [from, to] = [rects[one], rects[other]];
  const direct = from && to ? routeBetween(from, to).path : '';
  return { structure, placement: { inFrame: onCanvas, onCanvas }, direct };
}

it('gives up a single line when it is too much work, and not before', () => {
  const across = (count: number) => {
    const { structure, placement, direct } = rowsOf(count);
    const routes = routeLines(structure, placement);
    return { effort: effortOf(routes), isDirect: routes.get('line')?.path === direct };
  };
  expect(across(25).isDirect).toBe(false);
  const big = across(400);
  expect(big.isDirect).toBe(true);
  expect(big.effort).toBeLessThan(ONE_LINE);
});

it('gives up the same line whatever was moved before', () => {
  const { structure, placement, direct } = rowsOf(12);
  // Right at the limit: as it lies here, the line is just not given up.
  const limits = { mostForOne: effortOf(routeLines(structure, placement)) };
  const start = routeLines(structure, placement, undefined, limits);
  const pathOf = (routes: ReadonlyMap<string, Route>) => routes.get('line')?.path;
  expect(pathOf(start)).not.toBe(direct);
  const count = { direct: 0, around: 0 };
  for (let index = 12; index < 48; index++) {
    for (const [x, y] of [
      [0, -8],
      [0, 8],
      [0, -16],
      [8, 0],
    ] as const) {
      const id = `box ${String(index)}`;
      const at = placement.onCanvas.get(id) ?? { x: 0, y: 0 };
      const now = moveBoxes(structure, placement, new Map([[id, { x: at.x + x, y: at.y + y }]]));
      const anew = routeLines(structure, now, undefined, limits);
      const moved = routeLines(structure, now, start, limits);
      expect(pathOf(moved)).toBe(pathOf(anew));
      // And back again.
      expect(pathOf(routeLines(structure, placement, moved, limits))).toBe(pathOf(start));
      count[pathOf(anew) === direct ? 'direct' : 'around']++;
    }
  }
  expect(count.direct).toBeGreaterThan(10);
  expect(count.around).toBeGreaterThan(10);
});

it('gives up the same line whatever comes into a way that was only tried', () => {
  const { structure, placement, direct } = rowsOf(12, { x: -2000, y: 0, w: 24, h: 24 });
  const limits = { mostForOne: effortOf(routeLines(structure, placement)) };
  const start = routeLines(structure, placement, undefined, limits);
  const pathOf = (routes: ReadonlyMap<string, Route>) => routes.get('line')?.path;
  let isSameWayGivenUp = 0;
  for (let row = 0; row < 5; row++) {
    for (let x = -500; x < 2900; x += 64) {
      // Small, and in between the boxes of a row or upon them.
      const now = moveBoxes(structure, placement, new Map([['box 60', { x, y: row * 96 + 16 }]]));
      const anew = routeLines(structure, now, undefined, limits);
      expect(pathOf(routeLines(structure, now, start, limits))).toBe(pathOf(anew));
      // Without a limit, this line would not even notice.
      const free = routeLines(structure, now, undefined, { mostForOne: Infinity });
      if (pathOf(anew) === direct && pathOf(free) === pathOf(start)) isSameWayGivenUp++;
    }
  }
  expect(isSameWayGivenUp).toBeGreaterThan(5);
});

it('takes up a line again whatever comes into a way that was only tried', () => {
  const { structure, placement, direct } = rowsOf(10, { x: -2000, y: 0, w: 24, h: 24 });
  // A little less than it takes: as it lies here, the line is given up.
  const limits = { mostForOne: 0.9 * effortOf(routeLines(structure, placement)) };
  const start = routeLines(structure, placement, undefined, limits);
  const pathOf = (routes: ReadonlyMap<string, Route>) => routes.get('line')?.path;
  expect(pathOf(start)).toBe(direct);
  const found = { anew: 0, moved: 0 };
  // Below the first row, where the line was tried in vain: now it gets by with less.
  for (const y of [56, 72]) {
    for (let x = -400; x < 2000; x += 16) {
      const now = moveBoxes(structure, placement, new Map([['box 50', { x, y }]]));
      if (pathOf(routeLines(structure, now, undefined, limits)) !== direct) found.anew++;
      if (pathOf(routeLines(structure, now, start, limits)) !== direct) found.moved++;
    }
  }
  expect(found.anew).toBeGreaterThan(20);
  expect(found.moved).toBe(found.anew);
});

it('lets lines that only pass by follow one step later if there are many, and never two', () => {
  const graph = createGraphProject({ elements: 5000, visible: 150 });
  const { structure, placement } = sceneOf(graph);
  const pulled = graph.objectsWithKey('EL-002')[0]?.id ?? '';
  const at = placement.onCanvas.get(pulled) ?? { x: 0, y: 0 };
  const inside = new Set([pulled]);
  for (const { id, parent } of structure.boxes.values()) {
    if (parent !== undefined && inside.has(parent)) inside.add(id);
  }
  let routes = routeLines(structure, placement);
  let behind = 0;
  for (let step = 1; step <= 6; step++) {
    const moved = new Map([[pulled, { x: at.x + step * 16, y: at.y }]]);
    const now = moveBoxes(structure, placement, moved);
    routes = routeLines(structure, now, routes, { most: AT_ONCE, isGesture: true });
    const right = routeLines(structure, now);
    const wrong = structure.lines.filter(({ id }) => routes.get(id)?.path !== right.get(id)?.path);
    // What hangs on the subsystem comes along in the same frame.
    expect(wrong.filter(({ from, to }) => inside.has(from) || inside.has(to))).toEqual([]);
    expect(wrong.length === 0 || isBehind(routes)).toBe(true);
    if (isBehind(routes)) behind++;
    // One call later, all of them are there.
    const next = routeLines(structure, now, routes, { most: AT_ONCE, isGesture: true });
    expect(isComplete(next)).toBe(true);
    expect(pathsOf(next)).toEqual(pathsOf(right));
  }
  expect(behind).toBeGreaterThan(0);
});
