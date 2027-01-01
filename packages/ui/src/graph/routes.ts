// The way of every line: at right angles, from the middle of one side to the
// middle of another (docs/design.md, section 9.4).

import { Blockers, CLEARANCE } from './blockers.ts';
import {
  areClose,
  centerOf,
  isSamePoint,
  isSameRect,
  minus,
  plus,
  type Point,
  type Rect,
} from './geometry.ts';
import {
  directWay,
  isSameList,
  MOST_WORK,
  movedWay,
  wayOf,
  type Ends,
  type FoundWay,
  type OwnBox,
  type Way,
} from './line-way.ts';
import type { Placement } from './placement.ts';
import type { SceneLine, Structure } from './structure.ts';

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

interface Memory {
  readonly structure: Structure;
  readonly placement: Placement;
  readonly all: readonly LineNow[];
  readonly blockers: Blockers;
  /** For every line whose way was looked for. */
  readonly made: ReadonlyMap<string, Made>;
  /** The same as it was before something came into its way that it has not been looked for since. */
  readonly stale: ReadonlyMap<string, Made>;
  readonly effort: number;
}

/** For the ways of a graph, what they were made from and what stood around them. */
const memory = new WeakMap<ReadonlyMap<string, Route>, Memory>();

/** Whether the way of every line was looked for; otherwise it takes another call. */
export const isComplete = (routes: ReadonlyMap<string, Route>): boolean =>
  (memory.get(routes)?.made.size ?? 0) === routes.size;

/** Whether some lines still run as they did before the last step of a gesture. */
export const isBehind = (routes: ReadonlyMap<string, Route>): boolean =>
  (memory.get(routes)?.stale.size ?? 0) > 0;

/** How much work the last call was: how many things were looked at, whatever the computer. */
export const effortOf = (routes: ReadonlyMap<string, Route>): number =>
  memory.get(routes)?.effort ?? 0;

export interface Limits {
  /** With so much work, a call ends. */
  readonly most?: number;
  /** In the middle of a gesture, every frame counts. */
  readonly isGesture?: boolean;
  /** With so much work, one line is given up. The same from call to call. */
  readonly mostForOne?: number;
}

/**
 * The ways of all lines. `before` is the last result: what has not changed since
 * then is not worked out again, and a line that runs as before keeps its object.
 * The ways are the same as without `before`.
 *
 * `most`: with so much work, it ends. Short lines come first, and those that
 * hang on something that has moved before them. The others run as before, or on
 * the direct way, until another call goes on with them.
 *
 * In the middle of a gesture, those that waited before it go on waiting. And a
 * line that only passes by what is pulled can follow one step later, if all of
 * them together would be too much for one frame.
 */
export function routeLines(
  structure: Structure,
  placement: Placement,
  before?: ReadonlyMap<string, Route>,
  { most = Infinity, isGesture = false, mostForOne = MOST_WORK }: Limits = {},
): ReadonlyMap<string, Route> {
  const { lines } = structure;
  const last = before && memory.get(before);
  const isNew = last?.structure !== structure || last.placement !== placement;
  const blockers = isNew ? new Blockers(structure, placement, last?.blockers) : last.blockers;
  const changes = last && blockers.changesSince(last.blockers);
  const all = isNew
    ? lines.flatMap((line, index) => readLine(line, index, structure, placement) ?? [])
    : last.all;
  const found = new Map<number, Route>();
  const allMade = new Map<string, Made>();
  const stale = new Map<string, Made>();
  const besideOf = ({ others }: LineNow): readonly Route[] =>
    others.length === 0 ? alone : others.flatMap((other) => found.get(other) ?? []);

  const isSame = (line: LineNow, made: Made): boolean =>
    changes !== undefined &&
    isSameRect(made.ends.from, line.ends.from) &&
    isSameRect(made.ends.to, line.ends.to) &&
    made.own[0] === blockers.get(line.from) &&
    made.own[1] === blockers.get(line.to) &&
    isSameList(made.beside, besideOf(line)) &&
    !concerns(changes, made.way);

  const open: LineNow[] = [];
  const isOpen = new Set<number>();
  for (const line of all) {
    const known = before?.get(line.id);
    const made = last?.made.get(line.id);
    if (known && made && !line.others.some((other) => isOpen.has(other)) && isSame(line, made)) {
      found.set(line.index, known);
      allMade.set(line.id, made);
    } else {
      open.push(line);
      isOpen.add(line.index);
    }
  }

  let effort = 0;
  /** Also of a line that still waits for its way. */
  const endsBefore =
    isNew && last ? new Map(last.all.map((line) => [line.id, line.ends])) : undefined;
  const isPulled = ({ id, ends }: LineNow): boolean => {
    const then = endsBefore?.get(id);
    return (
      then !== undefined && !(isSameRect(then.from, ends.from) && isSameRect(then.to, ends.to))
    );
  };
  if (most < Infinity) {
    const ranks = new Map(
      open.map((line) => [line, isPulled(line) ? line.length - FAR_AWAY : line.length]),
    );
    // Of lines between the same two boxes, the order stays.
    open.sort((a, b) => (ranks.get(a) ?? 0) - (ranks.get(b) ?? 0) || a.index - b.index);
  }
  for (const line of open) {
    const known = before?.get(line.id);
    const late = last?.stale.get(line.id);
    const made = last?.made.get(line.id) ?? late;
    const beside = besideOf(line);
    const isThere = known !== undefined && !isPulled(line);
    const isNext = isGesture && isThere && !late && effort > PASSING_AT_ONCE;
    if (effort > most || isNext || (isGesture && isThere && !made)) {
      if (made) stale.set(line.id, made);
      found.set(line.index, isThere ? known : routeOf(directWay(line.ends)));
      continue;
    }
    const own = [blockers.get(line.from), blockers.get(line.to)] as const;
    const now = makeWay(line, own, beside, blockers, made, mostForOne);
    effort += now.way.effort;
    allMade.set(line.id, now);
    found.set(line.index, known && isSameWay(known, now.way) ? known : routeOf(now.way));
  }

  const routes = new Map<string, Route>();
  for (const { id, index } of all) {
    const route = found.get(index);
    if (route) routes.set(id, route);
  }
  memory.set(routes, { structure, placement, all, blockers, made: allMade, stale, effort });
  return routes;
}

