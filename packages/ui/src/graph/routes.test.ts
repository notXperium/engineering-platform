// Lines run at right angles from the middle of one side to the middle of
// another (docs/design.md, section 9.4).

import { describe, expect, it } from 'vitest';
import type { Rect } from './geometry.ts';
import { routeBetween } from './routes.ts';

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
