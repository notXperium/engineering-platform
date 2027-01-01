// The way around what stands in between (docs/design.md, 9.4, "Ausweichen"): at
// right angles, with as few corners as possible, and then as short as possible.
// Only numbers in here: no boxes, no model, no library. "routes.ts" says what
// stands in the way of which line.
//
// How: a piece of a way can be pushed aside until it meets the edge of something
// or the height of an end. So only few places for a corner matter, and all ways
// with up to four corners are looked at, from the fewest corners on. That is
// nearly every line, and takes some microseconds; while a box is pulled, every
// frame needs hundreds. For more corners there is "way-grid.ts".

import type { Point, Rect } from './geometry.ts';
import type { LineStart } from './step-path.ts';
import { searchGrid } from './way-grid.ts';
import {
  ACROSS,
  costOf,
  numberAt,
  DOWN,
  otherAxis,
  PIXEL,
  pointOn,
  rayFrom,
  type Room,
  type Ray,
  type Stub,
} from './way-room.ts';

export interface Task {
  /** Where the line can leave its first box. Of equally good ones, the first counts. */
  readonly starts: readonly LineStart[];
  readonly goals: readonly LineStart[];
  /** How far it runs straight at both ends: at least this, and so far if nothing speaks against it. */
  readonly stub: Stub;
  /**
   * With more work than this in the room for ways with four corners and more, the
   * search is given up. Up to three corners, it is never much.
   */
  readonly most: number;
}

/**
 * The corners of the best way, with both ends; undefined if there is none, or if
 * it is too much work to find it. Of
 * ways that are equally good, always the same one is taken, by rules that only
 * look at the ways themselves: the sides in their order, then the first turn as
 * early as possible, and so on. So what stands far from it makes no difference.
 */
export function findWay(
  { starts, goals, stub, most }: Task,
  room: Room,
): readonly Point[] | undefined {
  const begin = room.work;
  const raysFrom = (ends: readonly LineStart[]) =>
    ends.flatMap((end, rank) => rayFrom(end, rank, stub, room) ?? []);
  const from = raysFrom(starts);
  const to = raysFrom(goals);
  if (from.length === 0 || to.length === 0) return undefined;
  const searches = [
    () => straight(from, to, room),
    () => withOneCorner(from, to),
    () => withTwoCorners(from, to, room),
    () => withMoreCorners(from, to, room, most, begin),
  ];
  for (let corners = Math.min(room.fewest, 3); corners < searches.length; corners++) {
    room.fewest = Math.max(room.fewest, corners);
    const way = searches[corners]?.();
    if (way) return straightened(way);
  }
  return undefined;
}

interface RayWithTurns {
  readonly ray: Ray;
  readonly turns: Turns;
}

function withMoreCorners(
  from: readonly Ray[],
  to: readonly Ray[],
  room: Room,
  most: number,
  begin: number,
): Way {
  const withTurns = (ray: Ray): RayWithTurns => ({ ray, turns: new Turns(ray, room) });
  const [starts, goals] = [from.map(withTurns), to.map(withTurns)];
  const near = room.fewest > 3 ? undefined : withThreeCorners(starts, goals);
  const left = most - room.hardWork;
  if (near || left <= 0) return near;
  const end = begin + left;
  let way: Way;
  if (room.fewest <= 4) {
    room.fewest = 4;
    way = withFourCorners(starts, goals, room, end);
  }
  if (!way && room.work <= end) {
    room.fewest = 5;
    way = searchGrid(from, to, room, end);
  }
  room.addWork(0, room.work - begin);
  return way;
}

function straight(from: readonly Ray[], to: readonly Ray[], room: Room): Way {
  let way: Way;
  let least = Infinity;
  for (const a of from) {
    for (const b of to) {
      if (a.axis !== b.axis || a.row !== b.row || a.step === b.step) continue;
      // Both lead towards each other.
      const length = (b.start - a.start) * a.step;
      const cost = length * PIXEL + a.rank + b.rank;
      if (length <= 0 || cost >= least) continue;
      const [near, far] = a.step === 1 ? [a.low, b.high] : [b.low, a.high];
      if (near > far || !room.isFree(a.axis, a.row, near, far)) continue;
      least = cost;
      way = [a.end, b.end];
    }
  }
  return way;
}
type Way = readonly Point[] | undefined;

