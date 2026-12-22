// The way of every line: at right angles, from the middle of one side to the
// middle of another (docs/design.md, section 9.4).

import { tokens } from '../tokens/values.ts';
import { centerOf, contains, GRID, type Point, type Rect } from './geometry.ts';
import type { Placement } from './placement.ts';
import { stepPath, type LineStart } from './step-path.ts';
import type { Structure } from './structure.ts';

/** One straight stretch of a route. */
export interface Stretch {
  readonly path: string;
  /** How far from the beginning of the route it starts, for the rhythm of the dashes. */
  readonly at: number;
}

export interface Route {
  /** As SVG writes it. */
  readonly path: string;
  /**
   * The same, stretch by stretch. A browser dashes a single straight line only
   * where it is on the screen, but a line with corners from end to end, and once
   * more for each tile of the picture. With 500 boxes, that took most of the time
   * of a frame.
   */
  readonly stretches: readonly Stretch[];
  /** Its corners, with both ends. */
  readonly points: readonly Point[];
  readonly middle: Point;
  /** What it was made from, to see whether it still fits. */
  readonly from: Rect;
  readonly to: Rect;
  readonly lane: number;
}

/** How far a line runs straight before it turns. */
const STUB = tokens['space.6'];
const LANE = 2 * GRID;

export function routeLines(
  { boxes, lines }: Structure,
  { onCanvas }: Placement,
  before?: ReadonlyMap<string, Route>,
): ReadonlyMap<string, Route> {
  const routes = new Map<string, Route>();
  const lanes = lanesOf(lines);
  for (const [index, { id, from, to }] of lines.entries()) {
    const [start, goal] = [onCanvas.get(from), onCanvas.get(to)];
    if (!start || !goal) continue;
    const lane = lanes[index] ?? 0;
    const known = before?.get(id);
    if (known?.from === start && known.to === goal && known.lane === lane) {
      routes.set(id, known);
      continue;
    }
    const isPoint = (box: string) => boxes.get(box)?.kind === 'junction';
    routes.set(id, routeBetween(start, goal, lane, isPoint(from), isPoint(to)));
  }
  return routes;
}

/** For the same lines only once: while a box is pulled, only places change. */
const knownLanes = new WeakMap<Structure['lines'], readonly number[]>();

/** For each line, how many others there are before it between the same two boxes. */
function lanesOf(lines: Structure['lines']): readonly number[] {
  const before = knownLanes.get(lines);
  if (before) return before;
  const counts = new Map<string, number>();
  const lanes = lines.map(({ from, to }) => {
    const pair = from < to ? `${from} ${to}` : `${to} ${from}`;
    const lane = counts.get(pair) ?? 0;
    counts.set(pair, lane + 1);
    return lane;
  });
  knownLanes.set(lines, lanes);
  return lanes;
}

export function routeBetween(
  from: Rect,
  to: Rect,
  lane = 0,
  isFromPoint = false,
  isToPoint = false,
): Route {
  const [start, goal] = sidesOf(from, to, lane);
  const a = isFromPoint ? { ...start, ...centerOf(from) } : start;
  const b = isToPoint ? { ...goal, ...centerOf(to) } : goal;
  const { path, middle } = stepPath(a, b, STUB + Math.floor(lane / 3) * LANE);
  const points = pointsOf(path);
  return {
    path,
    points,
    stretches: stretchesOf(points),
    middle,
    from,
    to,
    lane,
  };
}

/** The corners of a path that consists of straight lines only. */
function pointsOf(path: string): readonly Point[] {
  const numbers = (path.match(/-?[\d.]+/g) ?? []).map(Number);
  const points: Point[] = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    const [x = 0, y = 0] = numbers.slice(index, index + 2);
    const last = points.at(-1);
    if (last?.x !== x || last.y !== y) points.push({ x, y });
  }
  return points;
}

function stretchesOf(points: readonly Point[]): readonly Stretch[] {
  const stretches: Stretch[] = [];
  let length = 0;
  for (const [index, to] of points.entries()) {
    const from = points[index - 1];
    if (!from) continue;
    const path = `M${String(from.x)},${String(from.y)}L${String(to.x)},${String(to.y)}`;
    stretches.push({ path, at: length });
    length += Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
  }
  return stretches;
}

/**
 * The sides that face each other. A second and a third line between the same
 * boxes go around them, so that none lies on top of another.
 */
function sidesOf(from: Rect, to: Rect, lane: number): readonly [LineStart, LineStart] {
  if (isInside(to, from)) return throughFrame(from, to);
  if (isInside(from, to)) {
    const [outer, inner] = throughFrame(to, from);
    return [inner, outer];
  }
  const across = Math.max(to.x - from.x - from.w, from.x - to.x - to.w);
  const down = Math.max(to.y - from.y - from.h, from.y - to.y - to.h);
  const isAcross = across >= down;
  const around = lane % 3;
  if (around > 0) {
    const side = isAcross
      ? (['top', 'bottom'] as const)[around - 1]
      : (['right', 'left'] as const)[around - 1];
    if (side) return [at(from, side), at(to, side)];
  }
  const isForward = isAcross ? to.x >= from.x : to.y >= from.y;
  const [first, second] = isAcross ? (['right', 'left'] as const) : (['bottom', 'top'] as const);
  return isForward ? [at(from, first), at(to, second)] : [at(from, second), at(to, first)];
}

const isInside = (inner: Rect, outer: Rect): boolean =>
  contains(outer, inner) && contains(outer, { x: inner.x + inner.w, y: inner.y + inner.h });

/** From the inner edge of a frame to a box in it, on the shorter way. */
function throughFrame(frame: Rect, box: Rect): readonly [LineStart, LineStart] {
  const toTheRight = frame.x + frame.w - box.x - box.w;
  const isLeft = box.x - frame.x <= toTheRight;
  const side = isLeft ? 'left' : 'right';
  return [{ ...at(frame, side), side: isLeft ? 'right' : 'left' }, at(box, side)];
}

function at(rect: Rect, side: LineStart['side']): LineStart {
  const { x, y } = centerOf(rect);
  switch (side) {
    case 'top':
      return { x, y: rect.y, side };
    case 'bottom':
      return { x, y: rect.y + rect.h, side };
    case 'left':
      return { x: rect.x, y, side };
    case 'right':
      return { x: rect.x + rect.w, y, side };
  }
}
