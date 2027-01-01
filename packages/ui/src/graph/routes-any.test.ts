// What holds for the lines of any graph, wherever its boxes lie (docs/design.md,
// 9.4, "Ausweichen"): with a fixed start value, against a search that knows
// nothing of the real one and looks at every place at which a line could turn.

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { centerOf, contains, grown, HEADER, type Point, type Rect } from './geometry.ts';
import { moveBoxes, type Placement } from './placement.ts';
import { routeBetween, routeLines, type Limits, type Route } from './routes.ts';
import type { SceneBox, SceneLine, Structure } from './structure.ts';
import { CLEARANCE, comesClose, cornersOf, piecesOf, trespasses } from './test-lines.ts';

interface Scene {
  readonly structure: Structure;
  readonly placement: Placement;
}

// ------------------------------------------------------------------- a scene

interface Made {
  /** In cells of a table, so that nothing lies on anything else. */
  readonly cells: readonly {
    readonly isThere: boolean;
    readonly isFrame: boolean;
    readonly at: readonly [number, number];
    readonly size: readonly [number, number];
    readonly inside: readonly boolean[];
  }[];
  /** Behind each column and each row, in turn. */
  readonly gaps: readonly number[];
  readonly lines: readonly (readonly [number, number])[];
}

const COLUMNS = 4;
const FRAME = { w: 192, h: 136 };
const anyScene: fc.Arbitrary<Made> = fc.record({
  cells: fc.array(
    fc.record({
      isThere: fc.boolean(),
      isFrame: fc.integer({ min: 0, max: 3 }).map((one) => one === 0),
      // In steps of the grid; half of a side lies on it as well.
      at: fc.tuple(fc.nat({ max: 6 }), fc.nat({ max: 6 })),
      size: fc.tuple(fc.integer({ min: 2, max: 12 }), fc.integer({ min: 2, max: 6 })),
      inside: fc.array(fc.boolean(), { minLength: 4, maxLength: 4 }),
    }),
    { minLength: 6, maxLength: 16 },
  ),
  gaps: fc.constantFrom([8], [16], [24], [48]),
  lines: fc.array(fc.tuple(fc.nat(), fc.nat()), { minLength: 1, maxLength: 6 }),
});

/** Big boxes close together: most gaps let no line through, and the others lead here and there. */
const anyDenseScene: fc.Arbitrary<Made> = fc.record({
  cells: fc.array(
    fc.record({
      isThere: fc.integer({ min: 0, max: 7 }).map((one) => one > 0),
      isFrame: fc.integer({ min: 0, max: 7 }).map((one) => one === 0),
      // Mostly where the cell begins, so that the gaps stay narrow.
      at: fc.tuple(fc.constantFrom(0, 0, 6), fc.constantFrom(0, 0, 6)),
      size: fc.tuple(fc.constantFrom(12, 12, 9), fc.constantFrom(8, 8, 6)),
      inside: fc.array(fc.boolean(), { minLength: 4, maxLength: 4 }),
    }),
    { minLength: 12, maxLength: 20 },
  ),
  gaps: fc.array(fc.constantFrom(-40, -40, -32, -24), { minLength: 3, maxLength: 5 }),
  lines: fc.array(fc.tuple(fc.nat(), fc.nat()), { minLength: 4, maxLength: 8 }),
});

