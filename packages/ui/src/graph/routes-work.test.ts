// How much work the lines may be, however big the graph is (AP3 of v0.1b, K1 and
// K5). Counted is what the search looks at, so it is the same on every computer.

import { createGraphProject, createLargeProject } from '@platform/testing';
import type { Graph } from '@platform/core/model';
import { expect, it } from 'vitest';
import { AT_ONCE } from './editor.ts';
import type { Rect } from './geometry.ts';
import { placeBoxes } from './placement.ts';
import { effortOf, isComplete, routeBetween, routeLines, type Route } from './routes.ts';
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

/** What one line is at most, after which it is given up; a search is not broken off in the middle. */
const ONE_LINE = 1_500_000;

it('looks for the lines of 500 boxes at once, and for those of 5,000 only so far', () => {
  const some = sceneOf(createGraphProject({ elements: 500 }));
  expect(isComplete(routeLines(some.structure, some.placement, undefined, AT_ONCE))).toBe(true);
  // The project of "table-speed.test.ts": nobody has collapsed anything in it.
  const { structure, placement } = sceneOf(createLargeProject({ objects: 10_400, links: 15_000 }));
  expect(structure.boxes.size).toBeGreaterThan(5000);
  const first = routeLines(structure, placement, undefined, AT_ONCE);
  expect(effortOf(first)).toBeLessThan(AT_ONCE + ONE_LINE);
  expect(isComplete(first)).toBe(false);
  // Every line is there from the start; those that wait take the direct way.
  expect(first.size).toBe(structure.lines.length);
});

it('comes to the same ways in pieces as at once', () => {
  const { structure, placement } = sceneOf(createGraphProject({ elements: 700 }));
  const whole = routeLines(structure, placement);
  let routes = routeLines(structure, placement, undefined, AT_ONCE / 40);
  let pieces = 1;
  while (!isComplete(routes)) {
    routes = routeLines(structure, placement, routes, AT_ONCE / 40);
    pieces++;
  }
  expect(pieces).toBeGreaterThan(5);
  expect(pathsOf(routes)).toEqual(pathsOf(whole));
});

it('gives up a single line when it is too much work, and not before', () => {
  /** From the middle of the first of five rows to that of the last one. No row lets a line through. */
  const across = (count: number) => {
    const rects: Rect[] = [];
    for (let row = 0; row < 5; row++) {
      for (let column = 0; column < count; column++) {
        // Not all of the same height, and open at alternating ends.
        const lower = ((row * 7 + column * 3) % 3) * 8;
        const x = (row % 2 === 0 ? -400 : 400) + column * 188 + (row % 3) * 8;
        rects.push({ x, y: row * 96, w: 180, h: 56 - lower });
      }
    }
    const ids = rects.map((_, index) => `box ${String(index)}`);
    const boxes = new Map(ids.map((id) => [id, { id, kind: 'box' } as SceneBox]));
    const onCanvas = new Map(rects.map((rect, index) => [ids[index] ?? '', rect]));
    const [one, other] = [Math.floor(count / 2), 4 * count + Math.floor(count / 2)];
    const lines = [{ id: 'line', from: ids[one], to: ids[other] } as SceneLine];
    const structure = { boxes, lines } as unknown as Structure;
    const routes = routeLines(structure, { inFrame: onCanvas, onCanvas });
    const [from, to] = [rects[one], rects[other]];
    const direct = from && to ? routeBetween(from, to).path : '';
    return { effort: effortOf(routes), isDirect: routes.get('line')?.path === direct };
  };
  expect(across(25).isDirect).toBe(false);
  const big = across(400);
  expect(big.isDirect).toBe(true);
  expect(big.effort).toBeLessThan(ONE_LINE);
});
