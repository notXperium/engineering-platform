// The way of every line: at right angles, from the middle of one side to the
// middle of another (docs/design.md, section 9.4).

import { tokens } from '../tokens/values.ts';
import { Blockers, liesIn, type Blocker } from './blockers.ts';
import { findWay, runsAlong, type Bar, type Field } from './detour.ts';
import { centerOf, GRID, grown, isInside, type Point, type Rect } from './geometry.ts';
import type { Placement } from './placement.ts';
import { stepPath, type LineStart, type Side } from './step-path.ts';
import type { Structure } from './structure.ts';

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
  /** What it was made from, to see whether it still fits. */
  readonly made: Made;
}

interface Made {
  readonly ends: Ends;
  /** The lines before it between the same two boxes. */
  readonly beside: readonly Route[];
  /** Every way that was tried, one after the other; the last one is taken. */
  readonly tried: readonly (readonly Point[])[];
  /** What stood in the way of one of them. */
  readonly inTheWay: ReadonlySet<Blocker>;
}

interface Ends {
  readonly from: Rect;
  readonly to: Rect;
  /** An end that is a point: lines lead to its middle. */
  readonly isFromPoint: boolean;
  readonly isToPoint: boolean;
  readonly lane: number;
}

/** How far a line runs straight before it turns. */
const STUB = tokens['space.6'];
const LANE = 2 * GRID;
/** A line keeps this away from every box that it does not connect. */
const CLEARANCE = tokens['graph.edge.clearance'];
/** The legs of a junction keep this away from its name, which stands close to the point. */
const NAME_GAP = tokens['space.2'];

/** For the ways of a graph, what stood around them when they were found. */
const knownBlockers = new WeakMap<ReadonlyMap<string, Route>, Blockers>();

/**
 * The ways of all lines. `before` is the last result: a way stays the same
 * object unless something has moved that it depends on. The result is the same
 * as without `before`.
 */
export function routeLines(
  structure: Structure,
  placement: Placement,
  before?: ReadonlyMap<string, Route>,
): ReadonlyMap<string, Route> {
  const { boxes, lines } = structure;
  const { onCanvas } = placement;
  const blockersBefore = before && knownBlockers.get(before);
  const blockers = new Blockers(structure, placement, blockersBefore);
  const changes = blockersBefore && blockers.changesSince(blockersBefore);
  const routes = new Map<string, Route>();
  const lanes = lanesOf(lines);
  for (const [index, { id, from, to }] of lines.entries()) {
    const [start, goal] = [onCanvas.get(from), onCanvas.get(to)];
    if (!start || !goal) continue;
    const others = lanes[index] ?? [];
    const beside = others.flatMap((other) => routes.get(lines[other]?.id ?? '') ?? []);
    const known = before?.get(id);
    if (
      known &&
      changes &&
      known.made.ends.from === start &&
      known.made.ends.to === goal &&
      known.made.ends.lane === others.length &&
      isSameList(known.made.beside, beside) &&
      !concerns(changes, known.made)
    ) {
      routes.set(id, known);
      continue;
    }
    const isPoint = (box: string) => boxes.get(box)?.kind === 'junction';
    const ends = {
      from: start,
      to: goal,
      isFromPoint: isPoint(from),
      isToPoint: isPoint(to),
      lane: others.length,
    };
    routes.set(id, routeAround(ends, beside, blockers, [from, to]));
  }
  knownBlockers.set(routes, blockers);
  return routes;
}

/** Whether something came into one of the ways that were tried, or left one. */
function concerns(
  { come, gone }: ReturnType<Blockers['changesSince']>,
  { tried, inTheWay }: Made,
): boolean {
  if (gone.size > 0) for (const blocker of inTheWay) if (gone.has(blocker)) return true;
  return come.some(({ rect }) => tried.some((way) => crosses(way, rect, CLEARANCE)));
}

