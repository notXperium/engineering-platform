import type { Timer } from './surroundings.ts';

/** Ten times a second is enough for a bar that grows. */
const AT_MOST_EVERY_MS = 100;

/** Hands on what it is told, but leaves out what comes too soon after the last one. */
export function throttled<T>(timer: Timer, tell: (value: T) => void): (value: T) => void {
  let last: number | undefined;
  return (value) => {
    const now = timer.elapsed();
    if (last !== undefined && now - last < AT_MOST_EVERY_MS) return;
    last = now;
    tell(value);
  };
}
