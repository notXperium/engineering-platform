import type { IdSource } from '@platform/core/ports';

const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const TIME_LETTERS = 10;
const RANDOM_LETTERS = 16;

/**
 * ULIDs: ten letters for the time, sixteen by chance. Within one millisecond,
 * and also if the clock is put back, the next one is one higher, so that each
 * comes after all the ones before.
 */
export function createIds(
  now: () => number = Date.now,
  random: (count: number) => Uint8Array = (count) => crypto.getRandomValues(new Uint8Array(count)),
): IdSource {
  let time = -1;
  let digits: number[] = [];
  return {
    next() {
      const present = now();
      if (present > time) {
        time = present;
        digits = [...random(RANDOM_LETTERS)].map((byte) => byte % alphabet.length);
      } else if (!raise(digits)) {
        // All letters of this millisecond are used up.
        time++;
      }
      return lettersOf(time) + digits.map((digit) => alphabet.charAt(digit)).join('');
    },
  };
}

/** Adds one. false if it starts again from zero. */
function raise(digits: number[]): boolean {
  for (let index = digits.length - 1; index >= 0; index--) {
    const digit = (digits[index] ?? 0) + 1;
    if (digit < alphabet.length) {
      digits[index] = digit;
      return true;
    }
    digits[index] = 0;
  }
  return false;
}

function lettersOf(time: number): string {
  let letters = '';
  let rest = time;
  for (let place = 0; place < TIME_LETTERS; place++) {
    letters = alphabet.charAt(rest % alphabet.length) + letters;
    rest = Math.floor(rest / alphabet.length);
  }
  return letters;
}
