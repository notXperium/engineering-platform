// The fixed limits have to hold at GitHub as they are, and everywhere else as
// much more is allowed as the computer is slower, never less. Without this,
// nobody would notice if they stopped to make a test fail (L-52, L-53; AP1 of
// v0.1b, points 2 and 3).

import { describe, expect, it } from 'vitest';
import { speedOf, usual, type Speed, type Work } from './computer-speed.ts';
import {
  describeSpeed,
  holdAgainstLimits,
  limitHere,
  limitOfCommand,
  limits,
  TOO_BUSY,
  type Measured,
} from './time-limits.ts';

const kinds = Object.keys(usual) as readonly Work[];
const slower = (times: number, work: Work = 'calculating'): Speed => ({
  work,
  now: times * usual[work],
});
const within: Measured = { what: 'quick', times: [9, 30, 10], limit: 10, speed: slower(1) };
const over: Measured = { what: 'slow', times: [11, 9, 12], limit: 10, speed: slower(1) };
const elsewhere = [{}, { CI: 'true' }, { GITHUB_ACTIONS: 'false' }];
const atGitHub = { GITHUB_ACTIONS: 'true', CI: 'true' };

function hold(lines: readonly Measured[], environment: Record<string, string>) {
  const printed: string[] = [];
  let failure = '';
  try {
    holdAgainstLimits(lines, { environment, print: (line) => printed.push(line) });
  } catch (cause) {
    failure = String(cause);
  }
  return { printed: printed.join('\n'), failure };
}

describe('the limits', () => {
  // 05-teststrategie.md, section 6. Whoever changes one there changes it here.
  it('are those of the document', () => {
    expect(limits).toEqual({
      open: 1000,
      write: process.platform === 'win32' ? 200 : 100,
      search: 50,
      snapshot: 300,
    });
  });

  it('allow a command at a view more time with each place it has stored, from 667 on', () => {
    expect([undefined, 0, 500, 501, 666].map(limitOfCommand)).toEqual([10, 10, 10, 10, 10]);
    expect(limitOfCommand(667)).toBeCloseTo(10.005);
    expect(limitOfCommand(1000)).toBe(15);
    expect(limitOfCommand(3398)).toBeCloseTo(50.97);
  });

  it('are exactly the same at GitHub, however slow the computer is', () => {
    for (const limit of [10, 20, 33.4, 50.5, 300, 2000]) {
      for (const times of [0.5, 1, 2, TOO_BUSY + 1, NaN]) {
        for (const work of kinds) {
          expect(limitHere(limit, slower(times, work), atGitHub)).toBe(limit);
        }
      }
    }
  });

  it('allow as much more on any other computer as it is slower, and never less', () => {
    for (const environment of elsewhere) {
      for (const work of kinds) {
        const allowed = [0.5, 1, 1.5, TOO_BUSY].map((times) =>
          limitHere(20, slower(times, work), environment),
        );
        expect(allowed.map((one) => Math.round(one * 1000) / 1000)).toEqual([
          20,
          20,
          30,
          20 * TOO_BUSY,
        ]);
      }
    }
  });

  it('say nothing on a computer that is too busy, or without a comparison', () => {
    for (const environment of elsewhere) {
      for (const work of kinds) {
        for (const speed of [slower(TOO_BUSY + 0.01, work), speedOf(work, [])]) {
          expect(() => limitHere(20, speed, environment)).toThrow(
            `This computer is too busy to measure anything: ${work} takes `,
          );
        }
      }
    }
  });
});

describe('a median over its limit', () => {
  it('fails on every computer, and says which', () => {
    for (const environment of [atGitHub, ...elsewhere]) {
      const { printed, failure } = hold([within, over], environment);
      expect(failure).toContain('slow: median 11.0 ms, longest 12.0 ms, limit 10 ms');
      expect(failure).not.toContain('quick');
      expect(printed).toContain('| 11.0 9.0 12.0');
    }
  });

  it('holds on a computer that is as much slower at the same time, but not at GitHub', () => {
    const now = { ...over, speed: slower(1.2) };
    for (const environment of elsewhere) {
      const { printed, failure } = hold([now], environment);
      expect(failure).toBe('');
      expect(printed).toContain('limit 10 ms, here 12.0 ms | 11.0 9.0 12.0');
      expect(hold([{ ...now, times: [12.1] }], environment).failure).toContain('here 12.0 ms');
    }
    expect(hold([now], atGitHub).failure).toContain('slow: median 11.0 ms');
  });

  it('is no reason to pass or to fail on a computer that is too busy: the test says so', () => {
    const busy = slower(TOO_BUSY + 1);
    for (const environment of elsewhere) {
      const { printed, failure } = hold([{ ...within, speed: busy }, over], environment);
      expect(failure).toContain('too busy to measure anything');
      expect(failure).toContain('slow: median 11.0 ms');
      expect(printed).toContain('quick | median 10.0 ms');
    }
    const { failure } = hold([{ ...within, speed: busy }], atGitHub);
    expect(failure).toBe('');
  });
});

it('one long time does not break a limit, and a line without one never does', () => {
  const free: Measured = { what: 'free', times: [900], limit: undefined, speed: slower(9) };
  for (const environment of [atGitHub, ...elsewhere]) {
    expect(hold([within, free], environment).failure).toBe('');
  }
});

it('a line without any time is over its limit', () => {
  const nothing = { ...within, what: 'nothing', times: [] };
  for (const environment of [atGitHub, ...elsewhere]) {
    expect(hold([nothing], environment).failure).toContain('nothing');
  }
});

it('one long time does not make a computer slow, but every late picture does', () => {
  expect(speedOf('calculating', [10, 900, 12, 11]).now).toBe(11);
  expect(speedOf('writing', [30, 20, 900]).now).toBe(30);
  expect(speedOf('drawing', [10, 10, 40]).now).toBe(20);
  expect(describeSpeed(slower(2, 'writing'))).toContain('2.00 times as long as usual');
});
