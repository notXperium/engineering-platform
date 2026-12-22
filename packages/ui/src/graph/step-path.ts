// The one place where the derivation of the graph uses React Flow: the way of a
// line at right angles. "routes.ts" knows only what stands here.

import { getSmoothStepPath, Position } from '@xyflow/react';
import type { Point } from './geometry.ts';

export type Side = 'left' | 'right' | 'top' | 'bottom';

/** An end of a line, and in which direction the line leaves the box there. */
export interface LineStart extends Point {
  readonly side: Side;
}

const positions: Readonly<Record<Side, Position>> = {
  left: Position.Left,
  right: Position.Right,
  top: Position.Top,
  bottom: Position.Bottom,
};

/** As SVG writes it, with sharp corners. `stub`: how far it runs straight at each end. */
export function stepPath(
  from: LineStart,
  to: LineStart,
  stub: number,
): { readonly path: string; readonly middle: Point } {
  const [path, x, y] = getSmoothStepPath({
    sourceX: Math.round(from.x),
    sourceY: Math.round(from.y),
    sourcePosition: positions[from.side],
    targetX: Math.round(to.x),
    targetY: Math.round(to.y),
    targetPosition: positions[to.side],
    borderRadius: 0,
    offset: stub,
  });
  // Without a radius the library still writes a curve at each corner, of no length.
  return {
    path: path.replaceAll(/Q[^LMQ]*/g, ''),
    middle: { x: Math.round(x), y: Math.round(y) },
  };
}
