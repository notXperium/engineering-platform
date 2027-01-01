import { describe, expect, it } from 'vitest';
import type { Rect } from './geometry.ts';
import { createLabels, needOf, Obstacles, placeLabel } from './labels.ts';
import type { Placement } from './placement.ts';
import { routeBetween } from './routes.ts';
import type { SceneBox, Structure } from './structure.ts';

const box = (x: number, y: number, w = 180, h = 56): Rect => ({ x, y, w, h });
const LONG = needOf('I2S, MCLK GPIO0, BCLK GPIO26');

/** Boxes at these places, as far as a label is concerned. */
function around(...rects: readonly Rect[]) {
  const ids = rects.map((_, index) => `box ${String(index)}`);
  const boxes = new Map(ids.map((id) => [id, { id, kind: 'box' } as SceneBox]));
  const structure = { boxes } as unknown as Structure;
  const onCanvas = new Map(ids.map((id, index) => [id, rects[index] as Rect]));
  return { structure, placement: { onCanvas } as unknown as Placement };
}
function placed(from: Rect, to: Rect, others: readonly Rect[] = [], need = LONG) {
  const { structure, placement } = around(from, to, ...others);
  return placeLabel(routeBetween(from, to), need, new Obstacles(structure, placement));
}

describe('a label', () => {
  it('stands in the middle and is as wide as the design allows, if there is room', () => {
    expect(placed(box(0, 0), box(480, 0))).toEqual({ at: { x: 330, y: 28 }, room: 140 });
  });

  it('is no wider than what is free between two boxes', () => {
    // 124 between the two, as in the pattern, and a little distance on both sides.
    expect(placed(box(0, 0), box(304, 0))).toEqual({ at: { x: 242, y: 28 }, room: 116 });
  });

  it('is not there when only some letters would fit, unless the text is that short', () => {
    expect(placed(box(0, 0), box(220, 0))).toBeUndefined();
    expect(placed(box(0, 0), box(220, 0), [], needOf('I2S'))?.room).toBe(32);
    expect(placed(box(0, 0), box(0, 72))).toBeUndefined();
  });

  it('goes aside for a box that the line passes behind', () => {
    const between = box(300, 0, 100);
    const place = placed(box(0, 0), box(800, 0), [between]);
    // The middle of the line is at 490, to the right of that box.
    expect(place).toEqual({ at: { x: 490, y: 28 }, room: 140 });
    const inTheMiddle = placed(box(0, 0), box(800, 0), [box(440, 0, 100)]);
    expect(inTheMiddle?.room).toBe(140);
    const x = inTheMiddle?.at.x ?? 0;
    expect(x + 70 <= 440 || x - 70 >= 540).toBe(true);
  });

  it('is only as wide as there is room on both sides of a line from top to bottom', () => {
    expect(placed(box(0, 0), box(0, 160))).toEqual({ at: { x: 90, y: 108 }, room: 140 });
    // Something stands 40 to the right of the line.
    expect(placed(box(0, 0), box(0, 160), [box(130, 90, 180, 40)])?.room).toBe(72);
  });

  it('goes up or down on a line from top to bottom if something stands beside its middle', () => {
    // The line runs from 56 to 456; its middle is at 256.
    const place = placed(box(0, 0), box(0, 456), [box(100, 220, 180, 72)]);
    expect(place).toEqual({ at: { x: 90, y: 208 }, room: 140 });
    // Nowhere is enough room.
    expect(placed(box(0, 0), box(0, 456), [box(100, 56, 180, 400)])).toBeUndefined();
  });

  it('never lies below a box, wherever the boxes are', () => {
    const rects = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) =>
      box((index * 7919) % 900, (index * 104_729) % 700),
    );
    const { structure, placement } = around(...rects);
    const obstacles = new Obstacles(structure, placement);
    let seen = 0;
    for (const from of rects) {
      for (const to of rects) {
        if (from === to) continue;
        const place = placeLabel(routeBetween(from, to), LONG, obstacles);
        if (!place) continue;
        seen++;
        const { at, room } = place;
        expect(room).toBeLessThanOrEqual(140);
        const label = { x: at.x - room / 2, y: at.y - 8, w: room, h: 16 };
        expect(obstacles.near(label)).toEqual([]);
      }
    }
    expect(seen).toBeGreaterThan(10);
  });
});

describe('the labels of a graph', () => {
  it('stay the same objects while nothing about them changes', () => {
    const [from, to] = [box(0, 0), box(480, 0)];
    const route = routeBetween(from, to);
    const { structure, placement } = around(from, to);
    const first = createLabels(structure, placement, undefined);
    const place = first.placeOf('line', route, LONG);
    expect(first.placeOf('line', route, LONG)).toBe(place);
    const moved = around(from, to, box(900, 900));
    const second = createLabels(moved.structure, moved.placement, first.known);
    expect(second.placeOf('line', route, LONG)).toBe(place);
  });

  it('follow their line, also if somebody still asks for where the line was', () => {
    // While a component is drawn anew, its part of the store is read with what it knew before.
    const [before, after] = [
      routeBetween(box(0, 0), box(480, 0)),
      routeBetween(box(0, 400), box(480, 400)),
    ];
    const { structure, placement } = around(box(0, 400), box(480, 400));
    const labels = createLabels(structure, placement, undefined);
    labels.placeOf('line', before, LONG);
    const place = labels.placeOf('line', after, LONG);
    expect(place?.at).toEqual({ x: 330, y: 428 });
    // Whoever asks again gets the same object, so nothing is drawn for nothing.
    labels.placeOf('line', before, LONG);
    expect(labels.placeOf('line', after, LONG)).toBe(place);
  });

  it('look for another place when their text needs more room', () => {
    const [from, to] = [box(0, 0), box(220, 0)];
    const { structure, placement } = around(from, to);
    const labels = createLabels(structure, placement, undefined);
    expect(labels.placeOf('line', routeBetween(from, to), needOf('I2S'))).toBeDefined();
    const route = routeBetween(from, to);
    expect(labels.placeOf('line', route, needOf('I2S'))).toBeDefined();
    expect(labels.placeOf('line', route, LONG)).toBeUndefined();
  });
});
