// The way of one line from box to box: the direct one if it is free, otherwise
// the best one around everything that stands in it (docs/design.md, 9.4).

import { tokens } from '../tokens/values.ts';
import { BELOW_HEADER, CLEARANCE, onPixels, type Blocker, type Blockers } from './blockers.ts';
import { centered, findWay, straightened } from './detour.ts';
import {
  around,
  centerOf,
  contains,
  GRID,
  grown,
  isInside,
  isSameRect,
  plus,
  type Point,
  type Rect,
} from './geometry.ts';
import { stepPath, type LineStart, type Side } from './step-path.ts';
import { Room, type Strip } from './way-room.ts';

export interface Ends {
  readonly from: Rect;
  readonly to: Rect;
  /** An end that is a point: lines lead to its middle. */
  readonly isFromPoint: boolean;
  readonly isToPoint: boolean;
  /** How many others there are before it between the same two boxes. */
  readonly lane: number;
}

export interface Way {
  /** Its corners, with both ends. */
  readonly points: readonly Point[];
  readonly middle: Point;
}

/** A way, and everything that it depends on besides its two boxes. */
export interface FoundWay extends Way {
  /** What stood in the way: if none of this changes, no better way can come up. */
  readonly inTheWay: ReadonlySet<Blocker>;
  /** Where the line runs or could run just as well. What comes in here is in the way. */
  readonly areas: readonly Rect[];
  /** Around all of them. */
  readonly whole: Rect;
  /** The direct way, whether it is this one or not. */
  readonly direct: DirectWay;
  /** How much work it was to find it, see `Room`. */
  readonly effort: number;
}

export interface DirectWay extends Way {
  /** The sides from which it starts. */
  readonly sides: readonly [Side, Side];
}

/** What is known from a moment ago. It makes the search faster, not different. */
export interface Known {
  /** Boxes that were in the way and can still be. */
  readonly inTheWay: readonly Blocker[];
  /** If both ends are where they were. */
  readonly direct: DirectWay | undefined;
}

/** How far a line runs straight before it turns. */
const STUB = tokens['space.6'];
const LANE = 2 * GRID;
/** A direct way never needs more. */
const DIRECT_CORNERS = 2;
/**
 * After so much work (see `Room`), one line is given up and takes the direct
 * way: some 5 milliseconds, more in the biggest graphs. With 2,000 boxes, no line
 * needs as much; without a limit, one across 5,000 boxes can take 100 milliseconds.
 */
const MOST_WORK = 1_000_000;
/** The legs of a junction keep this away from its name, which stands close to the point. */
const NAME_GAP = tokens['space.2'];

/** As if there was nothing else. */
export function directWay({ from, to, isFromPoint, isToPoint, lane }: Ends): DirectWay {
  const [start, goal] = sidesOf(from, to, lane);
  const a = isFromPoint ? { ...start, ...centerOf(from) } : start;
  const b = isToPoint ? { ...goal, ...centerOf(to) } : goal;
  const { path, middle } = stepPath(a, b, STUB + Math.floor(lane / 3) * LANE);
  return { points: straightened(pointsOf(path)), middle, sides: [a.side, b.side] };
}

/** A box at an end of a line; a ring at an open end is none. */
export type OwnBox = Blocker | undefined;

/**
 * The direct way if it is free. Otherwise the best way around everything that
 * stands in it; if something else stands in that one, around this as well, and
 * so on. As every way is the best one around only a part of all boxes, the
 * first one that is free is the best one of all.
 *
 * So it makes no difference with which part this begins, and while a box is
 * pulled it begins with `known`, what was in the way a moment ago. Mostly
 * nothing has to be added to it.
 */