function sceneOf({ cells, gaps, lines }: Made): Scene {
  const boxes = new Map<string, SceneBox>();
  const onCanvas = new Map<string, Rect>();
  const add = (id: string, kind: SceneBox['kind'], rect: Rect, parent?: string) => {
    boxes.set(id, { id, kind, parent, object: undefined } as SceneBox);
    onCanvas.set(id, rect);
  };
  const gapAt = (index: number) => gaps[index % gaps.length] ?? 0;
  /** Where a column or a row of this size begins; each has room to lie here or there. */
  const startOf = (index: number, size: number): number =>
    Array.from({ length: index }, (_, before) => size + 6 * 8 + gapAt(before)).reduce(
      (sum, one) => sum + one,
      0,
    );
  for (const [index, { isThere, isFrame, at, size, inside }] of cells.entries()) {
    if (!isThere) continue;
    const id = `box ${String(index)}`;
    const corner = {
      x: startOf(index % COLUMNS, FRAME.w) + at[0] * 8,
      y: startOf(Math.floor(index / COLUMNS), FRAME.h) + at[1] * 8,
    };
    if (!isFrame) {
      add(id, 'box', { ...corner, w: size[0] * 16, h: size[1] * 16 });
      continue;
    }
    add(id, 'frame', { ...corner, ...FRAME });
    for (const [place, isInside] of inside.entries()) {
      if (!isInside) continue;
      const [column, row] = [place % 2, Math.floor(place / 2)];
      const rect = { x: corner.x + 16 + column * 88, y: corner.y + 40 + row * 44, w: 64, h: 32 };
      add(`${id}.${String(place)}`, 'box', rect, id);
    }
  }
  const ids = [...boxes.keys()];
  const found = lines.flatMap(([one, other], index): readonly SceneLine[] => {
    const [from, to] = [ids[one % ids.length], ids[other % ids.length]];
    // From a frame to something in it is another matter: nothing stands outside.
    if (!from || !to || from === to || from.startsWith(to) || to.startsWith(from)) return [];
    return [{ id: `line ${String(index)}`, from, to } as SceneLine];
  });
  return {
    structure: { boxes, lines: found } as unknown as Structure,
    placement: { inFrame: onCanvas, onCanvas },
  };
}

// ------------------------------------------------------------ the other search

const sides = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
type Side = (typeof sides)[number];

const portOf = ({ x, y, w, h }: Rect, [right, down]: Side): Point => ({
  x: x + ((1 + right) * w) / 2,
  y: y + ((1 + down) * h) / 2,
});

interface Cost {
  readonly corners: number;
  readonly length: number;
}

/**
 * The fewest corners and, with so many, the shortest length of any way between
 * these two boxes that is free. Every line leaves its box for at least `stub`.
 */
