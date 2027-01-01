// The best way with any number of corners. All places that matter for a turn make
// a small grid: the edges of what is in the way, and the rows and columns of the
// ends. In it, everything is found that can be reached without a corner, then
// with one, then with two, each with its shortest way, until a goal is among it.

import type { Point } from './geometry.ts';
import {
  ACROSS,
  costOf,
  DOWN,
  numberAt,
  otherAxis,
  PIXEL,
  type Axis,
  type Ray,
  type Room,
} from './way-room.ts';

/** What it takes to look at one crossing, compared with one thing in a room: measured. */
const CROSSING_WORK = 100;

/** With both ends; undefined if there is none, or if it would be too much work. */
export function searchGrid(
  from: readonly Ray[],
  to: readonly Ray[],
  room: Room,
  /** With more work than this in the room, the search is given up. */
  most: number,
): readonly Point[] | undefined {
  const size = (axis: Axis) => room.edges(axis).length;
  // Every crossing is looked at once for each axis.
  room.addWork(2 * CROSSING_WORK * size(ACROSS) * size(DOWN));
  if (room.work > most) return undefined;
  return new Grid(from, to, room).search();
}

/** A place on a ray where the line can begin to turn, or comes in from its last turn. */
interface Entry {
  readonly ray: Ray;
  readonly crossing: number;
  readonly cost: number;
}

const AXES = [ACROSS, DOWN] as const;
const NEVER = 65_535;
/** What is taken on the piece from a crossing to the next one: the way to it, and the way back. */
const ONWARD = 1;
const BACK = 2;
const takenAt = (list: Uint8Array, at: number): number => list[at] ?? ONWARD | BACK;
const countAt = (list: Uint16Array, at: number): number => list[at] ?? NEVER;
const costAt = (list: Float64Array, at: number): number => list[at] ?? Number.NaN;

class Grid {
  /** From left to right, and from top to bottom. */
  readonly #places: readonly [readonly number[], readonly number[]];
  readonly #taken: readonly [Uint8Array, Uint8Array];
  /** From one crossing to the next one along each axis. */
  readonly #steps: readonly [number, number];
  /** With how many corners each crossing can be reached by a line that runs along an axis there. */
  readonly #corners: readonly [Uint16Array, Uint16Array];
  /** And what the best way with so many corners costs. */
  readonly #costs: readonly [Float64Array, Float64Array];
  /** What was reached with the last corner. */
  #reached: [number[], number[]] = [[], []];
  readonly #from: readonly Entry[];
  readonly #to: readonly Entry[];

  constructor(from: readonly Ray[], to: readonly Ray[], room: Room) {
    const places: readonly [number[], number[]] = [[...room.edges(ACROSS)], [...room.edges(DOWN)]];
    for (const ray of [...from, ...to]) {
      places[ray.axis].push(...turnsAfter(ray));
      places[otherAxis(ray.axis)].push(ray.row);
    }
    this.#places = [inOrder(places[ACROSS]), inOrder(places[DOWN])];
    const [width, height] = [this.#places[ACROSS].length, this.#places[DOWN].length];
    const size = width * height;
    this.#steps = [1, width];
    this.#taken = [new Uint8Array(size), new Uint8Array(size)];
    this.#corners = [new Uint16Array(size).fill(NEVER), new Uint16Array(size).fill(NEVER)];
    this.#costs = [new Float64Array(size), new Float64Array(size)];
    for (const axis of AXES) {
      const taken = room.taken(axis);
      for (let at = 0; at < taken.length; at += 4) {
        const [start, end] = [numberAt(taken, at), numberAt(taken, at + 1)];
        this.#take(
          axis,
          start,
          end,
          numberAt(taken, at + 2),
          numberAt(taken, at + 3),
          ONWARD | BACK,
        );
      }
    }
    // A line does not turn back into the box that it has left.
    for (const ray of from) this.#leadOneWay(ray, ray.step === 1 ? BACK : ONWARD);
    for (const ray of to) this.#leadOneWay(ray, ray.step === 1 ? ONWARD : BACK);
    const entriesOf = (rays: readonly Ray[]) =>
      rays.flatMap((ray) =>
        turnsAfter(ray).map((place) => ({
          ray,
          crossing: this.#crossingAt(ray, place),
          cost: costOf(ray, place),
        })),
      );
    this.#from = entriesOf(from);
    this.#to = entriesOf(to);
  }

