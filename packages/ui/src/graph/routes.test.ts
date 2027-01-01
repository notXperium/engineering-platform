// Lines run at right angles from the middle of one side to the middle of
// another (docs/design.md, section 9.4).

import { describe, expect, it } from 'vitest';
import type { Rect } from './geometry.ts';
import { withName } from './labels.ts';
import { routeBetween, routeLines } from './routes.ts';
import type { SceneBox, SceneLine, Structure } from './structure.ts';
import { CLEARANCE, comesClose, cornersOf, piecesOf, trespasses } from './test-lines.ts';

const box = (x: number, y: number, w = 180, h = 56): Rect => ({ x, y, w, h });

/** The corners of a path that consists of straight pieces only. */
function corners(path: string): readonly (readonly [number, number])[] {
  const points = [...path.matchAll(/[ML]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map(
    ([, x, y]) => [Number(x), Number(y)] as const,
  );
  expect(path.replaceAll(/[ML\d\s.,-]/g, '')).toBe('');
  return points;
}
function ends(path: string) {
  const points = corners(path);
  return [points[0], points.at(-1)];
}

describe('a line', () => {
  it('leaves from the sides that face each other', () => {
    expect(ends(routeBetween(box(0, 0), box(400, 40)).path)).toEqual([
      [180, 28],
      [400, 68],
    ]);
    expect(ends(routeBetween(box(400, 40), box(0, 0)).path)).toEqual([
      [400, 68],
      [180, 28],
    ]);
    expect(ends(routeBetween(box(0, 0), box(20, 200)).path)).toEqual([
      [90, 56],
      [110, 200],
    ]);
    expect(ends(routeBetween(box(20, 200), box(0, 0)).path)).toEqual([
      [110, 200],
      [90, 56],
    ]);
  });

  it.each([
    [box(0, 0), box(400, 300)],
    [box(0, 0), box(-500, 120)],
    [box(0, 0), box(60, 90)],
    [box(0, 0, 900, 700), box(40, 80)],
    [box(700, 600), box(0, 0, 900, 700)],
  ])('has only right angles (%#)', (from, to) => {
    for (const lane of [0, 1, 2, 3]) {
      const points = corners(routeBetween(from, to, lane).path);
      for (const [index, [x, y]] of points.entries()) {
        const next = points[index + 1];
        if (next) expect(next[0] === x || next[1] === y).toBe(true);
      }
    }
  });

  it('is straight between two boxes in one row, with its label in the middle', () => {
    const { path, middle } = routeBetween(box(0, 0), box(400, 0));
    expect(new Set(corners(path).map(([, y]) => y))).toEqual(new Set([28]));
    expect(middle).toEqual({ x: 290, y: 28 });
  });

  it('goes around the boxes when there is one between them already', () => {
    const middles = [0, 1, 2, 3, 4].map((lane) => {
      const { middle } = routeBetween(box(0, 0), box(400, 0), lane);
      return `${String(middle.x)} ${String(middle.y)}`;
    });
    expect(new Set([...middles.slice(0, 3), middles[4]]).size).toBe(4);
  });

  it('starts at the inner edge of a frame when it leads into it', () => {
    const [start, goal] = ends(routeBetween(box(0, 0, 900, 700), box(100, 80)).path);
    expect(start).toEqual([0, 350]);
    expect(goal).toEqual([100, 108]);
  });

  it('ends in the middle of a junction', () => {
    const [start] = ends(
      routeBetween({ x: 95.5, y: 95.5, w: 9, h: 9 }, box(300, 60), 0, true).path,
    );
    expect(start).toEqual([100, 100]);
  });

  it('is the same line, stretch by stretch, with the rhythm of its dashes', () => {
    const { path, stretches } = routeBetween(box(0, 0), box(400, 300));
    const points = corners(path).filter(
      ([x, y], index, all) => index === 0 || x !== all[index - 1]?.[0] || y !== all[index - 1]?.[1],
    );
    expect(points.length).toBeGreaterThan(2);
    expect(stretches.map((stretch) => corners(stretch.path))).toEqual(
      points.slice(1).map((point, index) => [points[index], point]),
    );
    let length = 0;
    for (const { path: part, at } of stretches) {
      expect(at).toBe(length);
      const [from, to] = corners(part);
      length +=
        Math.abs((to?.[0] ?? 0) - (from?.[0] ?? 0)) + Math.abs((to?.[1] ?? 0) - (from?.[1] ?? 0));
    }
  });
});

describe('several lines between the same two boxes', () => {
  /** Of this many lines, where each one runs; `others` stand around. */
  function waysOf(count: number, from: Rect, to: Rect, ...others: readonly Rect[]) {
    const all = [from, to, ...others];
    const ids = all.map((_, index) => `box ${String(index)}`);
    const boxes = new Map(ids.map((id) => [id, { id, kind: 'box' } as SceneBox]));
    const onCanvas = new Map(all.map((rect, index) => [ids[index] ?? '', rect]));
    const lines = Array.from({ length: count }, (_, index) => {
      const ends = index % 2 === 0 ? { from: ids[0], to: ids[1] } : { from: ids[1], to: ids[0] };
      return { id: `line ${String(index)}`, ...ends } as SceneLine;
    });
    const structure = { boxes, lines } as unknown as Structure;
    const routes = routeLines(structure, { inFrame: onCanvas, onCanvas });
    const through = trespasses(structure, { inFrame: onCanvas, onCanvas }, routes, CLEARANCE);
    expect(through).toEqual([]);
    return [...routes.values()].map(({ path }) => piecesOf(cornersOf(path)));
  }
  /** How much of two lines runs next to each other, closer than lines may be to a box. */
  const shared = (one: readonly Rect[], other: readonly Rect[]): number =>
    one.reduce(
      (sum, a) =>
        other.reduce((most, b) => {
          const isAcross = a.w > 0 && b.w > 0 && Math.abs(a.y - b.y) < CLEARANCE;
          const isDown = a.h > 0 && b.h > 0 && Math.abs(a.x - b.x) < CLEARANCE;
          const along = isAcross ? ('x' as const) : ('y' as const);
          const size = isAcross ? ('w' as const) : ('h' as const);
          const start = Math.max(a[along], b[along]);
          const end = Math.min(a[along] + a[size], b[along] + b[size]);
          return isAcross || isDown ? most + Math.max(0, end - start) : most;
        }, sum),
      0,
    );

  it.each([
    ['in one row', box(0, 0), box(480, 0), []],
    ['one above the other', box(0, 0), box(0, 320), []],
    ['with a box between them', box(0, 0), box(640, 0), [box(320, -40, 120, 160)]],
    ['with boxes all around', box(0, 0), box(640, 40), [box(320, 0), box(320, 80), box(0, 120)]],
  ])('run beside each other, %s', (_, from, to, others) => {
    const ways = waysOf(4, from, to, ...others);
    for (const [index, way] of ways.entries()) {
      for (const other of ways.slice(index + 1)) expect(shared(way, other)).toBe(0);
    }
  });

  it('begin like another one only when all four sides are taken', () => {
    const ways = waysOf(6, box(0, 0), box(480, 0), box(240, -16, 120, 88));
    for (const [index, way] of ways.entries()) {
      // Both ends, as far as a line runs straight at least.
      for (const other of ways.slice(index + 1)) {
        expect(shared(way, other)).toBeLessThanOrEqual(2 * CLEARANCE);
      }
    }
  });
});

describe('a line that is in the way of nothing', () => {
  it('leaves the name of its own junction free', () => {
    const point = { x: 95.5, y: 95.5, w: 9, h: 9 };
    const object = { id: 'junction', type: 'interface', key: 'IF-001', title: 'A long name' };
    const boxes = new Map<string, SceneBox>([
      ['junction', { id: 'junction', kind: 'junction', object } as unknown as SceneBox],
      ['box', { id: 'box', kind: 'box' } as SceneBox],
    ]);
    // Below the point and to its right: the direct way would turn in the middle of the name.
    const onCanvas = new Map([
      ['junction', point],
      ['box', box(240, 240)],
    ]);
    const structure = {
      boxes,
      lines: [{ id: 'leg', from: 'junction', to: 'box' } as SceneLine],
    } as unknown as Structure;
    const pathOf = () =>
      routeLines(structure, { inFrame: onCanvas, onCanvas }).get('leg')?.path ?? '';
    const name = withName(point, object);
    const text = { x: point.x + 9, y: point.y + 9, w: name.w - 9, h: name.h - 9 };
    expect(piecesOf(cornersOf(pathOf())).some((piece) => comesClose(piece, text, 0))).toBe(false);
  });
});