const reaches = ({ low, high }: Ray, place: number): boolean => place >= low && place <= high;

/** From here on, a line has left its box as it should. */
const wantedOn = ({ start, step, wanted }: Ray): number => start + step * wanted;

const nearestOn = ({ step, low, high }: Ray): number => (step === 1 ? low : high);

/** What a way from one ray to the other costs if nothing is in between. */
function shortest(a: Ray, b: Ray): number {
  const along = a.axis === b.axis ? Math.abs(a.start - b.start) : Math.abs(a.start - b.row);
  const aside = a.axis === b.axis ? Math.abs(a.row - b.row) : Math.abs(a.row - b.start);
  return (along + aside) * PIXEL + a.rank + b.rank;
}

function withOneCorner(from: readonly Ray[], to: readonly Ray[]): Way {
  let way: Way;
  let least = Infinity;
  for (const a of from) {
    for (const b of to) {
      if (a.axis === b.axis || !reaches(a, b.row) || !reaches(b, a.row)) continue;
      const cost = costOf(a, b.row) + costOf(b, a.row);
      if (cost >= least) continue;
      least = cost;
      way = [a.end, pointOn(a.axis, b.row, a.row), b.end];
    }
  }
  return way;
}

/** Along both rays and, in between, from the one row to the other. */
function withTwoCorners(from: readonly Ray[], to: readonly Ray[], room: Room): Way {
  let way: Way;
  let least = Infinity;
  for (const a of from) {
    for (const b of to) {
      if (a.axis !== b.axis || a.row === b.row || shortest(a, b) >= least) continue;
      const [low, high] = [Math.max(a.low, b.low), Math.min(a.high, b.high)];
      if (low > high) continue;
      const between = otherAxis(a.axis);
      const across = Math.abs(a.row - b.row) * PIXEL;
      let first = Infinity;
      const turnAt = (place: number) => {
        if (place < low || place > high) return;
        const turning = costOf(a, place);
        const cost = turning + costOf(b, place) + across;
        // Of equally good places, the one closest to the start.
        if (cost > least || (cost === least && turning >= first)) return;
        if (!room.isFree(between, place, a.row, b.row)) return;
        least = cost;
        first = turning;
        way = [a.end, pointOn(a.axis, place, a.row), pointOn(a.axis, place, b.row), b.end];
      };
      turnAt(wantedOn(a));
      turnAt(wantedOn(b));
      turnAt(nearestOn(a));
      turnAt(nearestOn(b));
      for (const place of room.edges(a.axis)) turnAt(place);
    }
  }
  return way;
}

/**
 * The places on a ray at which it can be best to turn, the cheapest first: on
 * its way from the box, and at the end what is closer to the box than wanted.
 * Lists of numbers and no objects: hundreds of lines need them in one frame.
 */
class Turns {
  readonly places: number[] = [];
  readonly costs: number[] = [];
  readonly #ray: Ray;
  readonly #room: Room;
  /** How far the line gets from each turn to both sides; worked out only for some of them. */
  readonly #lows: number[] = [];
  readonly #highs: number[] = [];

  constructor(ray: Ray, room: Room) {
    this.#ray = ray;
    this.#room = room;
    const wanted = wantedOn(ray);
    const edges = room.edges(ray.axis);
    const { length } = edges;
    this.#add(wanted);
    for (let index = 0; index < length; index++) {
      const place = numberAt(edges, ray.step === 1 ? index : length - 1 - index);
      if ((place - wanted) * ray.step > 0) this.#add(place);
    }
    if (nearestOn(ray) !== wanted) this.#add(nearestOn(ray));
    for (let index = 0; index < length; index++) {
      const place = numberAt(edges, ray.step === 1 ? index : length - 1 - index);
      if ((place - wanted) * ray.step < 0) this.#add(place);
    }
  }

