// The limits have to fail at GitHub and nowhere else. Without this, nobody would
// notice if they stopped to fail there (L-52).

import { describe, expect, it } from 'vitest';
import { holdAgainstLimits, limitOfCommand, type Measured } from './time-limits.ts';

const within: Measured = { what: 'quick', times: [9, 30, 10], limit: 10 };
const over: Measured = { what: 'slow', times: [11, 9, 12], limit: 10 };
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

describe('a median over its limit', () => {
  it('fails in a run at GitHub, and says which', () => {
    const { printed, failure } = hold([within, over], atGitHub);
    expect(failure).toContain('slow: median 11.0 ms, longest 12.0 ms, limit 10 ms');
    expect(failure).not.toContain('quick');
    expect(printed).toContain('| 11.0 9.0 12.0');
  });

  it('is only named on any other computer, but so that nobody misses it', () => {
    for (const environment of [{}, { CI: 'true' }, { GITHUB_ACTIONS: 'false' }]) {
      const { printed, failure } = hold([within, over], environment);
      expect(failure).toBe('');
      expect(printed).toContain(
        '!!! OVER THE LIMIT, only named on this computer: slow: median 11.0',
      );
      expect(printed).toContain('| 11.0 9.0 12.0');
    }
  });
});

it('one long time does not break a limit, and a line without one never does', () => {
  const free: Measured = { what: 'free', times: [900], limit: undefined };
  const { printed, failure } = hold([within, free], atGitHub);
  expect(failure).toBe('');
  expect(printed).toContain('all within the limits; one over it fails here');
  expect(hold([within], {}).printed).toContain('one over it does not fail here');
});

it('a line without any time is over its limit', () => {
  expect(hold([{ what: 'nothing', times: [], limit: 10 }], atGitHub).failure).toContain('nothing');
});

it('a command at a view may take longer with each place it has stored', () => {
  expect([undefined, 0, 500].map(limitOfCommand)).toEqual([10, 10, 10]);
  expect(limitOfCommand(1000)).toBe(20);
  expect(limitOfCommand(3398)).toBeCloseTo(67.96);
});
