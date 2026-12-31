// The way around what stands in between (docs/design.md, 9.4, "Ausweichen"): at
// right angles, with as few corners as possible, and then as short as possible.
// Only numbers in here: no boxes, no model, no library. "routes.ts" says what
// stands in the way of which line.
//
// How: all turns that matter lie on the edges of what is in the way, or at the
// height of an end. These places make a small grid, and the best way through it
// is looked for from the start (A*).

import type { Point, Rect } from './geometry.ts';
import type { LineStart, Side } from './step-path.ts';

/** An edge that may be crossed. Nothing runs along it. */
export interface Bar {
  /** From left to right; otherwise from top to bottom. */
  readonly isAcross: boolean;
  readonly at: number;
  readonly from: number;
  readonly to: number;
}

export interface Field {
  /** Nothing leads through them. Right at their edge is allowed. */
  readonly blocks: readonly Rect[];
  /** Closer than `gap`, nothing runs along them. */
  readonly bars: readonly Bar[];
  readonly gap: number;
}

export interface Task {
  /** Where the line can leave its first box. Of equally good ones, the first counts. */
  readonly starts: readonly LineStart[];
  readonly goals: readonly LineStart[];
  /** What a line leaves with its first piece and enters with its last, and never touches in between. */
  readonly homes: readonly Rect[];
  /** How far it runs straight at both ends: at least this, and so far if nothing speaks against it. */
  readonly stub: { readonly least: number; readonly wanted: number };
}

// What a way costs. Each of these outweighs all that come after it.
const CORNER = 1e10;
/** It turns right behind its end, closer than wanted. */
const EARLY_TURN = 1e8;
/** One pixel of its length: 1. */
const LATER_SIDE = 1e-3;

const ways: Readonly<Record<Side, Point>> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
};
const isLevel = (side: Side): boolean => side === 'left' || side === 'right';

interface Entry extends Point {
  readonly end: LineStart;
  readonly cost: number;
}

/**
 * The corners of the best way, with both ends; undefined if there is none.
 * Equal questions get equal answers.
 */
export function findWay(
  { starts, goals, homes, stub }: Task,
  field: Field,
): readonly Point[] | undefined {
  const entriesOf = (ends: readonly LineStart[]) =>
    ends.flatMap((end, rank): readonly Entry[] => {
      const entries: Entry[] = [];
      for (const length of new Set([stub.least, stub.wanted])) {
        const { x, y } = ways[end.side];
        const at = { x: end.x + x * length, y: end.y + y * length };
        // What stands closer to the end than this stands in the way farther out as well.
        if (!isFree(end, at, field)) break;
        const early = length < stub.wanted ? EARLY_TURN : 0;
        entries.push({ ...at, end, cost: early + rank * LATER_SIDE });
      }
      return entries;
    });
  const [from, to] = [entriesOf(starts), entriesOf(goals)];
  if (from.length === 0 || to.length === 0) return undefined;
  const whole = { ...field, blocks: [...homes, ...field.blocks] };
  const found = new Grid(from, to, whole).search();
  if (!found) return undefined;
  const { start, goal, corners } = found;
  return centered(straightened([start.end, ...corners, goal.end]), whole, stub.least);
}

/** Whether a straight piece touches nothing of what is in the way. */
export function isFree(from: Point, to: Point, { blocks, bars, gap }: Field): boolean {
  const [left, right] = from.x < to.x ? [from.x, to.x] : [to.x, from.x];
  const [top, bottom] = from.y < to.y ? [from.y, to.y] : [to.y, from.y];
  for (const { x, y, w, h } of blocks) {
    if (left < x + w && right > x && top < y + h && bottom > y) return false;
  }
  return !bars.some((bar) => runsAlong(left, top, right, bottom, bar, gap));
}

export function runsAlong(
  left: number,
  top: number,
  right: number,
  bottom: number,
  { isAcross, at, from, to }: Bar,
  gap: number,
): boolean {
  return isAcross
    ? left < right && Math.abs(top - at) < gap && left < to && right > from
    : top < bottom && Math.abs(left - at) < gap && top < to && bottom > from;
}

class Grid {
  readonly #xs: readonly number[];
  readonly #ys: readonly number[];
  /** Whether the piece from a crossing to the next one on its right, or below it, is taken. */
  readonly #noAcross: Uint8Array;
  readonly #noDown: Uint8Array;
  readonly #from: readonly Entry[];
  readonly #to: readonly Entry[];