function bestOf(scene: Scene, line: SceneLine, stub: number, only?: readonly [Side, Side]) {
  const { blocks, edges, from, to } = surroundings(scene, line);
  const homes = [grown(from, CLEARANCE), grown(to, CLEARANCE)];
  const isFree = (a: Point, b: Point, rects: readonly Rect[]): boolean => {
    const [piece] = piecesOf([a, b]);
    return (
      piece !== undefined &&
      !rects.some((rect) => comesClose(piece, rect, 0)) &&
      !runsOn(piece, edges)
    );
  };
  const starts = (rect: Rect, allowed: Side | undefined) =>
    (allowed ? [allowed] : sides).flatMap((side) => {
      const port = portOf(rect, side);
      const out = { x: port.x + side[0] * stub, y: port.y + side[1] * stub };
      return isFree(port, out, blocks) ? [{ ...out, side, port }] : [];
    });
  const [first, last] = [starts(from, only?.[0]), starts(to, only?.[1])];
  const places = [...blocks, ...homes, ...edges.map(({ area }) => area)];
  const listOf = (values: readonly number[]) => [...new Set(values)].toSorted((a, b) => a - b);
  const xs = listOf([
    ...[...first, ...last].map(({ x }) => x),
    ...places.flatMap(({ x, w }) => [x, x + w]),
  ]);
  const ys = listOf([
    ...[...first, ...last].map(({ y }) => y),
    ...places.flatMap(({ y, h }) => [y, y + h]),
  ]);

  /** Where a line leaves its box or enters the other one; nothing runs back there. */
  const ends = [...first, ...last].flatMap(({ port, x, y }) => piecesOf([port, { x, y }]));
  const runsBack = (a: Point, b: Point): boolean =>
    ends.some(({ x, y, w, h }) =>
      w > 0
        ? a.y === y && b.y === y && Math.min(a.x, b.x) < x + w && Math.max(a.x, b.x) > x
        : a.x === x && b.x === x && Math.min(a.y, b.y) < y + h && Math.max(a.y, b.y) > y,
    );
  const all = [...homes, ...blocks];
  // Places have numbers: this test looks at millions of them.
  const [columns, rows] = [
    new Map(xs.map((x, at) => [x, at])),
    new Map(ys.map((y, at) => [y, at])),
  ];
  const placeOf = ({ x, y }: Point) => (columns.get(x) ?? 0) * ys.length + (rows.get(y) ?? 0);
  const pointOf = (place: number): Point => ({
    x: xs[Math.floor(place / ys.length)] ?? 0,
    y: ys[place % ys.length] ?? 0,
  });
  /** How long the step from a place to the next one is, or undefined if nothing may run there. */
  const steps = [new Map<number, number | undefined>(), new Map<number, number | undefined>()];
  const stepFrom = (place: number, isAcross: boolean): number | undefined => {
    const known = steps[isAcross ? 1 : 0];
    if (known?.has(place)) return known.get(place);
    const [a, b] = [pointOf(place), pointOf(place + (isAcross ? ys.length : 1))];
    const length = b.x - a.x + b.y - a.y;
    const found = isFree(a, b, all) && !runsBack(a, b) ? length : undefined;
    known?.set(place, found);
    return found;
  };

  // At each place, for both ways to run there, what is known to be enough.
  const known = [new Map<number, Cost>(), new Map<number, Cost>()];
  const costAt = (place: number, isAcross: boolean) => known[isAcross ? 1 : 0]?.get(place);
  const isLess = (a: Cost, b: Cost | undefined) =>
    !b || a.corners < b.corners || (a.corners === b.corners && a.length < b.length);
  interface Reached {
    readonly place: number;
    readonly isAcross: boolean;
  }
  /** With as many corners as now, and with one more. */
  const open: Reached[] = [];
  let turned: Reached[] = [];
  const reach = (place: number, isAcross: boolean, cost: Cost, into: Reached[]) => {
    if (!isLess(cost, costAt(place, isAcross))) return;
    known[isAcross ? 1 : 0]?.set(place, cost);
    into.push({ place, isAcross });
  };
  for (const one of first)
    reach(placeOf(one), one.side[0] !== 0, { corners: 0, length: stub }, open);
  while (open.length > 0) {
    for (let now = open.pop(); now; now = open.pop()) {
      const { place, isAcross } = now;
      const cost = costAt(place, isAcross);
      if (!cost) continue;
      turned.push(now);
      const at = isAcross ? Math.floor(place / ys.length) : place % ys.length;
      const wide = isAcross ? ys.length : 1;
      const ahead = at + 1 < (isAcross ? xs : ys).length ? stepFrom(place, isAcross) : undefined;
      const back = at > 0 ? stepFrom(place - wide, isAcross) : undefined;
      if (ahead !== undefined)
        reach(place + wide, isAcross, { ...cost, length: cost.length + ahead }, open);
      if (back !== undefined)
        reach(place - wide, isAcross, { ...cost, length: cost.length + back }, open);
    }
    // Only now is the length to each of them the shortest one with so many corners.
    for (const { place, isAcross } of turned) {
      const cost = costAt(place, isAcross);
      if (cost) reach(place, !isAcross, { ...cost, corners: cost.corners + 1 }, open);
    }
    turned = [];
  }
  let best: Cost | undefined;
  for (const { side, x, y } of last) {
    const cost = costAt(placeOf({ x, y }), side[0] !== 0);
    const whole = cost && { ...cost, length: cost.length + stub };
    if (whole && isLess(whole, best)) best = whole;
  }
  return best;
}

/** What a line must keep off, each with the clearance around it, and the edges that it may only cross. */
function surroundings({ structure, placement: { onCanvas } }: Scene, line: SceneLine) {
  const rect = (id: string): Rect => onCanvas.get(id) ?? { x: 0, y: 0, w: 0, h: 0 };
  const [from, to] = [rect(line.from), rect(line.to)];
  const blocks: Rect[] = [];
  const edges: Edge[] = [];
  for (const { id, kind } of structure.boxes.values()) {
    if (id === line.from || id === line.to) continue;
    const { x, y, w, h } = rect(id);
    if (kind === 'frame' && [from, to].some((end) => contains(rect(id), centerOf(end)))) {
      const wide = 2 * CLEARANCE;
      // The upper one with the header, in which the title stands.
      edges.push({ isAcross: true, area: { x, y: y - CLEARANCE, w, h: CLEARANCE + HEADER + 4 } });
      edges.push({ isAcross: true, area: { x, y: y + h - CLEARANCE, w, h: wide } });
      edges.push({ isAcross: false, area: { x: x - CLEARANCE, y, w: wide, h } });
      edges.push({ isAcross: false, area: { x: x + w - CLEARANCE, y, w: wide, h } });
    } else {
      blocks.push(grown(rect(id), CLEARANCE));
    }
  }
  return { blocks, edges, from, to };
}

