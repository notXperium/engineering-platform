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
}

/**
 * The corners of the best way, with both ends; undefined if there is none. Of
 * ways that are equally good, always the same one is taken, by rules that only
 * look at the ways themselves: the sides in their order, then the first turn as
 * early as possible, and so on. So what stands far from it makes no difference.
 */
export function findWay({ starts, goals, stub }: Task, room: Room): readonly Point[] | undefined {
  const raysFrom = (ends: readonly LineStart[]) =>
    ends.flatMap((end, rank) => rayFrom(end, rank, stub, room) ?? []);
  const from = raysFrom(starts);
  const to = raysFrom(goals);
  if (from.length === 0 || to.length === 0) return undefined;
  const way =
    straight(from, to, room) ??
    withOneCorner(from, to) ??
    withTwoCorners(from, to, room) ??
    withMoreCorners(from, to, room);
  return way && straightened(way);
}

function withMoreCorners(from: readonly Ray[], to: readonly Ray[], room: Room): Way {
  const turns = new Map([...from, ...to].map((ray) => [ray, turnsOn(ray, room)]));
  return (
    withThreeCorners(from, to, turns) ??
    withFourCorners(from, to, room, turns) ??
    searchGrid(from, to, room)
  );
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

/** A turn on a ray. How far the line gets from there to both sides is asked for only few of them. */
class Turn {
  readonly place: number;
  readonly cost: number;
  readonly #ray: Ray;
  readonly #room: Room;
  #low: number | undefined;
  #high: number | undefined;

  constructor(ray: Ray, place: number, room: Room) {
    this.place = place;
    this.cost = costOf(ray, place);
    this.#ray = ray;
    this.#room = room;
  }

  /** Whether the line gets from here to this row without meeting anything. */
  reaches(row: number): boolean {
    const { axis, row: own } = this.#ray;
    if (row < own) {
      this.#low ??= this.#room.lowest(otherAxis(axis), this.place, own);
      return row >= this.#low;
    }
    this.#high ??= this.#room.highest(otherAxis(axis), this.place, own);
    return row <= this.#high;
  }
}

/** The cheapest first: on its way from the box, and what is too close to the box at the end. */
function turnsOn(ray: Ray, room: Room): readonly Turn[] {
  const turns: Turn[] = [];
  const early: Turn[] = [];
  const wanted = wantedOn(ray);
  const add = (place: number) => {
    if (!reaches(ray, place)) return;
    const isEarly = (place - wanted) * ray.step < 0;
    (isEarly ? early : turns).push(new Turn(ray, place, room));
  };
  const edges = room.edges(ray.axis);
  add(wanted);
  for (let index = 0; index < edges.length; index++) {
    add(numberAt(edges, ray.step === 1 ? index : edges.length - 1 - index));
  }
  add(nearestOn(ray));
  return [...turns, ...early.sort((a, b) => a.cost - b.cost)];
}
type Turns = ReadonlyMap<Ray, readonly Turn[]>;

/** From a turn on the one ray and a turn on the other one, the two pieces in between meet. */
function withThreeCorners(from: readonly Ray[], to: readonly Ray[], turns: Turns): Way {
  let way: Way;
  let least = Infinity;
  for (const a of from) {
    for (const b of to) {
      if (a.axis === b.axis || shortest(a, b) >= least) continue;
      for (const first of turns.get(a) ?? []) {
        if (first.cost >= least) break;
        for (const last of turns.get(b) ?? []) {
          if (first.cost + last.cost >= least) break;
          // Otherwise there would be a corner less, and the line would run back.
          if (last.place === a.row || first.place === b.row) continue;
          const between = Math.abs(last.place - a.row) + Math.abs(first.place - b.row);
          const cost = first.cost + last.cost + between * PIXEL;
          if (cost >= least) continue;
          if (!first.reaches(last.place) || !last.reaches(first.place)) continue;
          least = cost;
          way = [
            a.end,
            pointOn(a.axis, first.place, a.row),
            pointOn(a.axis, first.place, last.place),
            pointOn(a.axis, b.row, last.place),
            b.end,
          ];
        }
      }
    }
  }
  return way;
}

/** From both turns to a row that lies anywhere, and along it. */
function withFourCorners(from: readonly Ray[], to: readonly Ray[], room: Room, turns: Turns): Way {
  let way: Way;
  let least = Infinity;
  const tryRow = (a: Ray, b: Ray, row: number, lowest: number) => {
    const aside = (Math.abs(row - a.row) + Math.abs(row - b.row)) * PIXEL;
    if (row === a.row || row === b.row || lowest + aside >= least) return;
    for (const first of turns.get(a) ?? []) {
      if (first.cost + aside >= least) return;
      // The rest is never shorter than straight on.
      const rest = Math.abs(first.place - b.start) * PIXEL + b.rank;
      if (first.cost + aside + rest >= least || !first.reaches(row)) continue;
      for (const last of turns.get(b) ?? []) {
        const turning = first.cost + last.cost + aside;
        if (turning >= least) break;
        const cost = turning + Math.abs(first.place - last.place) * PIXEL;
        if (cost >= least || last.place === first.place || !last.reaches(row)) continue;
        if (!room.isFree(a.axis, row, first.place, last.place)) continue;
        least = cost;
        way = [
          a.end,
          pointOn(a.axis, first.place, a.row),
          pointOn(a.axis, first.place, row),
          pointOn(a.axis, last.place, row),
          pointOn(a.axis, last.place, b.row),
          b.end,
        ];
      }
    }
  };
  // Rows between the two ends first: with these, the way is not longer than it has to be.
  for (const isBetween of [true, false]) {
    for (const a of from) {
      for (const b of to) {
        if (a.axis !== b.axis || shortest(a, b) >= least) continue;
        const turning =
          (turns.get(a)?.[0]?.cost ?? Infinity) + (turns.get(b)?.[0]?.cost ?? Infinity);
        const lowest = Math.max(turning, Math.abs(a.start - b.start) * PIXEL + a.rank + b.rank);
        for (const row of room.edges(otherAxis(a.axis))) {
          if ((row - a.row) * (row - b.row) < 0 === isBetween) tryRow(a, b, row, lowest);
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
