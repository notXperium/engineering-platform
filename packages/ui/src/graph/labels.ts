// Where the text on a line stands (docs/design.md, 9.4): in the middle, no wider
// than the free part of the line, and never below a box. Boxes lie above the
// labels, so a label has to keep out of their way.

import { keyOf, titleOf, type ModelObject } from '@platform/core/model';
import { tokens } from '../tokens/values.ts';
import type { Point, Rect } from './geometry.ts';
import type { Placement } from './placement.ts';
import type { Route } from './routes.ts';
import type { Structure } from './structure.ts';

export interface LabelPlace {
  /** Its middle. */
  readonly at: Point;
  /** So wide it may be. */
  readonly room: number;
}

const WIDEST = tokens['graph.edge.label-max-width'];
/** One line of small text. */
const HEIGHT = tokens['space.6'];
const GAP = tokens['space.2'];
/** Some letters and the "…"; with less, a label says nothing. */
const FEWEST = 6 * tokens['space.4'];
/** What a letter of the small text takes at most, on average. */
const LETTER = tokens['space.4'];

/** So much a text needs: all of it if it is short, otherwise enough for some letters. */
export const needOf = (text: string): number =>
  Math.min(FEWEST, text.length * LETTER + 2 * tokens['space.2']);

/** The boxes that lie near a place, found without looking at all of them. */
export class Obstacles {
  readonly #cells = new Map<number, Rect[]>();

  constructor({ boxes }: Structure, { onCanvas }: Placement) {
    for (const { id, kind, object } of boxes.values()) {
      const place = onCanvas.get(id);
      // Lines and their labels lie above a frame.
      if (!place || kind === 'frame' || kind === 'open-end') continue;
      const rect = kind === 'junction' ? withName(place, object) : place;
      for (const cell of cellsOf(rect)) {
        const there = this.#cells.get(cell);
        if (there) there.push(rect);
        else this.#cells.set(cell, [rect]);
      }
    }
  }

  near(area: Rect): readonly Rect[] {
    const found = new Set<Rect>();
    for (const cell of cellsOf(area)) {
      for (const rect of this.#cells.get(cell) ?? []) {
        const isApart =
          rect.x >= area.x + area.w ||
          rect.x + rect.w <= area.x ||
          rect.y >= area.y + area.h ||
          rect.y + rect.h <= area.y;
        if (!isApart) found.add(rect);
      }
    }
    return [...found];
  }
}

/** A junction has its key and its title to the right of the point and below it (9.6). */
export function withName({ x, y, w, h }: Rect, object: ModelObject | undefined): Rect {
  const [key, title] = object ? [keyOf(object), titleOf(object)] : [];
  const name = (key?.length ?? 0) * LETTER + Math.min(WIDEST, (title?.length ?? 0) * LETTER);
  return { x, y, w: w + name + 4 * GAP, h: h + HEIGHT };
}

const CELL = 256;
/** More columns than any drawing has. */
const COLUMNS = 1_000_003;

function* cellsOf({ x, y, w, h }: Rect): Iterable<number> {
  for (let column = Math.floor(x / CELL); column <= Math.floor((x + w) / CELL); column++) {
    for (let row = Math.floor(y / CELL); row <= Math.floor((y + h) / CELL); row++) {
      yield row * COLUMNS + column;
    }
  }
}

/** undefined: there is no room for it on this line. */
export function placeLabel(
  { points, middle }: Route,
  need: number,
  obstacles: Obstacles,
): LabelPlace | undefined {
  let best: LabelPlace | undefined;
  for (const [index, to] of points.entries()) {
    const from = points[index - 1];
    if (!from) continue;
    const places =
      from.y === to.y
        ? acrossPlaces(from, to, middle, obstacles)
        : downPlaces(from, to, middle, obstacles);
    for (const { hasMiddle, ...place } of places) {
      if (place.room < need) continue;
      if (hasMiddle) return place;
      if (!best || place.room > best.room) best = place;
    }
  }
  return best;
}

interface Candidate extends LabelPlace {
  /** The middle of the line is in this free part. */
  readonly hasMiddle: boolean;
}
type Span = readonly [number, number];

