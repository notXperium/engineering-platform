// Where everything lies. A stored place counts; whatever has none is put into
// rows, the same way every time (01-datenschema.md, section 7.6). A frame is as
// big as what is inside of it, and never smaller than the user has made it.

import type { Id } from '@platform/core/model';
import { tokens } from '../tokens/values.ts';
import {
  areClose,
  boxSize,
  centerOf,
  GRID,
  HEADER,
  isSameRect,
  layerNodeSize,
  minus,
  PADDING,
  plus,
  snap,
  snapUp,
  type Point,
  type Rect,
  type Size,
} from './geometry.ts';
import { withName } from './labels.ts';
import { Nearby } from './nearby.ts';
import { DRAFT, type SceneBox, type Structure } from './structure.ts';
import type { Place } from './view-settings.ts';

export interface Placement {
  /** Counted from the corner of the frame around it, or on the canvas. */
  readonly inFrame: ReadonlyMap<string, Rect>;
  readonly onCanvas: ReadonlyMap<string, Rect>;
}

/** Between two boxes in a row and in a column, as in the pattern (03-systemgraph.html). */
const COLUMN_GAP = 7.5 * PADDING;
const ROW_GAP = 3 * PADDING;
const COLUMN = snapUp(boxSize.w + COLUMN_GAP);
const ROW = snapUp(boxSize.h + ROW_GAP);
/** A frame is about this many times as wide as high, but never narrower than this. */
const PROPORTION = 1.6;
const FEWEST_COLUMNS = 3;
/** Where the first box in a frame lies. */
export const FIRST: Point = { x: PADDING, y: snapUp(HEADER + PADDING) };
/** Between the device and the objects of a layer: the lines need room. */
const LAYER_GAP = snapUp(boxSize.w);
const LAYER_ROW = snapUp(layerNodeSize.h + tokens['space.5']);

const JUNCTION = tokens['graph.junction.size'];
/** In steps of this size, a free place for a junction is looked for. */
const JUNCTION_STEP: Size = { w: 16 * GRID, h: 4 * GRID };
/** Its lines, and those that pass by, get through on every side. */
const JUNCTION_GAP = 2 * tokens['graph.edge.clearance'];

export const smallestFrame: Size = {
  w: boxSize.w + 2 * PADDING,
  h: HEADER + boxSize.h + 2 * PADDING,
};
/** The device has room for a few boxes from the start. */
const smallestRoot: Size = {
  w: FIRST.x + 2 * COLUMN + boxSize.w + PADDING,
  h: FIRST.y + 2 * ROW + boxSize.h + PADDING,
};

