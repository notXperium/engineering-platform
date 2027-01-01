// How far a line gets along one row or one column of the drawing. "detour.ts"
// and "way-grid.ts" look for ways with it.

import type { Point, Rect } from './geometry.ts';
import type { LineStart } from './step-path.ts';

/**
 * A strip that may be crossed, but nothing runs along it in there: around an
 * edge, around another line, or the header of a subsystem.
 */
export interface Strip {
  /** From left to right; otherwise from top to bottom. */
  readonly isAcross: boolean;
  readonly from: number;
  readonly to: number;
  /** On the other axis. Right at these two, a line may run. */
  readonly above: number;
  readonly below: number;
}

/** How a piece of a line runs: from left to right or back, or up and down. */
export type Axis = 0 | 1;
export const ACROSS: Axis = 0;
export const DOWN: Axis = 1;
export const otherAxis = (axis: Axis): Axis => (axis === ACROSS ? DOWN : ACROSS);

export const numberAt = (list: readonly number[], at: number): number => list[at] ?? Number.NaN;

/** Into a rising list, once. Nearly every list in here is short. */
function insert(list: number[], value: number): void {
  let at = list.length;
  while (at > 0 && numberAt(list, at - 1) > value) at--;
  if (at > 0 && numberAt(list, at - 1) === value) return;
  for (let last = list.length; last > at; last--) list[last] = numberAt(list, last - 1);
  list[at] = value;
}

/** What is in the way of a line. */
export class Room {
  /**
   * For each axis what its pieces must not run through: four numbers each, from
   * and to along the axis, then from and to on the other one.
   */
  readonly #taken: readonly [number[], number[]] = [[], []];
  /** For each axis every place at which something begins or ends, in order. */
  readonly #edges: readonly [number[], number[]] = [[], []];
  readonly #homes: number;
  #work = 0;
  #hard = 0;
  /**
   * No way with fewer corners leads through here. This stays true, as things only
   * come in: the next search need not look for one again.
   */
  fewest = 0;

  /**
   * `homes`: what a line leaves with its first piece and enters with its last,
   * and never touches in between.
   */
  constructor(homes: readonly Rect[]) {
    this.#homes = 4 * homes.length;
    for (const home of homes) this.block(home);
  }

