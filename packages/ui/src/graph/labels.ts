// Where the text on a line stands (docs/design.md, 9.4): in the middle, no wider
// than the free part of the line, never below a box or the name of a junction,
// and never on another text. Boxes lie above the labels, so a label has to keep
// out of their way.

import { keyOf, titleOf, type ModelObject } from '@platform/core/model';
import { tokens } from '../tokens/values.ts';
import type { Point, Rect, Size } from './geometry.ts';
import { Nearby } from './nearby.ts';
import type { Placement } from './placement.ts';
import type { Route } from './routes.ts';
import type { SceneLine, SingleLine, Structure } from './structure.ts';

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

/** The most that a text takes, with the little room on both of its sides. */
const widthOf = (text: string): number => Math.min(WIDEST, text.length * LETTER + 2 * GAP);

/** The number on a merged line is always there, and a little higher than a text (9.5). */
const COUNT: Size = { w: tokens['size.control.sm'], h: tokens['size.tag.height'] };

/** What a label keeps off. */
interface Ground {
  readonly near: (area: Rect) => readonly Rect[];
}

/** The boxes that lie near a place, found without looking at all of them. */
export class Obstacles implements Ground {
  readonly #nearby = new Nearby<Rect>();

  constructor({ boxes }: Structure, { onCanvas }: Placement) {
    for (const { id, kind, object } of boxes.values()) {
      const place = onCanvas.get(id);
      // Lines and their labels lie above a frame.
      if (!place || kind === 'frame' || kind === 'open-end') continue;
      const rect = kind === 'junction' ? withName(place, object) : place;
      this.#nearby.add(rect, rect);
    }
  }

  near(area: Rect): readonly Rect[] {
    return this.#nearby.near([area]);
  }
}

/** A junction has its key and its title to the right of the point and below it (9.6). */
export function withName({ x, y, w, h }: Rect, object: ModelObject | undefined): Rect {
  const [key, title] = object ? [keyOf(object), titleOf(object)] : [];
  const name = (key?.length ?? 0) * LETTER + Math.min(WIDEST, (title?.length ?? 0) * LETTER);
  return { x, y, w: w + name + 4 * GAP, h: h + HEIGHT };
}