  #add(place: number): void {
    if (!reaches(this.#ray, place)) return;
    this.places.push(place);
    this.costs.push(costOf(this.#ray, place));
    this.#lows.push(Number.NaN);
    this.#highs.push(Number.NaN);
  }

  /** Whether the line gets from a turn to this row without meeting anything. */
  reaches(index: number, row: number): boolean {
    const { axis, row: own } = this.#ray;
    const isBack = row < own;
    const known = isBack ? this.#lows : this.#highs;
    let end = numberAt(known, index);
    if (Number.isNaN(end)) {
      const place = numberAt(this.places, index);
      end = isBack
        ? this.#room.lowest(otherAxis(axis), place, own)
        : this.#room.highest(otherAxis(axis), place, own);
      known[index] = end;
    }
    return isBack ? row >= end : row <= end;
  }
}

/** From a turn on the one ray and a turn on the other one, the two pieces in between meet. */
function withThreeCorners(from: readonly RayWithTurns[], to: readonly RayWithTurns[]): Way {
  let way: Way;
  let least = Infinity;
  for (const { ray: a, turns: firsts } of from) {
    for (const { ray: b, turns: lasts } of to) {
      if (a.axis === b.axis || shortest(a, b) >= least) continue;
      for (let one = 0; one < firsts.places.length; one++) {
        const first = numberAt(firsts.places, one);
        const begin = numberAt(firsts.costs, one);
        if (begin >= least) break;
        // Otherwise there would be a corner less, and the line would run back.
        if (first === b.row) continue;
        for (let other = 0; other < lasts.places.length; other++) {
          const last = numberAt(lasts.places, other);
          const turning = begin + numberAt(lasts.costs, other);
          if (turning >= least) break;
          const cost = turning + (Math.abs(last - a.row) + Math.abs(first - b.row)) * PIXEL;
          if (cost >= least || last === a.row) continue;
          if (!firsts.reaches(one, last) || !lasts.reaches(other, first)) continue;
          least = cost;
          way = [
            a.end,
            pointOn(a.axis, first, a.row),
            pointOn(a.axis, first, last),
            pointOn(a.axis, b.row, last),
            b.end,
          ];
        }
      }
    }
  }
  return way;
}

/** What it takes to look at one turn on each ray, compared with one thing in a room: measured. */
const PAIR_WORK = 50;

/** From both turns to a row that lies anywhere, and along it. */
function withFourCorners(
  from: readonly RayWithTurns[],
  to: readonly RayWithTurns[],
  room: Room,
  most: number,
): Way {
  let way: Way;
  let least = Infinity;
  /** Of turns that were looked at, since they were last counted. */
  let pairs = 0;
  const tryRow = (one: RayWithTurns, other: RayWithTurns, row: number, lowest: number) => {
    const [a, firsts] = [one.ray, one.turns];
    const [b, lasts] = [other.ray, other.turns];
    const aside = (Math.abs(row - a.row) + Math.abs(row - b.row)) * PIXEL;
    if (row === a.row || row === b.row || lowest + aside >= least) return;
    room.addWork(firsts.places.length + pairs * PAIR_WORK);
    pairs = 0;
    for (let start = 0; start < firsts.places.length; start++) {
      const first = numberAt(firsts.places, start);
      const begin = numberAt(firsts.costs, start) + aside;
      if (begin >= least) return;
      // The rest is never shorter than straight on.
      if (begin + Math.abs(first - b.start) * PIXEL + b.rank >= least) continue;
      if (!firsts.reaches(start, row)) continue;
      for (let end = 0; end < lasts.places.length; end++) {
        pairs++;
        const last = numberAt(lasts.places, end);
        const turning = begin + numberAt(lasts.costs, end);
        if (turning >= least) break;
        const cost = turning + Math.abs(first - last) * PIXEL;
        if (cost >= least || last === first || !lasts.reaches(end, row)) continue;
        if (!room.isFree(a.axis, row, first, last)) continue;
        least = cost;
        way = [
          a.end,
          pointOn(a.axis, first, a.row),
          pointOn(a.axis, first, row),
          pointOn(a.axis, last, row),
          pointOn(a.axis, last, b.row),
          b.end,
        ];
      }
    }
  };
  // Rows between the two ends first: with these, the way is not longer than it has to be.
  for (const isBetween of [true, false]) {
    for (const one of from) {
      for (const other of to) {
        const [a, b] = [one.ray, other.ray];
        if (a.axis !== b.axis || shortest(a, b) >= least) continue;
        const turning = (one.turns.costs[0] ?? Infinity) + (other.turns.costs[0] ?? Infinity);
        const lowest = Math.max(turning, Math.abs(a.start - b.start) * PIXEL + a.rank + b.rank);
        for (const row of room.edges(otherAxis(a.axis))) {
          if (room.work > most) return undefined;
          if ((row - a.row) * (row - b.row) < 0 === isBetween) tryRow(one, other, row, lowest);
        }
      }
    }
  }
  return way;
}

/** Without places at which nothing turns. */
export function straightened(points: readonly Point[]): readonly Point[] {
  const kept: Point[] = [];
  for (const { x, y } of points) {
    const [before, last] = [kept.at(-2), kept.at(-1)];
    if (last?.x === x && last.y === y) continue;
    const isStraight =
      before &&
      last &&
      ((before.x === last.x && last.x === x) || (before.y === last.y && last.y === y));
    if (isStraight) kept.pop();
    kept.push({ x, y });
  }
  return kept;
}

/**
 * A piece between two corners that turn into opposite directions can lie
 * anywhere between two boxes without a longer way. It lies in the middle.
 */
export function centered(
  points: readonly Point[],
  { wanted }: Stub,
  room: Room,
  /** Brings everything in this area into the room; false if it was all there. */
  look: (area: Rect) => boolean,
): readonly Point[] {
  const now = [...points];
  for (let index = 1; index + 2 < now.length; index++) {
    const [before, from, to, after] = [now[index - 1], now[index], now[index + 1], now[index + 2]];
    if (!before || !from || !to || !after) continue;
    const isDown = from.x === to.x;
    const along = isDown ? 'x' : 'y';
    const step = Math.sign(from[along] - before[along]);
    if (step !== Math.sign(after[along] - to[along])) continue;
    // A line leaves its boxes straight, and no closer to them than it does already.
    const keepOff = (other: Point) => step * Math.min(wanted, Math.abs(from[along] - other[along]));
    const start = before[along] + (index === 1 ? keepOff(before) : 0);
    const end = after[along] - (index + 3 === now.length ? keepOff(after) : 0);
    const axis = isDown ? ACROSS : DOWN;
    const rows = isDown ? ([from.y, to.y] as const) : ([from.x, to.x] as const);
    let low: number;
    let high: number;
    do {
      low = Math.max(Math.min(start, end), room.lowestBeside(axis, from[along], rows));
      high = Math.min(Math.max(start, end), room.highestBeside(axis, from[along], rows));
    } while (look(areaOf(isDown, low, high, rows)));
    const middle = Math.round((low + high) / 2);
    now[index] = isDown ? { x: middle, y: from.y } : { x: from.x, y: middle };
    now[index + 1] = isDown ? { x: middle, y: to.y } : { x: to.x, y: middle };
  }
  return now;
}

function areaOf(
  isDown: boolean,
  low: number,
  high: number,
  [first, second]: readonly [number, number],
): Rect {
  const [start, size] = [Math.min(first, second), Math.abs(first - second)];
  return isDown
    ? { x: low, y: start, w: high - low, h: size }
    : { x: start, y: low, w: size, h: high - low };
}