/** With less work than this, every line follows a gesture in the same frame: less than a millisecond. */
const PASSING_AT_ONCE = 300_000;

/** More than any line is long. */
const FAR_AWAY = 1e9;

interface LineNow {
  readonly id: string;
  /** Its place among all lines. */
  readonly index: number;
  readonly from: string;
  readonly to: string;
  readonly ends: Ends;
  /** The places of those before it between the same two boxes. */
  readonly others: readonly number[];
  /** From end to end, at right angles. */
  readonly length: number;
}

function readLine(
  { id, from, to }: SceneLine,
  index: number,
  { boxes, lines }: Structure,
  { onCanvas }: Placement,
): LineNow | undefined {
  const [start, goal] = [onCanvas.get(from), onCanvas.get(to)];
  if (!start || !goal) return undefined;
  const others = lanesOf(lines)[index] ?? none;
  const ends = {
    from: start,
    to: goal,
    isFromPoint: boxes.get(from)?.kind === 'junction',
    isToPoint: boxes.get(to)?.kind === 'junction',
    lane: others.length,
  };
  const [a, b] = [centerOf(start), centerOf(goal)];
  const length = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  return { id, index, from, to, ends, others, length };
}

function makeWay(
  { ends }: LineNow,
  own: readonly [OwnBox, OwnBox],
  beside: readonly Route[],
  blockers: Blockers,
  made: Made | undefined,
  most: number,
): Made {
  const by = made && beside.length + made.beside.length === 0 && movedBy(made.ends, ends);
  const along = by && movedWay(made.way, by, ends, own, blockers);
  if (along) return { ends, own, beside, way: along, again: made.again };

  // What moves is mostly not in the way any more. Left out, it need not be looked at the next time.
  const before = [...(made?.way.inTheWay ?? [])];
  const inTheWay = before.flatMap((one) => {
    const now = blockers.get(one.id);
    if (!now) return [];
    // For a line that is moved as a whole, it is what stands still that passes by.
    if (by) return isSameRect(now.rect, { ...one.rect, ...plus(one.rect, by) }) ? now : [];
    return now === one || made?.again.has(one.id) ? now : [];
  });
  const isPlaced =
    made !== undefined &&
    made.own[0] === own[0] &&
    made.own[1] === own[1] &&
    isSameRect(made.ends.from, ends.from) &&
    isSameRect(made.ends.to, ends.to) &&
    made.ends.lane === ends.lane &&
    isSameList(made.beside, beside);
  const points = beside.map((route) => route.points);
  const last = isPlaced ? made.way : undefined;
  const way = wayOf(ends, own, points, blockers, most, { inTheWay, last });
  const back = before.flatMap(({ id }) => {
    const now = blockers.get(id);
    return now && !before.includes(now) && way.inTheWay.has(now) ? id : [];
  });
  return { ends, own, beside, way, again: back.length > 0 ? new Set(back) : nothing };
}

/** How far both ends have moved together, if they have. */
function movedBy(before: Ends, now: Ends): Point | undefined {
  const by = minus(now.from, before.from);
  const isMoved = (rect: Rect, start: Rect) => isSameRect(rect, { ...start, ...plus(start, by) });
  const isWhole = Number.isInteger(by.x) && Number.isInteger(by.y) && (by.x !== 0 || by.y !== 0);
  return isWhole && isMoved(now.from, before.from) && isMoved(now.to, before.to) ? by : undefined;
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