  constructor(from: readonly Entry[], to: readonly Entry[], { blocks, bars, gap }: Field) {
    this.#from = from;
    this.#to = to;
    const [xs, ys] = [new Set<number>(), new Set<number>()];
    for (const { x, y } of [...from, ...to]) {
      xs.add(x);
      ys.add(y);
    }
    for (const { x, y, w, h } of blocks) {
      xs.add(x).add(x + w);
      ys.add(y).add(y + h);
    }
    for (const { isAcross, at } of bars) (isAcross ? ys : xs).add(at - gap).add(at + gap);
    this.#xs = [...xs].sort((a, b) => a - b);
    this.#ys = [...ys].sort((a, b) => a - b);
    this.#noAcross = new Uint8Array(xs.size * ys.size);
    this.#noDown = new Uint8Array(xs.size * ys.size);
    for (const { x, y, w, h } of blocks) {
      this.#takeAcross(x, x + w, y, y + h);
      this.#takeDown(x, x + w, y, y + h);
    }
    for (const { isAcross, at, from: start, to: end } of bars) {
      if (isAcross) this.#takeAcross(start, end, at - gap, at + gap);
      else this.#takeDown(at - gap, at + gap, start, end);
    }
  }

  #takeAcross(left: number, right: number, top: number, bottom: number): void {
    const [xs, ys] = [this.#xs, this.#ys];
    const first = Math.max(0, placeIn(xs, left));
    for (let row = placeIn(ys, top) + 1; row < ys.length && num(ys, row) < bottom; row++) {
      for (let column = first; column < xs.length && num(xs, column) < right; column++) {
        this.#noAcross[row * xs.length + column] = 1;
      }
    }
  }

  #takeDown(left: number, right: number, top: number, bottom: number): void {
    const [xs, ys] = [this.#xs, this.#ys];
    const first = placeIn(xs, left) + 1;
    for (let row = Math.max(0, placeIn(ys, top)); row < ys.length && num(ys, row) < bottom; row++) {
      for (let column = first; column < xs.length && num(xs, column) < right; column++) {
        this.#noDown[row * xs.length + column] = 1;
      }
    }
  }

