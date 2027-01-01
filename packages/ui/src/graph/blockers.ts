// What stands in the way of lines (docs/design.md, 9.4, "Ausweichen"): every
// box, and a junction with its name. Found by place, without looking at all.

import { tokens } from '../tokens/values.ts';
import { grown, HEADER, isInside, isSameRect, type Rect } from './geometry.ts';
import { withName } from './labels.ts';
import { Nearby } from './nearby.ts';
import type { Placement } from './placement.ts';
import type { SceneBox, Structure } from './structure.ts';
import type { Strip } from './way-room.ts';

export interface Blocker {
  readonly id: string;
  /** A line may cross it if one of its ends lies in it. */
  readonly isFrame: boolean;
  /** Where it lies, with its name if that stands beside it. */
  readonly rect: Rect;
  /** What no other line runs through: a little more than it, on whole pixels. */
  readonly kept: Rect;
  /** Of a frame that may be crossed: nothing runs along them. */
  readonly edges: readonly Strip[];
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

/** Below the header of a subsystem; its boxes can lie close to it. */
export const BELOW_HEADER = HEADER + tokens['space.2'];

/** Its four edges, with the clearance on both sides, and its header with its title. */
function edgesOf({ x, y, w, h }: Rect): readonly Strip[] {
  const around = (at: number) => ({ above: at - CLEARANCE, below: at + CLEARANCE });
  const [across, down] = [
    { isAcross: true, from: x, to: x + w },
    { isAcross: false, from: y, to: y + h },
  ];
  return [
    { ...across, above: y - CLEARANCE, below: y + BELOW_HEADER },
    { ...across, ...around(y + h) },
    { ...down, ...around(x) },
    { ...down, ...around(x + w) },
  ];
}

export class Blockers {
  readonly #all = new Map<string, Blocker>();
  readonly #nearby = new Nearby<Blocker>();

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
      this.#nearby.add(blocker.rect, blocker);
    }
  }

  get(id: string): Blocker | undefined {
    return this.#all.get(id);
  }

  /** Everything that comes closer than `gap` to one of these pieces of a line, or areas. */
  near(areas: readonly Rect[], gap: number): readonly Blocker[] {
    return this.#nearby.near(areas, gap);
  }

  /** What is there now and was not there before, and what is no longer there. */
  changesSince(before: Blockers): {
    readonly come: readonly Blocker[];
    readonly gone: ReadonlySet<Blocker>;
  } {
    const come: Blocker[] = [];
    const gone = new Set<Blocker>();
    if (before === this) return { come, gone };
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
