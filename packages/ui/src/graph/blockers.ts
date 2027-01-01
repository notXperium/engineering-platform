// What stands in the way of lines (docs/design.md, 9.4, "Ausweichen"): every
// box, and a junction with its name. Found by place, without looking at all.

import { tokens } from '../tokens/values.ts';
import { grown, isInside, isSameRect, type Point, type Rect } from './geometry.ts';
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
  };
}

const edgesOf = ({ x, y, w, h }: Rect): readonly Bar[] => [
  { isAcross: true, at: y, from: x, to: x + w },
  { isAcross: true, at: y + h, from: x, to: x + w },
  { isAcross: false, at: x, from: y, to: y + h },
  { isAcross: false, at: x + w, from: y, to: y + h },
];

const CELL = 256;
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
      for (let row = Math.floor(y / CELL); row <= Math.floor((y + h) / CELL); row++) {
        for (let column = Math.floor(x / CELL); column <= Math.floor((x + w) / CELL); column++) {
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

  /** Those to which a way comes closer than `gap`. */
  along(way: readonly Point[], gap: number): ReadonlySet<Blocker> {
    const found = new Set<Blocker>();
    for (let index = 1; index < way.length; index++) {
      const [from, to] = [way[index - 1], way[index]];
      if (!from || !to) continue;
      const left = Math.min(from.x, to.x) - gap;
      const right = Math.max(from.x, to.x) + gap;
      const top = Math.min(from.y, to.y) - gap;
      const bottom = Math.max(from.y, to.y) + gap;
      for (let row = Math.floor(top / CELL); row <= Math.floor(bottom / CELL); row++) {
        for (let column = Math.floor(left / CELL); column <= Math.floor(right / CELL); column++) {
          const there = this.#cells.get(row * COLUMNS + column);
          if (!there) continue;
          for (const blocker of there) {
            const { x, y, w, h } = blocker.rect;
            if (left < x + w && right > x && top < y + h && bottom > y) found.add(blocker);
          }
        }
      }
    }
    return found;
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