export function placeBoxes(
  { boxes, lines, root }: Structure,
  places: ReadonlyMap<string, Place>,
  before?: Placement,
): Placement {
  const inFrame = new Map<string, Rect>();
  const inside = Map.groupBy(boxes.values(), ({ parent }) => parent);
  /** The boxes at the ends of each junction. */
  const ends = new Map<string, string[]>();
  for (const { from, to } of lines) {
    if (boxes.get(from)?.kind === 'junction') ends.set(from, [...(ends.get(from) ?? []), to]);
  }

  const sizeOf = (box: SceneBox): Size => {
    if (box.kind === 'layer') return layerNodeSize;
    return box.kind === 'frame' ? fillFrame(box) : boxSize;
  };

  const fillFrame = ({ id, isRoot }: SceneBox): Size => {
    const content = inside.get(id) ?? [];
    const { w = 0, h = 0 } = places.get(id) ?? {};
    const rects = [
      // Rows as wide as the user has made the frame
      ...placeElements(content.filter(isElement), FIRST, w - 2 * PADDING),
      ...placeRest(content, inFrame),
    ];
    const smallest = isRoot ? smallestRoot : smallestFrame;
    return {
      w: Math.max(smallest.w, w, ...rects.map((rect) => Math.ceil(rect.x + rect.w) + PADDING)),
      h: Math.max(smallest.h, h, ...rects.map((rect) => Math.ceil(rect.y + rect.h) + PADDING)),
    };
  };

  const placeElements = (
    content: readonly SceneBox[],
    start: Point,
    width: number,
    around: readonly Item[] = [],
  ) => {
    const items = content.map((box) => ({ id: box.id, size: sizeOf(box), at: places.get(box.id) }));
    const room = makeRoom([...around, ...items], places);
    const found = inRows(
      items.map((item) => ({ ...item, at: item.at && (room.get(item.id) ?? item.at) })),
      start,
      width,
    );
    for (const [id, rect] of found) inFrame.set(id, rect);
    return [...found.values()];
  };

  /** Open ends and junctions; they lie where the elements leave room. */
  const placeRest = (content: readonly SceneBox[], known: ReadonlyMap<string, Rect>) => {
    const elements = content.filter(isElement).flatMap(({ id }) => known.get(id) ?? []);
    const found: Rect[] = [];
    const put = (id: string, rect: Rect) => {
      inFrame.set(id, rect);
      found.push(rect);
    };
    const openAt = new Map<string, number>();
    // A junction with its name; those with a stored place have theirs already.
    const taken = new Nearby<Rect>();
    const take = (rect: Rect) => {
      taken.add(rect, rect);
    };
    elements.forEach(take);
    for (const { id, kind, object } of content) {
      const at = kind === 'junction' ? places.get(id) : undefined;
      if (at) take(withName(junctionRect(at), object));
    }
    for (const box of content) {
      if (box.kind === 'open-end' && box.at !== undefined) {
        const from = known.get(box.at);
        const count = openAt.get(box.at) ?? 0;
        openAt.set(box.at, count + 1);
        if (from) put(box.id, openEnd(from, count));
      }
      if (box.kind === 'junction') {
        const at = places.get(box.id);
        const between = (ends.get(box.id) ?? []).flatMap(
          (end) => rectIn(boxes, known, end, box.parent) ?? [],
        );
        // On the canvas there is no edge that it has to stay away from.
        const corner = box.parent === undefined ? undefined : FIRST;
        const sizeAt = (point: Point) => withName(junctionRect(point), box.object);
        const point = at ?? freePoint(between, taken, sizeAt, corner);
        if (!at) take(sizeAt(point));
        put(box.id, junctionRect(point));
      }
    }
    return found;
  };

  const top = inside.get(undefined) ?? [];
  const device = boxes.get(root ?? '');
  let deviceRect: Rect = { x: 0, y: 0, w: 0, h: 0 };
  if (device) {
    const { x = 0, y = 0 } = places.get(device.id) ?? {};
    deviceRect = { x, y, ...sizeOf(device) };
    inFrame.set(device.id, deviceRect);
  }
  placeElements(
    top.filter((box) => isElement(box) && box !== device),
    { x: deviceRect.x, y: snapUp(deviceRect.y + deviceRect.h + 2 * PADDING) },
    deviceRect.w,
    device ? [{ id: device.id, size: deviceRect, at: deviceRect }] : [],
  );
  for (const side of ['left', 'right'] as const) {
    const layer = top.filter((box) => box.side === side);
    for (const [index, { id }] of layer.entries()) {
      const x =
        side === 'left'
          ? deviceRect.x - LAYER_GAP - layerNodeSize.w
          : deviceRect.x + deviceRect.w + LAYER_GAP;
      const at = places.get(id) ?? { x: snap(x), y: deviceRect.y + index * LAYER_ROW };
      inFrame.set(id, { x: at.x, y: at.y, ...layerNodeSize });
    }
  }
  placeRest(top, inFrame);

  return complete(boxes, inFrame, before);
}

/** The same with some boxes somewhere else; what is inside of them comes along. */
export function moveBoxes(
  { boxes }: Structure,
  placement: Placement,
  /** Their corners on the canvas. */
  moved: ReadonlyMap<string, Point>,
): Placement {
  if (moved.size === 0) return placement;
  const inFrame = new Map(placement.inFrame);
  const onCanvas = new Map(placement.onCanvas);
  for (const { id, parent } of boxes.values()) {
    const rect = inFrame.get(id);
    if (!rect) continue;
    const frame = parent === undefined ? origin : (onCanvas.get(parent) ?? origin);
    const target = moved.get(id);
    if (target) inFrame.set(id, { ...rect, ...minus(target, frame) });
    const now = { ...rect, ...(target ?? plus(rect, frame)) };
    const before = onCanvas.get(id);
    if (!before || !isSameRect(before, now)) onCanvas.set(id, now);
  }
  return { inFrame, onCanvas };
}