export function wayOf(
  ends: Ends,
  own: readonly [OwnBox, OwnBox],
  /** The ways of the lines before it between the same two boxes. */
  beside: readonly (readonly Point[])[],
  blockers: Blockers,
  known?: Known,
): FoundWay {
  const direct = known?.direct ?? directWay(ends);
  const centers = [centerOf(ends.from), centerOf(ends.to)];
  const mayCross = ({ isFrame, rect }: Blocker) =>
    isFrame && centers.some((center) => contains(rect, center));
  const isMet = (some: Iterable<Blocker>, way: readonly Point[]) => {
    for (const one of some) {
      if (mayCross(one) ? runsAlong(way, one.edges) : comesNear(way, one.rect, CLEARANCE)) {
        return true;
      }
    }
    return false;
  };
  const inTheWay = new Set(known?.inTheWay.filter((one) => !own.includes(one)));
  let effort = LEAST_WORK;
  const isOwn = (one: Blocker) => one === own[0] || one === own[1];
  const newOn = (way: readonly Point[]): readonly Blocker[] => {
    const near = blockers.near(piecesOf(way), CLEARANCE);
    return near.filter((one) => {
      if (isOwn(one) || inTheWay.has(one)) return false;
      if (mayCross(one)) return runsAlong(way, one.edges);
      // Whatever lies in a box that is in the way is out of the way with it.
      const { within } = one;
      return !within || isOwn(within) || mayCross(within) || !near.includes(within);
    });
  };

  const { blocks, solid } = ownField(ends, own);
  const isBlocked =
    // Close to each other, it runs in a loop.
    direct.points.length - 2 > DIRECT_CORNERS ||
    beside.some((other) => runsAlong(direct.points, stripsAlong(other, 0))) ||
    solid.some((rect) => comesNear(direct.points, rect, 0)) ||
    isMet(inTheWay, direct.points);
  const next = isBlocked ? [] : newOn(direct.points);
  if (!isBlocked && next.length === 0) {
    return foundWay(direct, direct, new Set(), piecesOf(direct.points), effort);
  }
  for (const one of next) inTheWay.add(one);

  const task = {
    starts: startsAt(ends.from, ends.isFromPoint, direct.sides[0], isInside(ends.to, ends.from)),
    goals: startsAt(ends.to, ends.isToPoint, direct.sides[1], isInside(ends.from, ends.to)),
    stub: { least: CLEARANCE, wanted: STUB },
    most: MOST_WORK,
  };
  // If there is no way beside the other lines, it may begin like one of them, and then lie on them.
  for (const shared of beside.length > 0 ? [0, CLEARANCE, Infinity] : [0]) {
    const room = new Room(blocks);
    for (const other of beside) {
      for (const strip of stripsAlong(other, shared)) room.strip(strip);
    }
    const bring = (more: Iterable<Blocker>) => {
      for (const one of more) {
        inTheWay.add(one);
        if (!mayCross(one)) room.block(one.kept);
        else for (const edge of one.edges) room.strip(edge);
      }
    };
    bring(inTheWay);
    for (;;) {
      const way = findWay(task, room);
      if (!way) break;
      const more = newOn(way);
      bring(more);
      if (more.length > 0) continue;
      const areas = [...piecesOf(way)];
      const points = centered(way, task.stub, room, (area) => {
        const around = blockers.near([area], CLEARANCE).filter((one) => {
          if (isOwn(one) || inTheWay.has(one)) return false;
          return !mayCross(one) || !isInFreePart(area, one.rect);
        });
        bring(around);
        if (around.length === 0) areas.push(area);
        return around.length > 0;
      });
      effort += room.work;
      return foundWay({ points, middle: middleOf(points) }, direct, inTheWay, areas, effort);
    }
    effort += room.work;
  }
  return foundWay(direct, direct, inTheWay, [], effort);
}

/** What a line costs at least, compared with looking at one box in a room. */
const LEAST_WORK = 1500;

/** Inside of a frame, away from its edges and below its header. */
const isInFreePart = (area: Rect, frame: Rect): boolean =>
  isInside(grown(area, CLEARANCE), frame) && area.y >= frame.y + BELOW_HEADER;

/**
 * The same way somewhere else: both ends have moved by this much, and everything
 * that was in the way with them. undefined if something else is in the way there,
 * or if something has not come along.
 */
