// For tests: looks at the lines as they are drawn, against docs/design.md, 9.4,
// "Ausweichen". It works everything out on its own, from every line and every
// box, and uses nothing of what finds the ways.

import { tokens } from '../tokens/values.ts';
import { centerOf, contains, HEADER, type Point, type Rect } from './geometry.ts';
import { withName } from './labels.ts';
import type { Placement } from './placement.ts';
import type { Route } from './routes.ts';
import type { Structure } from './structure.ts';

/** The corners of a path that consists of straight pieces only, with both ends. */
export function cornersOf(path: string): readonly Point[] {
  if (/[^ML\d\s.,-]/.test(path)) throw new Error(`Not only straight pieces: ${path}`);
  return [...path.matchAll(/[ML]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g)].map(([, x, y]) => ({
    x: Number(x),
    y: Number(y),
  }));
}

/** The straight pieces of a path, each as a rectangle without an inside. */
export function piecesOf(points: readonly Point[]): readonly Rect[] {
  return points.slice(1).map((to, index) => {
    const from = points[index] ?? to;
    return {
      x: Math.min(from.x, to.x),
      y: Math.min(from.y, to.y),
      w: Math.abs(to.x - from.x),
      h: Math.abs(to.y - from.y),
    };
  });
}

/** Whether a piece comes closer to a box than `gap`; right at that distance is allowed. */
export const comesClose = (piece: Rect, box: Rect, gap: number): boolean =>
  piece.x < box.x + box.w + gap &&
  piece.x + piece.w > box.x - gap &&
  piece.y < box.y + box.h + gap &&
  piece.y + piece.h > box.y - gap;

/** "UART: ESP32 module" and the like would be nicer, but ids are what every box has. */
export interface Trespass {
  readonly line: string;
  readonly box: string;
}

/**
 * Every line with every box that it does not connect and comes closer to than
 * `gap`. 0: that it runs through.
 */
export function trespasses(
  { boxes, lines }: Structure,
  { onCanvas }: Placement,
  routes: ReadonlyMap<string, Route>,
  gap: number,
): readonly Trespass[] {
  const found: Trespass[] = [];
  for (const { id, from, to } of lines) {
    const route = routes.get(id);
    const ends = [from, to].flatMap((end) => onCanvas.get(end) ?? []);
    if (!route) continue;
    const pieces = piecesOf(cornersOf(route.path));
    for (const box of boxes.values()) {
      const place = onCanvas.get(box.id);
      if (!place || box.id === from || box.id === to || box.kind === 'open-end') continue;
      // It may cross a subsystem in which one of its ends lies.
      if (box.kind === 'frame' && ends.some((end) => contains(place, centerOf(end)))) continue;
      const taken = box.kind === 'junction' ? withName(place, box.object) : place;
      if (pieces.some((piece) => comesClose(piece, taken, gap)))
        found.push({ line: id, box: box.id });
    }
  }
  return found;
}

export const CLEARANCE = tokens['graph.edge.clearance'];

/** Every line that runs along inside of the header of a subsystem, through its title. Crossing it is allowed. */
export function alongHeaders(
  { boxes, lines }: Structure,
  { onCanvas }: Placement,
  routes: ReadonlyMap<string, Route>,
): readonly Trespass[] {
  const frames = [...boxes.values()].filter(({ kind }) => kind === 'frame');
  return lines.flatMap(({ id }) => {
    const across = piecesOf(cornersOf(routes.get(id)?.path ?? '')).filter(({ w }) => w > 0);
    return frames.flatMap((box) => {
      const place = onCanvas.get(box.id);
      const header = place && { ...place, h: HEADER };
      return header && across.some((piece) => comesClose(piece, header, 0))
        ? { line: id, box: box.id }
        : [];
    });
  });
}