  /** What is still ahead at least, from a crossing at which the line runs like this. */
  #ahead(x: number, y: number, isAcross: boolean): number {
    let least = Infinity;
    for (const { x: goalX, y: goalY, end, cost } of this.#to) {
      const isSame = isLevel(end.side) === isAcross;
      const isInLine = isAcross ? y === goalY : x === goalX;
      const corners = isSame ? (isInLine ? 0 : 2) : 1;
      const length = Math.abs(goalX - x) + Math.abs(goalY - y);
      const whole = corners * CORNER + length + cost;
      if (whole < least) least = whole;
    }
    return least;
  }

  search():
    | { readonly start: Entry; readonly goal: Entry; readonly corners: readonly Point[] }
    | undefined {
    const [xs, ys] = [this.#xs, this.#ys];
    const width = xs.length;
    // A place in here is a crossing and how the line runs there: across or down.
    const best = new Float64Array(2 * width * ys.length).fill(Infinity);
    const before = new Int32Array(best.length).fill(-1);
    const isDone = new Uint8Array(best.length);
    const queue = new Queue();
    const placeOf = ({ x, y }: Point, isAcross: boolean) =>
      2 * (placeIn(ys, y) * width + placeIn(xs, x)) + (isAcross ? 0 : 1);
    const reach = (place: number, cost: number, comesFrom: number, x: number, y: number) => {
      if (cost >= num(best, place)) return;
      best[place] = cost;
      before[place] = comesFrom;
      queue.add(place, cost + this.#ahead(x, y, place % 2 === 0));
    };

    for (const { end, cost, x, y } of this.#from) {
      reach(placeOf({ x, y }, isLevel(end.side)), cost, -1, x, y);
    }
    const goals = new Map<number, Entry>();
    for (const goal of this.#to) goals.set(placeOf(goal, isLevel(goal.end.side)), goal);
    let ending = Infinity;
    let last = -1;

    for (let place = queue.next(); place !== undefined; place = queue.next()) {
      if (isDone[place] === 1) continue;
      isDone[place] = 1;
      const cost = num(best, place);
      const isAcross = place % 2 === 0;
      const crossing = place >> 1;
      const column = crossing % width;
      const row = (crossing - column) / width;
      const [x, y] = [num(xs, column), num(ys, row)];
      if (last !== -1 && cost + this.#ahead(x, y, isAcross) >= ending) break;
      const goal = goals.get(place);
      if (goal && cost + goal.cost < ending) {
        ending = cost + goal.cost;
        last = place;
      }
      reach(place ^ 1, cost + CORNER, place, x, y);
      if (isAcross) {
        if (column + 1 < width && this.#noAcross[crossing] === 0) {
          const next = num(xs, column + 1);
          reach(place + 2, cost + next - x, place, next, y);
        }
        if (column > 0 && this.#noAcross[crossing - 1] === 0) {
          const next = num(xs, column - 1);
          reach(place - 2, cost + x - next, place, next, y);
        }
      } else {
        if (row + 1 < ys.length && this.#noDown[crossing] === 0) {
          const next = num(ys, row + 1);
          reach(place + 2 * width, cost + next - y, place, x, next);
        }
        if (row > 0 && this.#noDown[crossing - width] === 0) {
          const next = num(ys, row - 1);
          reach(place - 2 * width, cost + y - next, place, x, next);
        }
      }
    }

    const goal = goals.get(last);
    if (!goal) return undefined;
    const corners: Point[] = [];
    let first = last;
    for (let place = last; place !== -1; place = num(before, place)) {
      const crossing = place >> 1;
      const column = crossing % width;
      corners.push({ x: num(xs, column), y: num(ys, (crossing - column) / width) });
      first = place;
    }
    const start = this.#from.find(
      (entry) => placeOf(entry, isLevel(entry.end.side)) === first && entry.cost === best[first],
    );
    return start && { start, goal, corners: corners.reverse() };
  }
}

/** Where a number stands in a rising list, or the last smaller one: -1 before the first. */
function placeIn(list: readonly number[], value: number): number {
  let [low, high] = [0, list.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (num(list, middle) <= value) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}
const num = (list: ArrayLike<number>, at: number): number => list[at] ?? Number.NaN;

/** The cheapest first; of equally cheap ones, the one that came first. */
class Queue {
  readonly #places: number[] = [];
  readonly #costs: number[] = [];
  readonly #turns: number[] = [];
  #count = 0;

  add(place: number, cost: number): void {
    let at = this.#places.length;
    const turn = this.#count++;
    while (at > 0) {
      const above = (at - 1) >> 1;
      if (this.#isBefore(above, cost, turn)) break;
      this.#copy(above, at);
      at = above;
    }
    this.#put(at, place, cost, turn);
  }

  next(): number | undefined {
    const first = this.#places[0];
    const [place, cost, turn] = [this.#places.pop(), this.#costs.pop(), this.#turns.pop()];
    const length = this.#places.length;
    if (place === undefined || cost === undefined || turn === undefined || length === 0) {
      return first;
    }
    let at = 0;
    for (;;) {
      let below = 2 * at + 1;
      if (below >= length) break;
      const other = below + 1;
      if (other < length && this.#isBefore(other, num(this.#costs, below), num(this.#turns, below)))
        below = other;
      if (!this.#isBefore(below, cost, turn)) break;
      this.#copy(below, at);
      at = below;
    }
    this.#put(at, place, cost, turn);
    return first;
  }

  #isBefore(at: number, cost: number, turn: number): boolean {
    const own = num(this.#costs, at);
    return own < cost || (own === cost && num(this.#turns, at) < turn);
  }
  #copy(from: number, to: number): void {
    this.#put(to, num(this.#places, from), num(this.#costs, from), num(this.#turns, from));
  }
  #put(at: number, place: number, cost: number, turn: number): void {
    this.#places[at] = place;
    this.#costs[at] = cost;
    this.#turns[at] = turn;
  }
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
function centered(points: readonly Point[], field: Field, least: number): readonly Point[] {
  const now = [...points];
  for (let index = 1; index + 2 < now.length; index++) {
    const [before, from, to, after] = [now[index - 1], now[index], now[index + 1], now[index + 2]];
    if (!before || !from || !to || !after) continue;
    const isDown = from.x === to.x;
    const along = isDown ? 'x' : 'y';
    const step = Math.sign(from[along] - before[along]);
    if (step !== Math.sign(after[along] - to[along])) continue;
    // A line leaves its boxes straight.
    const start = before[along] + (index === 1 ? step * least : 0);
    const end = after[along] - (index + 3 === now.length ? step * least : 0);
    const [low, high] = roomAround(
      from,
      to,
      isDown,
      start < end ? [start, end] : [end, start],
      field,
    );
    const middle = Math.round((low + high) / 2);
    now[index] = isDown ? { x: middle, y: from.y } : { x: from.x, y: middle };
    now[index + 1] = isDown ? { x: middle, y: to.y } : { x: to.x, y: middle };
  }
  return now;
}

/** How far a piece can be pushed to both sides before it, or what it hangs on, meets something. */
function roomAround(
  from: Point,
  to: Point,
  isDown: boolean,
  [least, most]: readonly [number, number],
  { blocks, bars, gap }: Field,
): readonly [number, number] {
  let [low, high] = [least, most];
  const at = isDown ? from.x : from.y;
  const [first, second] = isDown ? [from.y, to.y] : [from.x, to.x];
  const [start, end] = first < second ? [first, second] : [second, first];
  const keepOff = (near: number, far: number) => {
    if (near >= at) high = Math.min(high, near);
    else if (far <= at) low = Math.max(low, far);
  };
  for (const { x, y, w, h } of blocks) {
    const [top, bottom] = isDown ? [y, y + h] : [x, x + w];
    if (top < end && bottom > start) keepOff(isDown ? x : y, isDown ? x + w : y + h);
  }
  for (const bar of bars) {
    if (bar.isAcross !== isDown) {
      if (bar.from < end && bar.to > start) keepOff(bar.at - gap, bar.at + gap);
    } else if (Math.abs(bar.at - first) < gap || Math.abs(bar.at - second) < gap) {
      keepOff(bar.from, bar.to);
    }
  }
  return [low, high];
}