  /** Nothing leads through it. Right at its edge is allowed. */
  block({ x, y, w, h }: Rect): void {
    this.#taken[ACROSS].push(x, x + w, y, y + h);
    this.#taken[DOWN].push(y, y + h, x, x + w);
    insert(this.#edges[ACROSS], x);
    insert(this.#edges[ACROSS], x + w);
    insert(this.#edges[DOWN], y);
    insert(this.#edges[DOWN], y + h);
  }

  strip({ isAcross, from, to, above, below }: Strip): void {
    const axis = isAcross ? ACROSS : DOWN;
    this.#taken[axis].push(from, to, above, below);
    insert(this.#edges[axis], from);
    insert(this.#edges[axis], to);
    insert(this.#edges[otherAxis(axis)], above);
    insert(this.#edges[otherAxis(axis)], below);
  }

  /** How many things were looked at in here so far: what a search costs, whatever the computer. */
  get work(): number {
    return this.#work;
  }

  /** The part of it that went into ways with many corners. */
  get hardWork(): number {
    return this.#hard;
  }

  addWork(more: number, hard = 0): void {
    this.#work += more;
    this.#hard += hard;
  }

  taken(axis: Axis): readonly number[] {
    return this.#taken[axis];
  }

  edges(axis: Axis): readonly number[] {
    return this.#edges[axis];
  }

  /** Whether the first piece of a line leaves its box without meeting anything else. */
  isFreeOutside(axis: Axis, row: number, from: number, to: number): boolean {
    return this.isFree(axis, row, from, to, this.#homes);
  }

  /** Whether a piece on this row (or column) meets nothing. */
  isFree(axis: Axis, row: number, from: number, to: number, first = 0): boolean {
    const taken = this.#taken[axis];
    this.#work += taken.length / 4;
    const low = Math.min(from, to);
    const high = Math.max(from, to);
    for (let at = first; at < taken.length; at += 4) {
      if (
        numberAt(taken, at + 2) < row &&
        numberAt(taken, at + 3) > row &&
        numberAt(taken, at) < high &&
        numberAt(taken, at + 1) > low
      ) {
        return false;
      }
    }
    return true;
  }

  /** How far back a piece can come from that ends at this place. */
  lowest(axis: Axis, row: number, place: number): number {
    const taken = this.#taken[axis];
    this.#work += taken.length / 4;
    let lowest = -Infinity;
    for (let at = 0; at < taken.length; at += 4) {
      if (numberAt(taken, at + 2) >= row || numberAt(taken, at + 3) <= row) continue;
      if (numberAt(taken, at) >= place) continue;
      lowest = Math.max(lowest, Math.min(place, numberAt(taken, at + 1)));
    }
    return lowest;
  }

  /** How far on a piece can lead that starts at this place. */
  highest(axis: Axis, row: number, place: number): number {
    const taken = this.#taken[axis];
    this.#work += taken.length / 4;
    let highest = Infinity;
    for (let at = 0; at < taken.length; at += 4) {
      if (numberAt(taken, at + 2) >= row || numberAt(taken, at + 3) <= row) continue;
      if (numberAt(taken, at + 1) <= place) continue;
      highest = Math.min(highest, Math.max(place, numberAt(taken, at)));
    }
    return highest;
  }

  /**
   * How far a piece that stands across this axis, from one row to another, can
   * be pushed back along it. The pieces on both rows grow or shrink with it.
   */
  lowestBeside(axis: Axis, place: number, [first, second]: readonly [number, number]): number {
    const taken = this.#taken[otherAxis(axis)];
    this.#work += taken.length / 4;
    let lowest = Math.max(this.lowest(axis, first, place), this.lowest(axis, second, place));
    for (let at = 0; at < taken.length; at += 4) {
      if (numberAt(taken, at) >= Math.max(first, second)) continue;
      if (numberAt(taken, at + 1) <= Math.min(first, second)) continue;
      if (numberAt(taken, at + 3) <= place) lowest = Math.max(lowest, numberAt(taken, at + 3));
    }
    return lowest;
  }

  highestBeside(axis: Axis, place: number, [first, second]: readonly [number, number]): number {
    const taken = this.#taken[otherAxis(axis)];
    this.#work += taken.length / 4;
    let highest = Math.min(this.highest(axis, first, place), this.highest(axis, second, place));
    for (let at = 0; at < taken.length; at += 4) {
      if (numberAt(taken, at) >= Math.max(first, second)) continue;
      if (numberAt(taken, at + 1) <= Math.min(first, second)) continue;
      if (numberAt(taken, at + 2) >= place) highest = Math.min(highest, numberAt(taken, at + 2));
    }
    return highest;
  }
}

/** What a way costs, in whole numbers, without its corners. One pixel of its length: */
export const PIXEL = 16;
/** It turns right behind its end, closer than wanted. Worse than any length. */
const EARLY_TURN = PIXEL * 2 ** 32;

/** From an end of a line straight away from its box, as far as it gets. */
export interface Ray {
  readonly end: LineStart;
  readonly axis: Axis;
  /** The row, or the column, in which it runs. */
  readonly row: number;
  readonly start: number;
  /** Towards larger numbers: 1. */
  readonly step: 1 | -1;
  /** Between these two places, the line can turn. */
  readonly low: number;
  readonly high: number;
  /** So far it should run before it turns. */
  readonly wanted: number;
  /** Of otherwise equal ways, the one with the smaller sum is taken. */
  readonly rank: number;
}

export interface Stub {
  readonly least: number;
  readonly wanted: number;
}

export function rayFrom(
  end: LineStart,
  rank: number,
  { least, wanted }: Stub,
  room: Room,
): Ray | undefined {
  const axis = end.side === 'left' || end.side === 'right' ? ACROSS : DOWN;
  const step = end.side === 'right' || end.side === 'bottom' ? 1 : -1;
  const [start, row] = axis === ACROSS ? [end.x, end.y] : [end.y, end.x];
  const first = start + step * least;
  if (!room.isFreeOutside(axis, row, start, first)) return undefined;
  const low = step === 1 ? first : room.lowest(axis, row, first);
  const high = step === 1 ? room.highest(axis, row, first) : first;
  return { end, axis, row, start, step, low, high, wanted, rank };
}

/** What it costs to follow a ray to this place and to turn there. */
export function costOf({ start, wanted, rank }: Ray, place: number): number {
  const length = Math.abs(place - start);
  return length * PIXEL + (length < wanted ? EARLY_TURN : 0) + rank;
}

/** A point, by its place along an axis and its row. */
export const pointOn = (axis: Axis, place: number, row: number): Point =>
  axis === ACROSS ? { x: place, y: row } : { x: row, y: place };
