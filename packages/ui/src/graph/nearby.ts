// What lies near a place on the drawing, found without looking at everything.

import type { Rect } from './geometry.ts';

const CELL = 256;
const cellAt = (place: number): number => Math.floor(place / CELL);
/** More columns than any drawing has. */
const COLUMNS = 1_000_003;

interface Item<Entry> {
  readonly rect: Rect;
  readonly entry: Entry;
  /** The number of the last search that has found it. */
  found: number;
}

export class Nearby<Entry> {
  readonly #cells = new Map<number, Item<Entry>[]>();
  /** Counts on, so that no search finds anything twice. */
  #searches = 0;

  add(rect: Rect, entry: Entry): void {
    const item = { rect, entry, found: 0 };
    for (let row = cellAt(rect.y); row <= cellAt(rect.y + rect.h); row++) {
      for (let column = cellAt(rect.x); column <= cellAt(rect.x + rect.w); column++) {
        const there = this.#cells.get(row * COLUMNS + column);
        if (there) there.push(item);
        else this.#cells.set(row * COLUMNS + column, [item]);
      }
    }
  }

  /** Everything that comes closer than `gap` to one of these. */
  near(areas: readonly Rect[], gap = 0): readonly Entry[] {
    const near: Entry[] = [];
    const search = ++this.#searches;
    for (const { x, y, w, h } of areas) {
      const [left, right, top, bottom] = [x - gap, x + w + gap, y - gap, y + h + gap];
      for (let row = cellAt(top); row <= cellAt(bottom); row++) {
        for (let column = cellAt(left); column <= cellAt(right); column++) {
          const there = this.#cells.get(row * COLUMNS + column);
          if (!there) continue;
          for (const item of there) {
            if (item.found === search) continue;
            const { rect } = item;
            if (left >= rect.x + rect.w || right <= rect.x) continue;
            if (top >= rect.y + rect.h || bottom <= rect.y) continue;
            item.found = search;
            near.push(item.entry);
          }
        }
      }
    }
    return near;
  }

  /** Whether nothing at all comes that close. */
  isFree({ x, y, w, h }: Rect, gap: number): boolean {
    const [left, right, top, bottom] = [x - gap, x + w + gap, y - gap, y + h + gap];
    for (let row = cellAt(top); row <= cellAt(bottom); row++) {
      for (let column = cellAt(left); column <= cellAt(right); column++) {
        for (const { rect } of this.#cells.get(row * COLUMNS + column) ?? []) {
          if (left >= rect.x + rect.w || right <= rect.x) continue;
          if (top < rect.y + rect.h && bottom > rect.y) return false;
        }
      }
    }
    return true;
  }
}
