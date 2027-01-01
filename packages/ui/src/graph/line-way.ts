// The way of one line from box to box: the direct one if it is free, otherwise
// the best one around everything that stands in it (docs/design.md, 9.4).

import { tokens } from '../tokens/values.ts';
import { BELOW_HEADER, CLEARANCE, onPixels, type Blocker, type Blockers } from './blockers.ts';
import { centered, findWay, straightened, type Task } from './detour.ts';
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
  /**
   * Where the line runs or could run just as well. What comes in here is in the way.
   * If it was a hard search, also where the line was tried before: then it would
   * be the same search again, with the same work.
   */
  readonly areas: readonly Rect[];
  /** Around all of them. */
  readonly whole: Rect;
  /** The direct way, whether it is this one or not. */
  readonly direct: DirectWay;
  /** How much work it was to find it now, see `Room`. */
  readonly effort: number;
  /** The course of a hard search, to skip what would be the same again. */
  readonly rounds: readonly Round[] | undefined;
}

/** One look at a room: what was found in it, and what that way met. */
interface Round {
  /** undefined: there was none, or it was too much work. */
  readonly way: readonly Point[] | undefined;
  /** What came into the room before this round. */
  readonly brought: readonly Blocker[];
  /** All the work in this room up to now, and the part of it for many corners. */
  readonly work: number;
  readonly hardWork: number;
  readonly fewest: number;
}

/** What is known from a moment ago. It makes the search faster, not different. */
export interface Known {
  /** Boxes that were in the way and can still be. */
  readonly inTheWay: readonly Blocker[];
  /** The last way between the same ends, beside the same lines. */
  readonly last: FoundWay | undefined;
}

export interface DirectWay extends Way {
  /** The sides from which it starts. */
  readonly sides: readonly [Side, Side];
}

/** How far a line runs straight before it turns. */
const STUB = tokens['space.6'];
const STUBS = { least: CLEARANCE, wanted: STUB };
const LANE = 2 * GRID;
/** A direct way never needs more. */
const DIRECT_CORNERS = 2;
/**
 * After so much work for many corners (see `Room`), one line is given up and
 * takes the direct way. The line alone has then taken one or two frames, 15 to 30
 * milliseconds, however many boxes there are. Without a limit, one across rows
 * of 400 boxes can take two seconds.
 */
export const MOST_WORK = 30_000_000;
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
 * pulled it begins with what was in the way a moment ago. Mostly nothing has to
 * be added to it.
 *
 * But a hard search, for four corners and more, can be given up, and how much
 * work it is does depend on where it begins. So it always begins with nothing and
 * goes the same course; only rounds that are the same again are spared, and their
 * work counts as if it was done. None of the ways that are tried is worse than
 * the last one. So, with up to three corners in the end, no search is hard.
 */
export function wayOf(
  ends: Ends,
  own: readonly [OwnBox, OwnBox],
  /** The ways of the lines before it between the same two boxes. */
  beside: readonly (readonly Point[])[],
  blockers: Blockers,
  /** With more work than this for many corners, it is given up. */
  most: number,
  known?: Known,
): FoundWay {
  const search = new Search(ends, own, beside, blockers, known?.last?.direct);
  const rounds = known?.last?.rounds;
  // With nothing to begin with, it is the same course anyway.
  const begin = known && !rounds ? known.inTheWay : [];
  return (
    (begin.length > 0 ? search.easyWay(begin) : undefined) ?? search.hardWay(most, rounds ?? [])
  );
}

class Search {
  readonly #ends: Ends;
  readonly #own: readonly [OwnBox, OwnBox];
  readonly #beside: readonly (readonly Point[])[];
  readonly #blockers: Blockers;
  readonly #direct: DirectWay;
  readonly #field: OwnField;
  readonly #centers: readonly Point[];
  #inTheWay = new Set<Blocker>();
  #effort = LEAST_WORK;

  constructor(
    ends: Ends,
    own: readonly [OwnBox, OwnBox],
    beside: readonly (readonly Point[])[],
    blockers: Blockers,
    direct = directWay(ends),
  ) {
    this.#ends = ends;
    this.#own = own;
    this.#beside = beside;
    this.#blockers = blockers;
    this.#direct = direct;
    this.#field = ownField(ends, own);
    this.#centers = [centerOf(ends.from), centerOf(ends.to)];
  }