/** What is stored for a box that lies there: its corner, or the middle of a junction. */
export function placeOf(box: Pick<SceneBox, 'kind'>, rect: Rect): Point {
  const { x, y } = box.kind === 'junction' ? centerOf(rect) : rect;
  return { x: Math.round(x), y: Math.round(y) };
}

const origin: Point = { x: 0, y: 0 };

const isElement = ({ kind, id }: SceneBox): boolean =>
  id === DRAFT || kind === 'box' || kind === 'frame' || kind === 'collapsed';

function complete(
  boxes: Structure['boxes'],
  inFrame: Map<string, Rect>,
  before: Placement | undefined,
): Placement {
  const onCanvas = new Map<string, Rect>();
  const keep = (known: ReadonlyMap<string, Rect> | undefined, id: string, rect: Rect) => {
    const old = known?.get(id);
    return old && isSameRect(old, rect) ? old : rect;
  };
  for (const { id, parent } of boxes.values()) {
    const rect = inFrame.get(id);
    if (!rect) continue;
    inFrame.set(id, keep(before?.inFrame, id, rect));
    const frame = parent === undefined ? origin : (onCanvas.get(parent) ?? origin);
    onCanvas.set(id, keep(before?.onCanvas, id, { ...rect, ...plus(rect, frame) }));
  }
  return { inFrame, onCanvas };
}

interface Item {
  readonly id: string;
  readonly size: Size;
  readonly at: Point | undefined;
}

/**
 * A frame can be bigger than it was when the boxes next to it got their places:
 * it was expanded, or something came into it. Then those to its right and below
 * make room, all by the same distance. Only the drawing changes; when the frame
 * is small again, everything lies where it was.
 */
function makeRoom(
  items: readonly Item[],
  places: ReadonlyMap<string, Place>,
): ReadonlyMap<string, Rect> {
  const rects = new Map<string, Rect>(
    items.flatMap(({ id, size, at }) => (at ? [[id, { x: at.x, y: at.y, ...size }] as const] : [])),
  );
  if (rects.size < 2) return rects;
  const inOrder = [...rects].toSorted(([, a], [, b]) => a.y - b.y || a.x - b.x);
  for (const [id] of inOrder) {
    const { w = boxSize.w, h = boxSize.h } = places.get(id) ?? {};
    for (const axis of ['x', 'y'] as const) {
      const frame = rects.get(id);
      if (!frame || (axis === 'x' ? frame.w <= w : frame.h <= h)) continue;
      const edge = axis === 'x' ? frame.x + w : frame.y + h;
      const end = axis === 'x' ? frame.x + frame.w : frame.y + frame.h;
      const isInTheWay = ([other, rect]: readonly [string, Rect]) =>
        other !== id && rect[axis] >= edge && areClose(frame, rect, PADDING);
      const first = [...rects].filter(isInTheWay);
      if (first.length === 0) continue;
      const by = snapUp(Math.max(...first.map(([, rect]) => end + PADDING - rect[axis])));
      const queue = first.map(([other]) => other);
      const moved = new Set(queue);
      for (const other of queue) {
        const rect = rects.get(other);
        if (!rect) continue;
        const now = { ...rect, [axis]: rect[axis] + by };
        rects.set(other, now);
        for (const [next, there] of rects) {
          if (next === id || moved.has(next) || there[axis] < rect[axis]) continue;
          if (!areClose(now, there, PADDING)) continue;
          moved.add(next);
          queue.push(next);
        }
      }
    }
  }
  return rects;
}

/**
 * One row after the other. A box with a stored place keeps the gap it would
 * have in its row, so that moving one box leaves the others where they are.
 */