  /** Between two places along an axis, on all rows between two others. */
  #take(axis: Axis, from: number, to: number, above: number, below: number, how: number): void {
    const [places, rows] = [this.#places[axis], this.#places[otherAxis(axis)]];
    const [step, rowStep] = [this.#steps[axis], this.#steps[otherAxis(axis)]];
    const taken = this.#taken[axis];
    const first = Math.max(0, placeIn(places, from));
    for (let row = placeIn(rows, above) + 1; numberAt(rows, row) < below; row++) {
      for (let place = first; numberAt(places, place) < to; place++) {
        const at = place * step + row * rowStep;
        taken[at] = takenAt(taken, at) | how;
      }
    }
  }

  #leadOneWay(ray: Ray, how: number): void {
    const last = turnsAfter(ray).at(-1) ?? ray.start;
    const [low, high] = ray.step === 1 ? [ray.start, last] : [last, ray.start];
    this.#take(ray.axis, low, high, ray.row - 0.5, ray.row + 0.5, how);
  }

  #crossingAt({ axis, row }: Ray, place: number): number {
    const other = otherAxis(axis);
    return (
      placeIn(this.#places[axis], place) * this.#steps[axis] +
      placeIn(this.#places[other], row) * this.#steps[other]
    );
  }

  search(): readonly Point[] | undefined {
    for (const { ray, crossing, cost } of this.#from) this.#reach(ray.axis, crossing, 0, cost);
    for (let corners = 0; ; corners++) {
      for (const axis of AXES) this.#spread(axis, corners);
      let goal: Entry | undefined;
      let least = Infinity;
      for (const entry of this.#to) {
        const { axis } = entry.ray;
        if (countAt(this.#corners[axis], entry.crossing) !== corners) continue;
        const cost = costAt(this.#costs[axis], entry.crossing) + entry.cost;
        if (cost >= least) continue;
        least = cost;
        goal = entry;
      }
      if (goal) return this.#trace(goal);
      const [across, down] = [this.#reached[ACROSS], this.#reached[DOWN]];
      if (across.length + down.length === 0) return undefined;
      this.#reached = [[], []];
      for (const at of down) {
        this.#reach(ACROSS, at, corners + 1, costAt(this.#costs[DOWN], at));
      }
      for (const at of across) {
        this.#reach(DOWN, at, corners + 1, costAt(this.#costs[ACROSS], at));
      }
    }
  }

  /**
   * Whatever can be reached with fewer corners is left alone: no best way comes
   * through it with more. So every crossing is looked at once.
   */
  #reach(axis: Axis, at: number, corners: number, cost: number): void {
    const known = countAt(this.#corners[axis], at);
    if (known < corners || (known === corners && costAt(this.#costs[axis], at) <= cost)) return;
    this.#costs[axis][at] = cost;
    if (known === corners) return;
    this.#corners[axis][at] = corners;
    this.#reached[axis].push(at);
  }

  /** From everything that was reached last, along this axis, in both directions. */
  #spread(axis: Axis, corners: number): void {
    // What is reached here joins the list, and has been followed already then.
    const { length } = this.#reached[axis];
    for (let index = 0; index < length; index++) {
      const at = this.#reached[axis][index];
      if (at === undefined) continue;
      this.#follow(axis, at, corners, ONWARD);
      this.#follow(axis, at, corners, BACK);
    }
  }

  /** As far as it is free, and as long as nothing else is there that gets on better. */
  #follow(axis: Axis, start: number, corners: number, direction: number): void {
    const isBack = direction === BACK;
    const step = isBack ? -this.#steps[axis] : this.#steps[axis];
    const places = this.#places[axis];
    const taken = this.#taken[axis];
    const known = this.#corners[axis];
    const costs = this.#costs[axis];
    let at = start;
    let cost = costAt(costs, start);
    const first = this.#placeOf(axis, start);
    for (
      let place = first + Math.sign(step);
      places[place] !== undefined;
      place += Math.sign(step)
    ) {
      // A piece has the number of the crossing at its beginning.
      if ((takenAt(taken, isBack ? at + step : at) & direction) > 0) return;
      at += step;
      const there = countAt(known, at);
      if (there < corners) return;
      cost += Math.abs(numberAt(places, place) - numberAt(places, place - Math.sign(step))) * PIXEL;
      if (there === corners) {
        if (costAt(costs, at) <= cost) return;
      } else {
        known[at] = corners;
        this.#reached[axis].push(at);
      }
      costs[at] = cost;
    }
  }

  /** Back from a goal, along places that cost exactly what is still left. */
  #trace(goal: Entry): readonly Point[] | undefined {
    const way: Point[] = [goal.ray.end, this.#pointAt(goal.crossing)];
    let { axis } = goal.ray;
    let at = goal.crossing;
    for (;;) {
      const other = otherAxis(axis);
      const cost = costAt(this.#costs[axis], at);
      const corners = countAt(this.#corners[axis], at);
      const isTurn =
        countAt(this.#corners[other], at) === corners - 1 &&
        costAt(this.#costs[other], at) === cost;
      if (isTurn) {
        way.push(this.#pointAt(at));
        axis = other;
        continue;
      }
      const start = this.#from.find(
        (entry) => entry.crossing === at && entry.ray.axis === axis && entry.cost === cost,
      );
      if (corners === 0 && start) return [...way, this.#pointAt(at), start.ray.end].reverse();
      const before = this.#stepBefore(axis, at);
      if (before === undefined) return undefined;
      at = before;
    }
  }

  #stepBefore(axis: Axis, at: number): number | undefined {
    const places = this.#places[axis];
    const step = this.#steps[axis];
    const taken = this.#taken[axis];
    const [known, costs] = [this.#corners[axis], this.#costs[axis]];
    const place = this.#placeOf(axis, at);
    const leads = (next: number, to: number) =>
      countAt(known, next) === countAt(known, at) &&
      costAt(costs, next) + Math.abs(numberAt(places, to) - numberAt(places, place)) * PIXEL ===
        costAt(costs, at);
    if (place > 0 && (takenAt(taken, at - step) & ONWARD) === 0 && leads(at - step, place - 1)) {
      return at - step;
    }
    if (
      place + 1 < places.length &&
      (takenAt(taken, at) & BACK) === 0 &&
      leads(at + step, place + 1)
    ) {
      return at + step;
    }
    return undefined;
  }

  #placeOf(axis: Axis, crossing: number): number {
    const width = this.#steps[DOWN];
    return axis === ACROSS ? crossing % width : Math.floor(crossing / width);
  }

  #pointAt(crossing: number): Point {
    return {
      x: numberAt(this.#places[ACROSS], this.#placeOf(ACROSS, crossing)),
      y: numberAt(this.#places[DOWN], this.#placeOf(DOWN, crossing)),
    };
  }
}

/** The first place on a ray for a turn, and the one from which on it is as it should be. */
function turnsAfter({ start, step, wanted, low, high }: Ray): readonly number[] {
  const first = step === 1 ? low : high;
  const better = start + step * wanted;
  return better !== first && better >= low && better <= high ? [first, better] : [first];
}

/** Every number once, from the smallest to the largest. */
function inOrder(numbers: number[]): readonly number[] {
  numbers.sort((a, b) => a - b);
  return numbers.filter((one, index) => one !== numbers[index - 1]);
}

/** Where a number stands in a rising list, or the last smaller one: -1 before the first. */
function placeIn(list: readonly number[], value: number): number {
  let [low, high] = [0, list.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (numberAt(list, middle) <= value) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}