/** On a stretch from left to right, between the boxes that it touches or passes behind. */
function acrossPlaces(
  from: Point,
  to: Point,
  middle: Point,
  obstacles: Obstacles,
): readonly Candidate[] {
  const [start, end] = inOrder(from.x, to.x);
  const band = { x: start, y: from.y - HEIGHT / 2, w: end - start, h: HEIGHT };
  const free = without(
    [start, end],
    obstacles.near(band).map(({ x, w }) => [x, x + w]),
  );
  return free.map(([left, right]) => {
    const room = Math.min(WIDEST, right - left - 2 * GAP);
    const hasMiddle = middle.y === from.y && middle.x >= left && middle.x <= right;
    const x = hasMiddle ? middle.x : (left + right) / 2;
    const half = room / 2 + GAP;
    return {
      at: { x: Math.min(Math.max(x, left + half), right - half), y: from.y },
      room,
      hasMiddle,
    };
  });
}

/** On a stretch from top to bottom, the text stands across it: what counts is the room beside it. */
function downPlaces(
  from: Point,
  to: Point,
  middle: Point,
  obstacles: Obstacles,
): readonly Candidate[] {
  const [start, end] = inOrder(from.y, to.y);
  const line = { x: from.x, y: start, w: 1, h: end - start };
  const free = without(
    [start, end],
    obstacles.near(line).map(({ y, h }) => [y, y + h]),
  );
  return free.flatMap(([top, bottom]) => {
    const half = HEIGHT / 2;
    if (bottom - top < HEIGHT + 2 * GAP) return [];
    const hasMiddle = middle.x === from.x && middle.y >= top && middle.y <= bottom;
    const wanted = hasMiddle ? middle.y : (top + bottom) / 2;
    const y = Math.min(Math.max(wanted, top + half), bottom - half);
    const reach = WIDEST / 2 + GAP;
    const beside = obstacles.near({ x: from.x - reach, y: y - half, w: 2 * reach, h: HEIGHT });
    const distance = Math.min(
      reach,
      ...beside.map(({ x, w }) => (x >= from.x ? x - from.x : from.x - x - w)),
    );
    return [{ at: { x: from.x, y }, room: 2 * (distance - GAP), hasMiddle }];
  });
}

const inOrder = (a: number, b: number): Span => (a < b ? [a, b] : [b, a]);

/** What is left of a span without these others. */
function without([start, end]: Span, taken: readonly Span[]): readonly Span[] {
  const free: Span[] = [];
  let at = start;
  for (const [from, to] of taken.toSorted(([a], [b]) => a - b)) {
    if (from > at) free.push([at, from]);
    at = Math.max(at, to);
  }
  if (end > at) free.push([at, end]);
  return free;
}

export interface Labels {
  readonly placeOf: (line: string, route: Route, need: number) => LabelPlace | undefined;
  /** What has been asked for so far. */
  readonly known: ReadonlyMap<string, LabelPlace | undefined>;
}

/**
 * The labels of all lines, each worked out when somebody asks: while the graph
 * is small on the screen, nobody does. Equal places stay the same object.
 *
 * An answer belongs to the course of the line and to the text it was asked for:
 * right after a change, a component still asks with what it was drawn with last.
 */
export function createLabels(
  structure: Structure,
  placement: Placement,
  before: Labels['known'] | undefined,
): Labels {
  const known = new Map<string, LabelPlace | undefined>();
  const answers = new Map<Route, { readonly need: number; readonly place?: LabelPlace }>();
  let obstacles: Obstacles | undefined;
  return {
    known,
    placeOf: (line, route, need) => {
      const answer = answers.get(route);
      if (answer?.need === need) return answer.place;
      obstacles ??= new Obstacles(structure, placement);
      const place = placeLabel(route, need, obstacles);
      const old = before?.get(line);
      const isSame =
        place !== undefined &&
        old?.room === place.room &&
        old.at.x === place.at.x &&
        old.at.y === place.at.y;
      const kept = isSame ? old : place;
      known.set(line, kept);
      answers.set(route, { need, ...(kept && { place: kept }) });
      return kept;
    },
  };
}