/** undefined: there is no room for it on this line. */
export function placeLabel(
  { points, middle }: Route,
  need: number,
  obstacles: Ground,
  height: number = HEIGHT,
): LabelPlace | undefined {
  let best: LabelPlace | undefined;
  for (const [index, to] of points.entries()) {
    const from = points[index - 1];
    if (!from) continue;
    const places =
      from.y === to.y
        ? acrossPlaces(from, to, middle, obstacles, height)
        : downPlaces(from, to, middle, need, obstacles, height);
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
  obstacles: Ground,
  height: number,
): readonly Candidate[] {
  const [start, end] = inOrder(from.x, to.x);
  const band = { x: start, y: from.y - height / 2, w: end - start, h: height };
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

/**
 * On a stretch from top to bottom, the text stands across it: what counts is the
 * room beside it. If that is too little in the middle, it goes up or down, past
 * what stands there, as little as it has to.
 */
function downPlaces(
  from: Point,
  to: Point,
  middle: Point,
  need: number,
  obstacles: Ground,
  height: number,
): readonly Candidate[] {
  const [start, end] = inOrder(from.y, to.y);
  const line = { x: from.x, y: start, w: 1, h: end - start };
  const free = without(
    [start, end],
    obstacles.near(line).map(({ y, h }) => [y, y + h]),
  );
  const half = height / 2;
  const reach = WIDEST / 2 + GAP;
  return free.flatMap(([top, bottom]): readonly Candidate[] => {
    if (bottom - top < height + 2 * GAP) return [];
    const hasMiddle = middle.x === from.x && middle.y >= top && middle.y <= bottom;
    const wanted = hasMiddle ? middle.y : (top + bottom) / 2;
    const inside = (y: number) => Math.min(Math.max(y, top + half), bottom - half);
    const placeAt = (y: number): Candidate => {
      const beside = obstacles.near({ x: from.x - reach, y: y - half, w: 2 * reach, h: height });
      const distance = Math.min(
        reach,
        ...beside.map(({ x, w }) => (x >= from.x ? x - from.x : from.x - x - w)),
      );
      return { at: { x: from.x, y }, room: 2 * (distance - GAP), hasMiddle };
    };
    const first = placeAt(inside(wanted));
    if (first.room >= need) return [first];
    const others = obstacles
      .near({ x: from.x - reach, y: top, w: 2 * reach, h: bottom - top })
      .flatMap(({ y, h }) => [inside(y - half - GAP), inside(y + h + half + GAP)])
      .toSorted((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted) || a - b);
    for (const y of new Set(others)) {
      const place = placeAt(y);
      if (place.room >= need) return [place];
    }
    return [first];
  });
}

/**
 * For a number, which is there in any case: where it just touches nothing, as
 * close to the middle as it can be. undefined: there is no such place on the line.
 */
export function placeTight(
  { points, middle }: Route,
  { w, h }: Size,
  obstacles: Ground,
): LabelPlace | undefined {
  const around = ({ x, y }: Point): Rect => ({ x: x - w / 2, y: y - h / 2, w, h });
  const isFree = (at: Point): boolean => obstacles.near(around(at)).length === 0;
  const places = points.slice(1).flatMap((to, index): readonly Point[] => {
    const from = points[index] ?? to;
    const isDown = from.x === to.x;
    const [start, end] = isDown ? inOrder(from.y, to.y) : inOrder(from.x, to.x);
    const [first, last] = [around(from), around(to)];
    const all = obstacles.near({
      x: Math.min(first.x, last.x),
      y: Math.min(first.y, last.y),
      w: Math.abs(to.x - from.x) + w,
      h: Math.abs(to.y - from.y) + h,
    });
    // Right before and right behind each of them; in between, nothing is better.
    const along = all.flatMap((one) =>
      isDown ? [one.y - h / 2, one.y + one.h + h / 2] : [one.x - w / 2, one.x + one.w + w / 2],
    );
    const close = isDown ? middle.y : middle.x;
    return [...along, close, start, end]
      .filter((place) => place >= start && place <= end)
      .map((place) => (isDown ? { x: from.x, y: place } : { x: place, y: from.y }));
  });
  const awayOf = ({ x, y }: Point) => Math.abs(x - middle.x) + Math.abs(y - middle.y);
  const at = places
    .toSorted((a, b) => awayOf(a) - awayOf(b) || a.x - b.x || a.y - b.y)
    .find(isFree);
  return at && { at, room: w };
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

/** What else is there to read on the lines. Without it, a label looks only at the boxes. */
export interface OtherLabels {
  readonly routes: ReadonlyMap<string, Route>;
  /** What stands on a line, or would if it was selected. */
  readonly textOn: (line: SingleLine) => string | undefined;
  /** Objects and links. The name of a link is only there as long as it is selected. */
  readonly selection: ReadonlySet<string>;
  /** The labels before, which are still right unless a line or a box has moved. */
  readonly before?: Labels | undefined;
}

/**
 * The labels of all lines, each worked out when somebody asks: while the graph
 * is small on the screen, nobody does. Equal places stay the same object.
 *
 * Where two of them do not both have room, the first one stays; the other one is
 * in the tooltip of its line. The numbers on merged lines come first, because
 * they are always there, then the interfaces, then links that are selected, each
 * in the order of the lines.
 *
 * An answer belongs to the course of the line and to the text it was asked for:
 * right after a change, a component still asks with what it was drawn with last.
 */
export function createLabels(
  structure: Structure,
  placement: Placement,
  before: Labels['known'] | undefined,
  { before: last, ...others }: Partial<OtherLabels> = {},
): Labels {
  const lines = isGiven(others) ? others : undefined;
  const known = new Map<string, LabelPlace | undefined>();
  const answers = new Map<Route, { readonly need: number; readonly place?: LabelPlace }>();
  let boxes: Obstacles | undefined;
  let lasting = lastingOf(last);
  let all: Written | undefined;

  const groundOfBoxes = () => (boxes ??= new Obstacles(structure, placement));
  const lastingNow = (): Written | undefined => {
    if (!lines) return undefined;
    lasting ??= write(structure.lines, groundOfBoxes(), lines, true);
    return lasting;
  };
  /** With the selected links; on these, a link below the pointer has to look as well. */
  const allNow = (): Written | undefined => {
    const first = lastingNow();
    if (!first || !lines) return undefined;
    all ??= write(structure.lines, first.ground, lines, false);
    return all;
  };
  const labels: Labels = {
    known,
    placeOf: (line, route, need) => {
      const answer = answers.get(route);
      if (answer?.need === need) return answer.place;
      const written = [lastingNow(), allNow()].find(
        (one) => one?.places.get(line)?.route === route,
      );
      const ground = allNow()?.ground ?? groundOfBoxes();
      const place = written ? written.places.get(line)?.place : placeLabel(route, need, ground);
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
  lastingBy.set(labels, () => lasting);
  return labels;
}

/** Labels that keep off each other, and off all that was there before. */
interface Written {
  readonly places: ReadonlyMap<
    string,
    { readonly route: Route; readonly place: LabelPlace | undefined }
  >;
  readonly ground: Ground;
}

const isGiven = (others: Partial<OtherLabels>): others is OtherLabels =>
  others.routes !== undefined && others.textOn !== undefined && others.selection !== undefined;

const lastingBy = new WeakMap<Labels, () => Written | undefined>();
const lastingOf = (labels: Labels | undefined): Written | undefined =>
  labels && lastingBy.get(labels)?.();

/** `isLasting`: those that are always there; otherwise those of selected links. */
function write(
  lines: readonly SceneLine[],
  below: Ground,
  { routes, textOn, selection }: OtherLabels,
  isLasting: boolean,
): Written {
  const places = new Map<
    string,
    { readonly route: Route; readonly place: LabelPlace | undefined }
  >();
  const written = new Nearby<Rect>();
  const ground: Ground = { near: (area) => [...below.near(area), ...written.near([area])] };
  const put = ({ x, y }: Point, { w, h }: Size) => {
    const rect = { x: x - w / 2, y: y - h / 2, w, h };
    written.add(rect, rect);
  };
  for (const line of isLasting ? lines : []) {
    const route = routes.get(line.id);
    if (!route || line.kind !== 'merged') continue;
    const size = { ...COUNT, w: Math.max(COUNT.w, widthOf(String(line.links.length)) + GAP) };
    const place = placeLabel(route, size.w, ground, size.h) ?? placeTight(route, size, ground);
    places.set(line.id, { route, place });
    put(place?.at ?? route.middle, size);
  }
  for (const line of lines) {
    if (line.kind === 'merged' || (line.relation === undefined) !== isLasting) continue;
    if (!isLasting && !selection.has(line.stands)) continue;
    const route = routes.get(line.id);
    const text = textOn(line);
    if (!route || text === undefined) continue;
    const found = placeLabel(route, needOf(text), ground);
    // No wider than its text, so that the next one can use what is left.
    const place = found && { ...found, room: Math.min(found.room, widthOf(text)) };
    places.set(line.id, { route, place });
    if (place) put(place.at, { w: place.room, h: HEIGHT });
  }
  return { places, ground };
}
