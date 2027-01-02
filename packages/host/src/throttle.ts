import type { Timer } from './surroundings.ts';

/** Ten times a second is enough for a bar that grows. */
const AT_MOST_EVERY_MS = 100;

export interface Throttled<T> {
  readonly tell: (value: T) => void;
  /** Hands on the last one if it was left out, or a bar would stop before its end. */
  readonly finish: () => void;
}

/** Hands on what it is told, but leaves out what comes too soon after the last one. */
export function throttled<T>(timer: Timer, send: (value: T) => void): Throttled<T> {
  let last: number | undefined;
  let leftOut: { readonly value: T } | undefined;
  return {
    tell: (value) => {
      const now = timer.elapsed();
      if (last !== undefined && now - last < AT_MOST_EVERY_MS) {
        leftOut = { value };
        return;
      }
      last = now;
      leftOut = undefined;
      send(value);
    },
    finish: () => {
      if (leftOut) send(leftOut.value);
      leftOut = undefined;
    },
  };
}