function inRows(items: readonly Item[], start: Point, width: number): ReadonlyMap<string, Rect> {
  const found = new Map<string, Rect>();
  const fixed: Rect[] = [];
  let area = 0;
  for (const { id, size, at } of items) {
    area += snapUp(size.w + COLUMN_GAP) * snapUp(size.h + ROW_GAP);
    if (!at) continue;
    const rect = { x: at.x, y: at.y, ...size };
    found.set(id, rect);
    fixed.push(rect);
  }
  const natural = Math.max(FEWEST_COLUMNS, Math.ceil(Math.sqrt(area * PROPORTION) / COLUMN));
  // A narrow frame has fewer; in a wider one the boxes stay where they are.
  const fitting = Math.max(1, Math.floor((width + COLUMN_GAP) / COLUMN));
  const columns = width > 0 ? Math.min(natural, fitting) : natural;
  const rows = createRows(start, columns * COLUMN);

  const late: Item[] = [];
  for (const item of items) {
    const rect = rows.next(item.size);
    if (item.at) continue;
    if (fixed.some((other) => areClose(rect, other, PADDING))) late.push(item);
    else found.set(item.id, rect);
  }
  if (late.length > 0) {
    const below = Math.max(rows.end(), ...fixed.map(({ y, h }) => snapUp(y + h + ROW_GAP)));
    const more = createRows({ x: start.x, y: below }, columns * COLUMN);
    for (const { id, size } of late) found.set(id, more.next(size));
  }
  // In the order of the boxes, not in the order in which they found their place.
  return new Map(items.flatMap(({ id }) => [[id, found.get(id)] as const]).filter(hasRect));
}

const hasRect = (entry: readonly [string, Rect | undefined]): entry is readonly [string, Rect] =>
  entry[1] !== undefined;

function createRows(start: Point, width: number) {
  let { x, y } = start;
  let height = 0;
  return {
    next: (size: Size): Rect => {
      if (x > start.x && x + size.w > start.x + width) {
        x = start.x;
        y += height;
        height = 0;
      }
      const rect = { x, y, ...size };
      x += snapUp(size.w + COLUMN_GAP);
      height = Math.max(height, snapUp(size.h + ROW_GAP));
      return rect;
    },
    end: () => y + height,
  };
}

function openEnd(from: Rect, count: number): Rect {
  const middle = centerOf(from).y + count * 2 * GRID;
  return {
    x: from.x + from.w + tokens['space.8'],
    y: middle - JUNCTION / 2,
    w: JUNCTION,
    h: JUNCTION,
  };
}

const junctionRect = ({ x, y }: Point): Rect => ({
  x: x - JUNCTION / 2,
  y: y - JUNCTION / 2,
  w: JUNCTION,
  h: JUNCTION,
});

/** A box somewhere below this frame, as seen from the frame. */
function rectIn(
  boxes: Structure['boxes'],
  known: ReadonlyMap<string, Rect>,
  id: string,
  frame: Id | undefined,
): Rect | undefined {
  let rect = known.get(id);
  let above = boxes.get(id)?.parent;
  while (rect && above !== frame && above !== undefined) {
    const around = known.get(above);
    if (!around) return undefined;
    rect = { ...rect, ...plus(rect, around) };
    above = boxes.get(above)?.parent;
  }
  return rect;
}

/** In the middle of the ends, or as near to it as there is nothing else. */
function freePoint(
  ends: readonly Rect[],
  taken: Nearby<Rect>,
  /** What lies there if the point does, with its name. */
  sizeAt: (point: Point) => Rect,
  corner: Point = { x: -Infinity, y: -Infinity },
): Point {
  const centers = ends.map(centerOf);
  const mean = (values: readonly number[]) =>
    snap(values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length));
  const wanted = { x: mean(centers.map(({ x }) => x)), y: mean(centers.map(({ y }) => y)) };
  const isFree = (point: Point): boolean => {
    if (point.x < corner.x || point.y < corner.y) return false;
    return taken.isFree(sizeAt(point), JUNCTION_GAP);
  };
  if (isFree(wanted)) return wanted;
  const column = Math.floor(wanted.x / JUNCTION_STEP.w);
  const row = Math.floor(wanted.y / JUNCTION_STEP.h);
  for (let distance = 0; distance < MOST_RINGS; distance++) {
    for (const [right, down] of ring(distance)) {
      const point = {
        x: (column + right) * JUNCTION_STEP.w + 2 * GRID,
        y: (row + down) * JUNCTION_STEP.h + 2 * GRID,
      };
      if (isFree(point)) return point;
    }
  }
  return wanted;
}

const MOST_RINGS = 60;

/** The cells that lie this far away, in every direction. */
function* ring(distance: number): Generator<readonly [number, number]> {
  if (distance === 0) yield [0, 0];
  for (let step = -distance; step < distance; step++) {
    yield [step, -distance];
    yield [distance, step];
    yield [-step, distance];
    yield [-distance, -step];
  }
}