  /** The best way if it has up to three corners, from whatever this begins with. */
  easyWay(begin: readonly Blocker[]): FoundWay | undefined {
    const direct = this.#direct;
    for (const one of begin) if (!this.#isOwn(one)) this.#inTheWay.add(one);
    if (!this.#isBlocked() && !this.#isMet(direct.points)) {
      const next = this.#newOn(direct.points);
      if (next.length === 0) {
        return this.#free();
      }
      for (const one of next) this.#inTheWay.add(one);
    }
    const room = this.#roomBeside(0);
    this.#bring(room, this.#inTheWay);
    const task = this.#task(0);
    for (;;) {
      const way = findWay(task, room);
      if (!way) {
        this.#effort += room.work;
        return undefined;
      }
      const more = this.#newOn(way);
      this.#bring(room, more);
      if (more.length === 0) return this.#finished(way, room, piecesOf(way), undefined);
    }
  }

  /**
   * The best way with any number of corners, always on the same course. If it
   * turns out to have up to three, nothing depends on that course.
   */
  hardWay(most: number, last: readonly Round[]): FoundWay {
    const direct = this.#direct;
    this.#inTheWay = new Set();
    const areas: Rect[] = [];
    const rounds: Round[] = [];
    let brought: readonly Blocker[] = [];
    if (!this.#isBlocked()) {
      areas.push(...piecesOf(direct.points));
      brought = this.#newOn(direct.points);
      if (brought.length === 0) return this.#free();
    }
    const task = this.#task(most);
    let isSame = true;
    let hardWork = 0;
    // If there is no way beside the other lines, it may begin like one of them, and then lie on them.
    for (const shared of this.#beside.length > 0 ? [0, CLEARANCE, Infinity] : [0]) {
      const room = this.#roomBeside(shared);
      room.addWork(0, hardWork);
      this.#bring(room, this.#inTheWay);
      for (;;) {
        this.#bring(room, brought);
        const before = last[rounds.length];
        isSame &&= before !== undefined && isSameList(before.brought, brought);
        let way: readonly Point[] | undefined;
        if (before && isSame) {
          way = before.way;
          this.#effort -= before.work - room.work;
          room.addWork(before.work - room.work, before.hardWork - room.hardWork);
          room.fewest = before.fewest;
        } else way = findWay(task, room);
        rounds.push({
          way,
          brought,
          work: room.work,
          hardWork: room.hardWork,
          fewest: room.fewest,
        });
        brought = [];
        if (!way) break;
        areas.push(...piecesOf(way));
        brought = this.#newOn(way);
        if (brought.length > 0) continue;
        return room.hardWork === 0
          ? this.#finished(way, room, piecesOf(way), undefined)
          : this.#finished(way, room, areas, rounds);
      }
      hardWork = room.hardWork;
      this.#effort += room.work;
    }
    return foundWay(direct, direct, this.#inTheWay, areas, this.#effort, rounds);
  }

  /** The direct way, if nothing is in it. */
  #free(): FoundWay {
    const direct = this.#direct;
    return foundWay(direct, direct, new Set(), piecesOf(direct.points), this.#effort);
  }

  #finished(
    way: readonly Point[],
    room: Room,
    areas: readonly Rect[],
    rounds: readonly Round[] | undefined,
  ): FoundWay {
    const all = [...areas];
    const points = centered(way, STUBS, room, (area) => {
      const around = this.#blockers.near([area], CLEARANCE).filter((one) => {
        if (this.#isOwn(one) || this.#inTheWay.has(one)) return false;
        return !this.#mayCross(one) || !isInFreePart(area, one.rect);
      });
      this.#bring(room, around);
      if (around.length === 0) all.push(area);
      return around.length > 0;
    });
    this.#effort += room.work;
    const middle = middleOf(points);
    return foundWay({ points, middle }, this.#direct, this.#inTheWay, all, this.#effort, rounds);
  }

  #task(most: number): Task {
    const { from, to, isFromPoint, isToPoint } = this.#ends;
    const { sides } = this.#direct;
    return {
      starts: startsAt(from, isFromPoint, sides[0], isInside(to, from)),
      goals: startsAt(to, isToPoint, sides[1], isInside(from, to)),
      stub: STUBS,
      most,
    };
  }

  #roomBeside(shared: number): Room {
    const room = new Room(this.#field.blocks);
    for (const other of this.#beside) {
      for (const strip of stripsAlong(other, shared)) room.strip(strip);
    }
    return room;
  }

  #bring(room: Room, more: Iterable<Blocker>): void {
    for (const one of more) {
      this.#inTheWay.add(one);
      if (!this.#mayCross(one)) room.block(one.kept);
      else for (const edge of one.edges) room.strip(edge);
    }
  }

  #isOwn(one: Blocker): boolean {
    return one === this.#own[0] || one === this.#own[1];
  }

  #mayCross({ isFrame, rect }: Blocker): boolean {
    return isFrame && this.#centers.some((center) => contains(rect, center));
  }

  /** Whether the direct way is none, whatever else there is. */
  #isBlocked(): boolean {
    const { points } = this.#direct;
    return (
      // Close to each other, it runs in a loop.
      points.length - 2 > DIRECT_CORNERS ||
      this.#beside.some((other) => runsAlong(points, stripsAlong(other, 0))) ||
      this.#field.solid.some((rect) => comesNear(points, rect, 0))
    );
  }

  /** Whether something that is known to be in the way is in this one. */
  #isMet(way: readonly Point[]): boolean {
    for (const one of this.#inTheWay) {
      if (this.#mayCross(one) ? runsAlong(way, one.edges) : comesNear(way, one.rect, CLEARANCE)) {
        return true;
      }
    }
    return false;
  }

  /** What else is in this way. */
  #newOn(way: readonly Point[]): readonly Blocker[] {
    const near = this.#blockers.near(piecesOf(way), CLEARANCE);
    return near.filter((one) => {
      if (this.#isOwn(one) || this.#inTheWay.has(one)) return false;
      if (this.#mayCross(one)) return runsAlong(way, one.edges);
      // Whatever lies in a box that is in the way is out of the way with it.
      const { within } = one;
      return !within || this.#isOwn(within) || this.#mayCross(within) || !near.includes(within);
    });
  }
}

/** What a line costs at least, compared with looking at one box in a room. Just to move it costs less. */
const LEAST_WORK = 10_000;
const MOVING_WORK = 2000;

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
  return foundWay(moved(way), direct, inTheWay, areas, MOVING_WORK);
}

function foundWay(
  { points, middle }: Way,
  direct: DirectWay,
  inTheWay: ReadonlySet<Blocker>,
  areas: readonly Rect[],
  effort: number,
  rounds?: readonly Round[],
): FoundWay {
  const whole = around(areas) ?? { x: 0, y: 0, w: 0, h: 0 };
  return { points, middle, direct, inTheWay, areas, whole, effort, rounds };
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

export const isSameList = (a: readonly unknown[], b: readonly unknown[]): boolean =>
  a.length === b.length && a.every((entry, index) => entry === b[index]);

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