/** Around an edge that may be crossed: in there, nothing runs along it. */
interface Edge {
  readonly isAcross: boolean;
  readonly area: Rect;
}

const runsOn = (piece: Rect, edges: readonly Edge[]): boolean =>
  edges.some(({ isAcross, area }) => {
    const isAlong = isAcross ? piece.w > 0 : piece.h > 0;
    return isAlong && comesClose(piece, area, 0);
  });

// ------------------------------------------------------------------- the rules

const costOf = (points: readonly Point[]): Cost => ({
  corners: points.length - 2,
  length: piecesOf(points).reduce((sum, { w, h }) => sum + w + h, 0),
});
const pathsOf = (routes: ReadonlyMap<string, Route>) =>
  [...routes].map(([id, { path }]) => [id, path]);
const SEED = 20_261_231;
const RUNS = 150;
const DENSE_RUNS = 80;
const sideAt = (box: Rect, at: Point | undefined): Side | undefined =>
  sides.find((side) => {
    const port = portOf(box, side);
    return port.x === at?.x && port.y === at.y;
  });

/** Every line of a scene against the other search. Counts the corners of those that go around something. */
function checkLines(made: Made, count: (corners: number) => void): void {
  const scene = sceneOf(made);
  const { structure, placement } = scene;
  // Two lines between the same boxes keep off each other, too: that is another rule.
  const pairs = new Set<string>();
  const lines = structure.lines.filter(({ from, to }) => {
    const pair = [from, to].toSorted().join(' ');
    return pairs.size < pairs.add(pair).size;
  });
  const one = { ...structure, lines };
  const routes = routeLines(one, placement);
  for (const line of lines) {
    const [from, to] = [placement.onCanvas.get(line.from), placement.onCanvas.get(line.to)];
    const route = routes.get(line.id);
    if (!from || !to || !route) throw new Error('Nothing to look at');
    const points = cornersOf(route.path);
    const direct = routeBetween(from, to).path;
    const best = bestOf(scene, line, CLEARANCE);
    if (!best) {
      expect(route.path).toBe(direct);
      count(-1);
      continue;
    }
    expect(trespasses({ ...one, lines: [line] }, placement, routes, CLEARANCE)).toEqual([]);
    const { edges } = surroundings(scene, line);
    expect(piecesOf(points).some((piece) => runsOn(piece, edges))).toBe(false);
    const found = costOf(points);
    if (route.path === direct) {
      // It keeps the sides that face each other.
      const [first, last] = [sideAt(from, points[0]), sideAt(to, points.at(-1))];
      const beside = first && last && bestOf(scene, line, CLEARANCE, [first, last]);
      if (beside) expect(found.corners).toBeLessThanOrEqual(beside.corners);
      continue;
    }
    count(found.corners);
    expect(found.corners).toBe(best.corners);
    expect(found.length).toBeGreaterThanOrEqual(best.length);
    // As long as there is room, it runs a little further before it turns.
    const roomy = bestOf(scene, line, 2 * CLEARANCE);
    if (roomy?.corners === best.corners) expect(found.length).toBe(roomy.length);
  }
}