export function movedWay(
  way: FoundWay,
  by: Point,
  ends: Ends,
  own: readonly [OwnBox, OwnBox],
  blockers: Blockers,
): FoundWay | undefined {
  const inTheWay = new Set<Blocker>();
  const isAlong = (now: Blocker | undefined, before: Rect): now is Blocker =>
    now !== undefined && isSameRect(now.rect, { ...before, ...plus(before, by) });
  for (const { id, rect } of way.inTheWay) {
    const now = blockers.get(id);
    if (!isAlong(now, rect)) return undefined;
    inTheWay.add(now);
  }
  const areas = way.areas.map((area) => ({ ...area, ...plus(area, by) }));
  const centers = [centerOf(ends.from), centerOf(ends.to)];
  const isFree = blockers.near(areas, CLEARANCE).every((one) => {
    if (own.includes(one) || inTheWay.has(one)) return true;
    const mayCross = one.isFrame && centers.some((center) => contains(one.rect, center));
    return mayCross && areas.every((area) => isInFreePart(area, one.rect));
  });
  if (!isFree) return undefined;
  const moved = ({ points, middle }: Way) => ({
    points: points.map((point) => plus(point, by)),
    middle: plus(middle, by),
  });
  const direct = { ...moved(way.direct), sides: way.direct.sides };
  return foundWay(moved(way), direct, inTheWay, areas, LEAST_WORK);
}

function foundWay(
  { points, middle }: Way,
  direct: DirectWay,
  inTheWay: ReadonlySet<Blocker>,
  areas: readonly Rect[],
  effort: number,
): FoundWay {
  const whole = around(areas) ?? { x: 0, y: 0, w: 0, h: 0 };
  return { points, middle, direct, inTheWay, areas, whole, effort };
}

/** The straight pieces of a way, each as an area without an inside. */
const piecesOf = (way: readonly Point[]): readonly Rect[] =>
  way.slice(1).map((to, index) => {
    const from = way[index] ?? to;
    return {
      x: Math.min(from.x, to.x),
      y: Math.min(from.y, to.y),
      w: Math.abs(to.x - from.x),
      h: Math.abs(to.y - from.y),
    };
  });

/** Whether a way comes closer to it than `gap`. */
function comesNear(way: readonly Point[], { x, y, w, h }: Rect, gap: number): boolean {
  for (let index = 1; index < way.length; index++) {
    const [from, to] = [way[index - 1], way[index]];
    if (!from || !to) continue;
    if (
      Math.min(from.x, to.x) < x + w + gap &&
      Math.max(from.x, to.x) > x - gap &&
      Math.min(from.y, to.y) < y + h + gap &&
      Math.max(from.y, to.y) > y - gap
    ) {
      return true;
    }
  }
  return false;
}

/** What the two boxes of a line leave free. */
interface OwnField {
  /** For a new way: it keeps off them once it has left. */
  readonly blocks: readonly Rect[];
  /** For the direct way, which can lead through a narrow gap between the two. */
  readonly solid: readonly Rect[];
}

function ownField(
  { from, to, isFromPoint, isToPoint }: Ends,
  [first, second]: readonly [OwnBox, OwnBox],
): OwnField {
  const fieldAt = (place: Rect, other: Rect, isPoint: boolean, blocker: OwnBox) => {
    if (isPoint) {
      const name = blocker ? [onPixels(grown(nameBeside(place, blocker.rect), NAME_GAP))] : [];
      return { blocks: name, solid: name };
    }
    // From the edge of a frame to something in it, nothing leads outside.
    if (isInside(other, place)) return { blocks: outsideOf(place), solid: [] };
    return { blocks: [onPixels(grown(place, CLEARANCE))], solid: [place] };
  };
  const [a, b] = [fieldAt(from, to, isFromPoint, first), fieldAt(to, from, isToPoint, second)];
  return { blocks: [...a.blocks, ...b.blocks], solid: [...a.solid, ...b.solid] };
}