/** Whether a way comes closer to it than `gap`. */
function crosses(way: readonly Point[], { x, y, w, h }: Rect, gap: number): boolean {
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

/** For the same lines only once: while a box is pulled, only places change. */
const knownLanes = new WeakMap<Structure['lines'], readonly (readonly number[])[]>();
const none: readonly number[] = [];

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

const isSameList = (a: readonly unknown[], b: readonly unknown[]): boolean =>
  a.length === b.length && a.every((entry, index) => entry === b[index]);

/** The direct way, as if there was nothing else. */
export function routeBetween(
  from: Rect,
  to: Rect,
  lane = 0,
  isFromPoint = false,
  isToPoint = false,
): Route {
  const ends = { from, to, isFromPoint, isToPoint, lane };
  const { points, middle } = directWay(ends);
  return routeOf(points, middle, { ends, beside: [], tried: [points], inTheWay: new Set() });
}

function directWay({ from, to, isFromPoint, isToPoint, lane }: Ends) {
  const [start, goal] = sidesOf(from, to, lane);
  const a = isFromPoint ? { ...start, ...centerOf(from) } : start;
  const b = isToPoint ? { ...goal, ...centerOf(to) } : goal;
  const { path, middle } = stepPath(a, b, STUB + Math.floor(lane / 3) * LANE);
  return { points: pointsOf(path), middle, sides: [a.side, b.side] as const };
}

function routeOf(points: readonly Point[], middle: Point, made: Made): Route {
  const [first, ...others] = points.map(({ x, y }) => `${String(x)},${String(y)}`);
  return {
    path: `M${first ?? ''}${others.map((point) => `L${point}`).join('')}`,
    points,
    stretches: stretchesOf(points),
    middle,
    made,
  };
}

/**
 * The direct way if it is free. Otherwise the best way around everything that
 * stands in it; if something else stands in that one, around this as well, and
 * so on. As every way is the best one around only a part of all boxes, the
 * first one that is free is the best one of all. And it depends on nothing that
 * none of these ways has met.
 */
function routeAround(
  ends: Ends,
  beside: readonly Route[],
  blockers: Blockers,
  [from, to]: readonly [string, string],
): Route {
  const direct = directWay(ends);
  const tried: (readonly Point[])[] = [direct.points];
  const inTheWay = new Set<Blocker>();
  const isOwn = ({ id }: Blocker) => id === from || id === to;
  const mayCross = ({ isFrame, rect }: Blocker) =>
    isFrame && (liesIn(ends.from, rect) || liesIn(ends.to, rect));
  /** What a way meets and must not. */
  const met = (way: readonly Point[]): readonly Blocker[] => {
    const near = new Set<Blocker>();
    for (let index = 1; index < way.length; index++) {
      const [a, b] = [way[index - 1], way[index]];
      if (a && b) blockers.along(a, b, CLEARANCE, near);
    }
    const found = [...near].filter(
      (one) => !isOwn(one) && (!mayCross(one) || runsAlongEdge(way, edgesOf(one.rect))),
    );
    // Whatever lies in a box that is in the way is out of the way with it.
    return found.filter(
      ({ rect }, index) =>
        !found.some(
          (other, at) =>
            at !== index &&
            !mayCross(other) &&
            isInside(rect, other.rect) &&
            // Of two at the same place, one stays.
            (at < index || !isInside(other.rect, rect)),
        ),
    );
  };
  const done = (points: readonly Point[], middle: Point) =>
    routeOf(points, middle, { ends, beside, tried, inTheWay });

  let next = met(direct.points);
  const own = ownField(ends, [blockers.get(from), blockers.get(to)]);
  const isBesideFree = !beside.some(({ points }) =>
    runsAlongEdge(direct.points, barsAlong(points, 0)),
  );
  if (
    next.length === 0 &&
    isBesideFree &&
    !own.solid.some((rect) => crosses(direct.points, rect, 0))
  ) {
    return done(direct.points, direct.middle);
  }

  const task = {
    starts: startsAt(ends.from, ends.isFromPoint, direct.sides[0], isInside(ends.to, ends.from)),
    goals: startsAt(ends.to, ends.isToPoint, direct.sides[1], isInside(ends.from, ends.to)),
    homes: own.blocks.map(onPixels),
    stub: { least: CLEARANCE, wanted: STUB },
  };
  for (const trimmed of beside.length > 0 ? [0, CLEARANCE, Infinity] : [0]) {
    const lanes = beside.flatMap(({ points }) => barsAlong(points, trimmed));
    for (;;) {
      for (const one of next) inTheWay.add(one);
      const way = findWay(task, fieldOf(inTheWay, mayCross, lanes));
      if (!way) break;
      tried.push(way);
      next = met(way);
      if (next.length === 0) return done(way, middleOf(way));
    }
  }
  return done(direct.points, direct.middle);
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
  [first, second]: readonly [Blocker | undefined, Blocker | undefined],
): OwnField {
  const fieldAt = (place: Rect, other: Rect, isPoint: boolean, blocker: Blocker | undefined) => {
    if (isPoint) {
      const name = blocker ? [grown(nameBeside(place, blocker.rect), NAME_GAP)] : [];
      return { blocks: name, solid: name };
    }
    // From the edge of a frame to something in it, nothing leads outside.
    if (isInside(other, place)) return { blocks: outsideOf(place), solid: [] };
    return { blocks: [grown(place, CLEARANCE)], solid: [place] };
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
  const { x, y, w, h } = grown(frame, -CLEARANCE);
  return [
    { x: x - FAR, y: y - FAR, w: FAR, h: h + 2 * FAR },
    { x: x + w, y: y - FAR, w: FAR, h: h + 2 * FAR },
    { x: x - FAR, y: y - FAR, w: w + 2 * FAR, h: FAR },
    { x: x - FAR, y: y + h, w: w + 2 * FAR, h: FAR },
  ];
}

function fieldOf(
  inTheWay: Iterable<Blocker>,
  mayCross: (one: Blocker) => boolean,
  lanes: readonly Bar[],
): Field {
  const [blocks, bars] = [[] as Rect[], [...lanes]];
  for (const one of inTheWay) {
    if (mayCross(one)) bars.push(...edgesOf(one.rect));
    else blocks.push(grown(one.rect, CLEARANCE));
  }
  return { blocks: blocks.map(onPixels), bars, gap: CLEARANCE };
}

/** Lines run on whole pixels; a junction lies between two. */
function onPixels({ x, y, w, h }: Rect): Rect {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  return { x: left, y: top, w: Math.ceil(x + w) - left, h: Math.ceil(y + h) - top };
}

const edgesOf = ({ x, y, w, h }: Rect): readonly Bar[] => [
  { isAcross: true, at: y, from: x, to: x + w },
  { isAcross: true, at: y + h, from: x, to: x + w },
  { isAcross: false, at: x, from: y, to: y + h },
  { isAcross: false, at: x + w, from: y, to: y + h },
];

/** Where another line runs, without this much at both of its ends. */
function barsAlong(way: readonly Point[], trimmed: number): readonly Bar[] {
  return way.slice(1).flatMap((to, index): readonly Bar[] => {
    const from = way[index] ?? to;
    const isAcross = from.y === to.y;
    const [start, end] = isAcross ? [from.x, to.x] : [from.y, to.y];
    const step = Math.sign(end - start) * trimmed;
    const first = index === 0 ? start + step : start;
    const last = index === way.length - 2 ? end - step : end;
    if ((last - first) * (end - start) <= 0) return [];
    const at = isAcross ? from.y : from.x;
    return [{ isAcross, at, from: Math.min(first, last), to: Math.max(first, last) }];
  });
}

function runsAlongEdge(way: readonly Point[], bars: readonly Bar[]): boolean {
  return way.slice(1).some((to, index) => {
    const from = way[index] ?? to;
    const [left, right] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
    const [top, bottom] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
    return bars.some((bar) => runsAlong(left, top, right, bottom, bar, CLEARANCE));
  });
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
