import type { Id } from '@platform/core/model';
import type { Clock, IdSource } from '@platform/core/ports';

export interface FixedClock extends Clock {
  /** From now on the clock shows this time. */
  set(time: string): void;
}

/** A clock that stands still until a test moves it. */
export function createFixedClock(start = '2026-01-01T00:00:00Z'): FixedClock {
  let time = start;
  return {
    now: () => time,
    set: (next) => {
      time = next;
    },
  };
}

const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** The ULID with this number in a fixed series. Larger numbers come later. */
export function fixedId(number: number): Id {
  let digits = '';
  for (let rest = number; rest > 0; rest = Math.floor(rest / 32)) {
    digits = alphabet.charAt(rest % 32) + digits;
  }
  return `01KDVDEW00${digits.padStart(16, '0')}`;
}

/** Hands out fixedId(first), fixedId(first + 1), ... */
export function createFixedIds(first = 1): IdSource {
  let number = first;
  return { next: () => fixedId(number++) };
}