/** The name of a junction without its point. */
const nameBeside = ({ x, y, w, h }: Rect, whole: Rect): Rect => ({
  x: x + w,
  y: y + h,
  w: whole.x + whole.w - x - w,
  h: whole.y + whole.h - y - h,
});

const FAR = 1e6;

function outsideOf(frame: Rect): readonly Rect[] {
  const { x, w } = grown(frame, -CLEARANCE);
  const y = frame.y + BELOW_HEADER;
  const h = frame.y + frame.h - CLEARANCE - y;
  return [
    { x: x - FAR, y: y - FAR, w: FAR, h: h + 2 * FAR },
    { x: x + w, y: y - FAR, w: FAR, h: h + 2 * FAR },
    { x: x - FAR, y: y - FAR, w: w + 2 * FAR, h: FAR },
    { x: x - FAR, y: y + h, w: w + 2 * FAR, h: FAR },
  ];
}

/** Around another line, without this much at both of its ends. */
function stripsAlong(way: readonly Point[], trimmed: number): readonly Strip[] {
  return way.slice(1).flatMap((to, index): readonly Strip[] => {
    const from = way[index] ?? to;
    const isAcross = from.y === to.y;
    const [start, end] = isAcross ? [from.x, to.x] : [from.y, to.y];
    const step = Math.sign(end - start) * trimmed;
    const first = index === 0 ? start + step : start;
    const last = index === way.length - 2 ? end - step : end;
    if ((last - first) * (end - start) <= 0) return [];
    const at = isAcross ? from.y : from.x;
    const [low, high] = [Math.min(first, last), Math.max(first, last)];
    return [{ isAcross, from: low, to: high, above: at - CLEARANCE, below: at + CLEARANCE }];
  });
}

function runsAlong(way: readonly Point[], strips: readonly Strip[]): boolean {
  for (let index = 1; index < way.length; index++) {
    const [from, to] = [way[index - 1], way[index]];
    if (!from || !to) continue;
    const isAcross = from.y === to.y;
    const at = isAcross ? from.y : from.x;
    const low = isAcross ? Math.min(from.x, to.x) : Math.min(from.y, to.y);
    const high = isAcross ? Math.max(from.x, to.x) : Math.max(from.y, to.y);
    for (const strip of strips) {
      if (strip.isAcross !== isAcross || at <= strip.above || at >= strip.below) continue;
      if (low < strip.to && high > strip.from) return true;
    }
  }
  return false;
}

const sides: readonly Side[] = ['right', 'left', 'bottom', 'top'];
const across: Readonly<Record<Side, Side>> = {
  left: 'right',
  right: 'left',
  top: 'bottom',
  bottom: 'top',
};

/** The middle of every side, first the one that the direct way takes. */
function startsAt(
  rect: Rect,
  isPoint: boolean,
  direct: Side,
  isFromInside: boolean,
): readonly LineStart[] {
  return [direct, ...sides.filter((side) => side !== direct)].map((side) => {
    // At the inner edge of a frame, a line that leads to the right starts on the left.
    const { x, y } = isPoint ? centerOf(rect) : at(rect, isFromInside ? across[side] : side);
    return { x: Math.round(x), y: Math.round(y), side };
  });
}

/** Halfway from one end to the other. */
function middleOf(way: readonly Point[]): Point {
  const lengths = way.slice(1).map((to, index) => {
    const from = way[index] ?? to;
    return Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
  });
  let rest = lengths.reduce((sum, length) => sum + length, 0) / 2;
  for (const [index, length] of lengths.entries()) {
    const [from, to] = [way[index], way[index + 1]];
    if (!from || !to) break;
    if (rest <= length) {
      const share = length === 0 ? 0 : rest / length;
      return {
        x: Math.round(from.x + (to.x - from.x) * share),
        y: Math.round(from.y + (to.y - from.y) * share),
      };
    }
    rest -= length;
  }
  return way[0] ?? { x: 0, y: 0 };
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
