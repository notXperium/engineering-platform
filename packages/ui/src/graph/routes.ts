// The way of every line: at right angles, from the middle of one side to the
// middle of another (docs/design.md, section 9.4).

import { getSmoothStepPath, Position } from '@xyflow/react';
import { tokens } from '../tokens/values.ts';
import { centerOf, contains, GRID, type Point, type Rect } from './geometry.ts';
import type { Placement } from './placement.ts';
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
  readonly middle: Point;
  /** What it was made from, to see whether it still fits. */
  readonly from: Rect;
  readonly to: Rect;
  readonly lane: number;
}

/** An end of a line, and in which direction the line leaves the box there. */
interface Start extends Point {
  readonly side: Position;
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
  const lanes = new Map<string, number>();
  for (const { id, from, to } of lines) {
    const [start, goal] = [onCanvas.get(from), onCanvas.get(to)];
    if (!start || !goal) continue;
    const pair = from < to ? `${from} ${to}` : `${to} ${from}`;
    const lane = lanes.get(pair) ?? 0;
    lanes.set(pair, lane + 1);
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
  const [path, x, y] = getSmoothStepPath({
    sourceX: Math.round(a.x),
    sourceY: Math.round(a.y),
    sourcePosition: a.side,
    targetX: Math.round(b.x),
    targetY: Math.round(b.y),
    targetPosition: b.side,
    borderRadius: 0,
    offset: STUB + Math.floor(lane / 3) * LANE,
  });
  // Without a radius the library still writes a curve at each corner, of no length.
  const straight = path.replaceAll(/Q[^LMQ]*/g, '');
  return {
    path: straight,
    stretches: stretchesOf(straight),
    middle: { x: Math.round(x), y: Math.round(y) },
    from,
    to,
    lane,
  };
}

function stretchesOf(path: string): readonly Stretch[] {
  const numbers = (path.match(/-?[\d.]+/g) ?? []).map(Number);
  const stretches: Stretch[] = [];
  let length = 0;
  for (let index = 2; index + 1 < numbers.length; index += 2) {
    const [x = 0, y = 0, toX = 0, toY = 0] = numbers.slice(index - 2, index + 2);
    if (x === toX && y === toY) continue;
    const path = `M${String(x)},${String(y)}L${String(toX)},${String(toY)}`;
    stretches.push({ path, at: length });
    length += Math.abs(toX - x) + Math.abs(toY - y);
  }
  return stretches;
}

/**
 * The sides that face each other. A second and a third line between the same
 * boxes go around them, so that none lies on top of another.
 */
function sidesOf(from: Rect, to: Rect, lane: number): readonly [Start, Start] {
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
      ? [Position.Top, Position.Bottom][around - 1]
      : [Position.Right, Position.Left][around - 1];
    if (side) return [at(from, side), at(to, side)];
  }
  const isForward = isAcross ? to.x >= from.x : to.y >= from.y;
  const [first, second] = isAcross
    ? [Position.Right, Position.Left]
    : [Position.Bottom, Position.Top];
  return isForward ? [at(from, first), at(to, second)] : [at(from, second), at(to, first)];
}

const isInside = (inner: Rect, outer: Rect): boolean =>
  contains(outer, inner) && contains(outer, { x: inner.x + inner.w, y: inner.y + inner.h });

/** From the inner edge of a frame to a box in it, on the shorter way. */
function throughFrame(frame: Rect, box: Rect): readonly [Start, Start] {
  const toTheRight = frame.x + frame.w - box.x - box.w;
  const isLeft = box.x - frame.x <= toTheRight;
  const side = isLeft ? Position.Left : Position.Right;
  return [{ ...at(frame, side), side: isLeft ? Position.Right : Position.Left }, at(box, side)];
}

function at(rect: Rect, side: Position): Start {
  const { x, y } = centerOf(rect);
  switch (side) {
    case Position.Top:
      return { x, y: rect.y, side };
    case Position.Bottom:
      return { x, y: rect.y + rect.h, side };
    case Position.Left:
      return { x: rect.x, y, side };
    case Position.Right:
      return { x: rect.x + rect.w, y, side };
  }
}
