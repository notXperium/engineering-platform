// The way of every line: at right angles, from the middle of one side to the
// middle of another (docs/design.md, section 9.4).

import { Blockers, CLEARANCE } from './blockers.ts';
import { areClose, isSamePoint, isSameRect, type Point, type Rect } from './geometry.ts';
import { directWay, wayOf, type Ends, type FoundWay, type OwnBox, type Way } from './line-way.ts';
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
  /** Its corners, with both ends. */
  readonly points: readonly Point[];
  readonly middle: Point;
}

/** What the way of a line was made from, to see whether it still fits. */
interface Made {
  readonly ends: Ends;
  readonly own: readonly [OwnBox, OwnBox];
  readonly beside: readonly Route[];
  readonly way: FoundWay;
  /** Boxes that stood in the way again after they had moved: they will do so once more. */
  readonly again: ReadonlySet<string>;
}

/** For the ways of a graph, what they were made from and what stood around them. */
const memory = new WeakMap<
  ReadonlyMap<string, Route>,
  { readonly blockers: Blockers; readonly made: ReadonlyMap<string, Made> }
>();

/**
 * The ways of all lines. `before` is the last result: what has not changed since
 * then is not worked out again, and a line that runs as before keeps its object.
 * The ways are the same as without `before`.
 */
export function routeLines(
  structure: Structure,
  placement: Placement,
  before?: ReadonlyMap<string, Route>,
): ReadonlyMap<string, Route> {
  const { boxes, lines } = structure;
  const { onCanvas } = placement;
  const last = before && memory.get(before);
  const blockers = new Blockers(structure, placement, last?.blockers);
  const changes = last && blockers.changesSince(last.blockers);
  const routes = new Map<string, Route>();
  const allMade = new Map<string, Made>();
  const lanes = lanesOf(lines);
  for (const [index, { id, from, to }] of lines.entries()) {
    const [start, goal] = [onCanvas.get(from), onCanvas.get(to)];
    if (!start || !goal) continue;
    const others = lanes[index] ?? none;
    const beside =
      others.length === 0
        ? alone
        : others.flatMap((other) => routes.get(lines[other]?.id ?? '') ?? []);
    const own = [blockers.get(from), blockers.get(to)] as const;
    const known = before?.get(id);
    const made = last?.made.get(id);
    if (
      known &&
      made &&
      changes &&
      isSameRect(made.ends.from, start) &&
      isSameRect(made.ends.to, goal) &&
      isSameList(made.own, own) &&
      isSameList(made.beside, beside) &&
      !concerns(changes, made.way)
    ) {
      routes.set(id, known);
      allMade.set(id, made);
      continue;
    }
    const isPoint = (box: string) => boxes.get(box)?.kind === 'junction';
    const ends = {
      from: start,
      to: goal,
      isFromPoint: isPoint(from),
      isToPoint: isPoint(to),
      lane: others.length,
    };
    const points = beside.map((route) => route.points);
    // What moves is mostly not in the way any more. Left out, it need not be looked at the next time.
    const inTheWay = [...(made?.way.inTheWay ?? [])];
    const stayed = inTheWay.flatMap((one) => {
      const now = blockers.get(one.id);
      return now && (now === one || made?.again.has(one.id)) ? now : [];
    });
    const isPlaced = made && isSameRect(made.ends.from, start) && isSameRect(made.ends.to, goal);
    const way = wayOf(ends, own, points, blockers, {
      inTheWay: stayed,
      direct: isPlaced && made.ends.lane === ends.lane ? made.way.direct : undefined,
    });
    const back = inTheWay.filter((one) => {
      const now = blockers.get(one.id);
      return now !== one && now !== undefined && way.inTheWay.has(now);
    });
    allMade.set(id, {
      ends,
      own,
      beside,
      way,
      again: back.length > 0 ? new Set(back.map((one) => one.id)) : nothing,
    });
    routes.set(id, known && isSameWay(known, way) ? known : routeOf(way));
  }
  memory.set(routes, { blockers, made: allMade });
  return routes;
}

const isSameWay = (a: Way, b: Way): boolean =>
  a.points.length === b.points.length &&
  isSamePoint(a.middle, b.middle) &&
  a.points.every((point, index) => isSamePoint(point, b.points[index] ?? a.middle));

/** Whether something came into the way, or something that was in the way has moved. */
function concerns(
  { come, gone }: ReturnType<Blockers['changesSince']>,
  { inTheWay, areas, whole }: FoundWay,
): boolean {
  if (gone.size > 0) for (const blocker of inTheWay) if (gone.has(blocker)) return true;
  return come.some(
    ({ rect }) =>
      areClose(rect, whole, CLEARANCE) && areas.some((area) => areClose(rect, area, CLEARANCE)),
  );
}

/** For the same lines only once: while a box is pulled, only places change. */
const knownLanes = new WeakMap<Structure['lines'], readonly (readonly number[])[]>();
const none: readonly number[] = [];
const alone: readonly Route[] = [];
const nothing: ReadonlySet<string> = new Set();

/** For each line, the places of those before it between the same two boxes. */
function lanesOf(lines: Structure['lines']): readonly (readonly number[])[] {
  const before = knownLanes.get(lines);
  if (before) return before;
  const pairs = new Map<string, readonly number[]>();
  const lanes = lines.map(({ from, to }, index) => {
    const pair = from < to ? `${from} ${to}` : `${to} ${from}`;
    const others = pairs.get(pair) ?? none;
    pairs.set(pair, [...others, index]);
    return others;
  });
  knownLanes.set(lines, lanes);
  return lanes;
}

const isSameList = (a: readonly unknown[], b: readonly unknown[]): boolean =>
  a.length === b.length && a.every((entry, index) => entry === b[index]);

/** The direct way, as if there was nothing else. */
export function routeBetween(
  from: Rect,
  to: Rect,
  lane = 0,
  isFromPoint = false,
  isToPoint = false,
): Route {
  return routeOf(directWay({ from, to, isFromPoint, isToPoint, lane }));
}

function routeOf({ points, middle }: Way): Route {
  const [first, ...others] = points.map(({ x, y }) => `${String(x)},${String(y)}`);
  return {
    path: `M${first ?? ''}${others.map((point) => `L${point}`).join('')}`,
    points,
    stretches: stretchesOf(points),
    middle,
  };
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
