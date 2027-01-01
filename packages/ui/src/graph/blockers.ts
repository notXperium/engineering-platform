// What stands in the way of lines (docs/design.md, 9.4, "Ausweichen"): every
// box, and a junction with its name. Found by place, without looking at all.

import { tokens } from '../tokens/values.ts';
import { grown, isInside, isSameRect, type Rect } from './geometry.ts';
import { withName } from './labels.ts';
import type { Placement } from './placement.ts';
import type { Bar } from './way-room.ts';
import type { SceneBox, Structure } from './structure.ts';

export interface Blocker {
  readonly id: string;
  /** A line may cross it if one of its ends lies in it. */
  readonly isFrame: boolean;
  /** Where it lies, with its name if that stands beside it. */
  readonly rect: Rect;
  /** What no other line runs through: a little more than it, on whole pixels. */
  readonly kept: Rect;
  /** Of a frame that may be crossed: nothing runs along them. */
  readonly edges: readonly Bar[];
  /** The frame around it, if it lies in there as a whole. */
  readonly within: Blocker | undefined;
  /** What it was made from. */
  readonly box: SceneBox;
  readonly place: Rect;
  readonly frame: Blocker | undefined;
  /** The number of the last search that has found it. */
  found: number;
}

/** A line keeps this away from every box that it does not connect. */
export const CLEARANCE = tokens['graph.edge.clearance'];

/** Lines run on whole pixels; a junction lies between two. */
export function onPixels({ x, y, w, h }: Rect): Rect {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  return { x: left, y: top, w: Math.ceil(x + w) - left, h: Math.ceil(y + h) - top };
}

function blockerOf(box: SceneBox, place: Rect, frame: Blocker | undefined): Blocker {
  const rect = box.kind === 'junction' ? withName(place, box.object) : place;
  const within = frame && isInside(rect, frame.rect) ? frame : undefined;
  const kept = onPixels(grown(rect, CLEARANCE));
  const isFrame = box.kind === 'frame';
  return {
    kept,
    edges: isFrame ? edgesOf(rect) : [],
    id: box.id,
    isFrame,
    rect,
    within,
    box,
    place,
    frame,
    found: 0,
  };
}

const edgesOf = ({ x, y, w, h }: Rect): readonly Bar[] => [
  { isAcross: true, at: y, from: x, to: x + w },
  { isAcross: true, at: y + h, from: x, to: x + w },
  { isAcross: false, at: x, from: y, to: y + h },
  { isAcross: false, at: x + w, from: y, to: y + h },
];

/** Counts on, so that no search finds anything twice. */
let searches = 0;

const CELL = 256;
const cellAt = (place: number): number => Math.floor(place / CELL);
/** More columns than any drawing has. */
const COLUMNS = 1_000_003;

export class Blockers {
  readonly #all = new Map<string, Blocker>();
  readonly #cells = new Map<number, Blocker[]>();

  /** What has not changed since `before` stays the same object. */
  constructor({ boxes }: Structure, { onCanvas }: Placement, before?: Blockers) {
    for (const box of boxes.values()) {
      const place = onCanvas.get(box.id);
      // The ring at an open end belongs to its line.
      if (!place || box.kind === 'open-end') continue;
      const known = before?.get(box.id);
      const frame = box.parent === undefined ? undefined : this.#all.get(box.parent);
      const blocker =
        known?.box === box && known.frame === frame && isSameRect(known.place, place)
          ? known
          : blockerOf(box, place, frame);
      this.#all.set(box.id, blocker);
      const { x, y, w, h } = blocker.rect;
      for (let row = cellAt(y); row <= cellAt(y + h); row++) {
        for (let column = cellAt(x); column <= cellAt(x + w); column++) {
          const there = this.#cells.get(row * COLUMNS + column);
          if (there) there.push(blocker);
          else this.#cells.set(row * COLUMNS + column, [blocker]);
        }
      }
    }
  }

  get(id: string): Blocker | undefined {
    return this.#all.get(id);
  }

  /** Everything that comes closer than `gap` to one of these pieces of a line, or areas. */
  near(areas: readonly Rect[], gap: number): readonly Blocker[] {
    const near: Blocker[] = [];
    const search = ++searches;
    for (const { x, y, w, h } of areas) {
      const [left, right, top, bottom] = [x - gap, x + w + gap, y - gap, y + h + gap];
      for (let row = cellAt(top); row <= cellAt(bottom); row++) {
        for (let column = cellAt(left); column <= cellAt(right); column++) {
          const there = this.#cells.get(row * COLUMNS + column);
          if (!there) continue;
          for (const blocker of there) {
            if (blocker.found === search) continue;
            const { rect } = blocker;
            if (left >= rect.x + rect.w || right <= rect.x) continue;
            if (top >= rect.y + rect.h || bottom <= rect.y) continue;
            blocker.found = search;
            near.push(blocker);
          }
        }
      }
    }
    return near;
  }

  /** What is there now and was not there before, and what is no longer there. */
  changesSince(before: Blockers): {
    readonly come: readonly Blocker[];
    readonly gone: ReadonlySet<Blocker>;
  } {
    const come: Blocker[] = [];
    const gone = new Set<Blocker>();
    for (const [id, blocker] of this.#all) {
      const known = before.#all.get(id);
      if (known === blocker) continue;
      come.push(blocker);
      if (known) gone.add(known);
    }
    if (before.#all.size !== this.#all.size - come.length + gone.size) {
      for (const [id, blocker] of before.#all) if (!this.#all.has(id)) gone.add(blocker);
    }
    return { come, gone };
  }
}