describe('wherever the boxes lie', () => {
  it('a line takes the free way with the fewest corners, and of these the shortest', async () => {
    const seen = new Map<number, number>();
    const count = (corners: number) => seen.set(corners, (seen.get(corners) ?? 0) + 1);
    await fc.assert(
      fc.property(anyScene, (made) => {
        checkLines(made, count);
      }),
      { seed: SEED, numRuns: RUNS },
    );
    expect(Math.min(seen.get(1) ?? 0, seen.get(2) ?? 0)).toBeGreaterThan(10);
    // With gaps as wide as that, there always is one.
    expect(seen.get(-1)).toBeUndefined();
  });

  it('it does so between boxes that lie close together, with many corners', async () => {
    const seen = new Map<number, number>();
    const count = (corners: number) => seen.set(corners, (seen.get(corners) ?? 0) + 1);
    await fc.assert(
      fc.property(anyDenseScene, (made) => {
        checkLines(made, count);
      }),
      { seed: SEED, numRuns: DENSE_RUNS },
    );
    expect(seen.get(3)).toBeGreaterThan(60);
    expect(seen.get(4)).toBeGreaterThan(10);
  });

  /** Which box, and how far, in steps of the grid. */
  type Move = readonly [number, number, number];
  const anyMoves: fc.Arbitrary<Move[]> = fc.array(
    fc.tuple(fc.nat(), fc.integer({ min: -60, max: 60 }), fc.integer({ min: -60, max: 60 })),
    { minLength: 1, maxLength: 6 },
  );

  /**
   * After each move, with the ways before it and without them. Gives how many
   * lines stayed as they were, how many changed, and how many were given up or
   * taken up again.
   */
  const historyOf = (made: Made, moves: readonly Move[], limits: Limits) => {
    const count = { kept: 0, changed: 0, turned: 0 };
    const { structure, placement } = sceneOf(made);
    const ids = [...structure.boxes.keys()];
    let routes = routeLines(structure, placement, undefined, limits);
    let last = placement;
    const isDirect = (path: string, line: string): boolean => {
      const ends = structure.lines.find(({ id }) => id === line);
      const [from, to] = [ends?.from ?? '', ends?.to ?? ''].map((id) => last.onCanvas.get(id));
      return from !== undefined && to !== undefined && routeBetween(from, to).path === path;
    };
    for (const [index, right, down] of moves) {
      const id = ids[index % Math.max(1, ids.length)];
      const rect = id === undefined ? undefined : last.onCanvas.get(id);
      if (id === undefined || !rect) return count;
      const inside = ids.filter((one) => one === id || one.startsWith(`${id}.`));
      const moved = new Map(
        inside.flatMap((one) => {
          const at = last.onCanvas.get(one);
          return at ? [[one, { x: at.x + right * 8, y: at.y + down * 8 }] as const] : [];
        }),
      );
      const before = new Map([...routes].map(([line, { path }]) => [line, isDirect(path, line)]));
      last = moveBoxes(structure, last, moved);
      const now = routeLines(structure, last, routes, limits);
      expect(pathsOf(now)).toEqual(pathsOf(routeLines(structure, last, undefined, limits)));
      for (const [line, route] of now) {
        if (route === routes.get(line)) count.kept++;
        else count.changed++;
        if (isDirect(route.path, line) !== before.get(line)) count.turned++;
        expect(piecesOf(cornersOf(route.path)).every(({ w, h }) => w === 0 || h === 0)).toBe(true);
      }
      routes = now;
    }
    return count;
  };

  it('a line runs the same whether the way before was known or not, also where boxes lie on each other', async () => {
    let [kept, changed] = [0, 0];
    await fc.assert(
      fc.property(fc.oneof(anyScene, anyDenseScene), anyMoves, (made, moves) => {
        const count = historyOf(made, moves, {});
        kept += count.kept;
        changed += count.changed;
      }),
      { seed: SEED, numRuns: RUNS },
    );
    expect(Math.min(kept, changed)).toBeGreaterThan(80);
  });

  it('it does so too where the search for a line is given up, and close to it', async () => {
    let turned = 0;
    await fc.assert(
      // So little work that many a line of these few boxes comes close to it.
      fc.property(
        anyDenseScene,
        anyMoves,
        fc.constantFrom(300, 1000, 3000, 10_000),
        (made, moves, mostForOne) => {
          turned += historyOf(made, moves, { mostForOne }).turned;
        },
      ),
      { seed: SEED, numRuns: RUNS },
    );
    expect(turned).toBeGreaterThan(80);
  });

  /** Boxes at these places, and a line from the first one to the second one. */
  function sceneAt(...all: readonly Rect[]): Scene & { readonly line: SceneLine } {
    const ids = all.map((_, index) => `box ${String(index)}`);
    const boxes = new Map(ids.map((id) => [id, { id, kind: 'box' } as SceneBox]));
    const onCanvas = new Map(all.map((rect, index) => [ids[index] ?? '', rect]));
    const line = { id: 'line', from: ids[0], to: ids[1] } as SceneLine;
    const structure = { boxes, lines: [line] } as unknown as Structure;
    return { structure, placement: { inFrame: onCanvas, onCanvas }, line };
  }
  const wayIn = ({ structure, placement }: Scene) =>
    cornersOf(routeLines(structure, placement).get('line')?.path ?? '');
  const at = (x: number, y: number, w = 160, h = 64): Rect => ({ x, y, w, h });

  it.each<readonly [string, number, readonly Rect[]]>([
    [
      'out of a spiral',
      7,
      [
        at(0, 0, 64, 32),
        at(600, 0, 64, 32),
        // Around the first box, open to its right.
        ...[at(-56, -56, 176, 16), at(-56, 72, 176, 16), at(-56, -40, 16, 112)],
        // Around that, open to the left.
        ...[at(-136, -136, 336, 16), at(-136, 152, 336, 16), at(184, -120, 16, 272)],
        ...[at(-136, -120, 16, 100), at(-136, 52, 16, 100)],
      ],
    ],
    [
      'between walls that are open at alternating ends',
      6,
      [
        at(0, 0),
        at(0, 400),
        // All around, and three walls across.
        ...[at(-320, -56, 800, 16), at(-320, 504, 800, 16)],
        ...[at(-320, -40, 16, 544), at(464, -40, 16, 544)],
        ...[at(-304, 104, 640, 16), at(-176, 200, 640, 16), at(-304, 296, 640, 16)],
      ],
    ],
    [
      'by the nearer one of two openings, twice',
      6,
      [
        at(0, 0),
        at(0, 400),
        ...[at(-320, -56, 1120, 16), at(-320, 504, 1120, 16)],
        ...[at(-320, -40, 16, 544), at(784, -40, 16, 544)],
        // Open at both ends, farther away on the right; in between only in the middle.
        ...[at(-176, 104, 816, 16), at(-176, 296, 816, 16)],
        ...[at(-304, 200, 336, 16), at(128, 200, 656, 16)],
      ],
    ],
  ])('a line finds its way %s', (_, atLeast, rects) => {
    const scene = sceneAt(...rects);
    const way = wayIn(scene);
    const best = bestOf(scene, scene.line, CLEARANCE);
    const roomy = bestOf(scene, scene.line, 2 * CLEARANCE);
    expect(best?.corners).toBeGreaterThanOrEqual(atLeast);
    expect(costOf(way)).toEqual(roomy?.corners === best?.corners ? roomy : best);
    expect(
      trespasses(
        scene.structure,
        scene.placement,
        routeLines(scene.structure, scene.placement),
        CLEARANCE,
      ),
    ).toEqual([]);
  });

  it('a line runs as if there was nothing if no gap around its box is wide enough', () => {
    // Nothing lies on anything else, but there are only 12 pixels between them.
    const walls = [
      at(-28, -28, 216, 16),
      at(-28, 76, 216, 16),
      at(-28, 0, 16, 64),
      at(172, 0, 16, 64),
    ];
    const scene = sceneAt(at(0, 0), at(480, 0), ...walls);
    expect(bestOf(scene, scene.line, CLEARANCE)).toBeUndefined();
    expect(wayIn(scene)).toEqual(cornersOf(routeBetween(at(0, 0), at(480, 0)).path));
  });

  it('a line runs as if there was nothing if a box lies on its end, and around boxes on each other', () => {
    const wayAround = (...others: readonly Rect[]) =>
      wayIn(sceneAt(at(0, 0), at(480, 0), ...others));
    const direct = cornersOf(routeBetween(at(0, 0), at(480, 0)).path);
    expect(wayAround(at(-40, -40, 240, 160))).toEqual(direct);
    expect(wayAround(at(0, 0))).toEqual(direct);
    expect(wayAround(at(240, 0), at(280, 24), at(240, 0))).not.toEqual(direct);
  });
});
