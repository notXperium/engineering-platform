// Points, sizes and rectangles of the graph, in pixels of the drawing.

import { tokens } from '../tokens/values.ts';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly w: number;
  readonly h: number;
}

export interface Rect extends Point, Size {}

export const boxSize: Size = { w: tokens['graph.node.width'], h: tokens['graph.node.height'] };
export const layerNodeSize: Size = {
  w: tokens['graph.node.layer-width'],
  h: tokens['graph.node.layer-height'],
};
export const PADDING = tokens['graph.subsystem.padding'];
export const HEADER = tokens['graph.subsystem.header-height'];
export const GRID = tokens['graph.grid.step'];

export const snap = (value: number): number => Math.round(value / GRID) * GRID;
export const snapUp = (value: number): number => Math.ceil(value / GRID) * GRID;

export const plus = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
export const minus = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
export const isSamePoint = (a: Point, b: Point): boolean => a.x === b.x && a.y === b.y;
export const isSameRect = (a: Rect, b: Rect): boolean =>
  isSamePoint(a, b) && a.w === b.w && a.h === b.h;

export const centerOf = ({ x, y, w, h }: Rect): Point => ({ x: x + w / 2, y: y + h / 2 });

export function contains({ x, y, w, h }: Rect, point: Point): boolean {
  return point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h;
}

export const isInside = (inner: Rect, outer: Rect): boolean =>
  contains(outer, inner) && contains(outer, { x: inner.x + inner.w, y: inner.y + inner.h });

/** Bigger by this much on every side. */
export const grown = ({ x, y, w, h }: Rect, by: number): Rect => ({
  x: x - by,
  y: y - by,
  w: w + 2 * by,
  h: h + 2 * by,
});

/** Whether they come closer to each other than `gap`. */
export function areClose(a: Rect, b: Rect, gap: number): boolean {
  return (
    a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap
  );
}

/** The smallest rectangle around all of them. */
export function around(rects: readonly Rect[]): Rect | undefined {
  if (rects.length === 0) return undefined;
  const x = Math.min(...rects.map((rect) => rect.x));
  const y = Math.min(...rects.map((rect) => rect.y));
  return {
    x,
    y,
    w: Math.max(...rects.map((rect) => rect.x + rect.w)) - x,
    h: Math.max(...rects.map((rect) => rect.y + rect.h)) - y,
  };
}
