import { expect, it } from 'vitest';
import { createFixedClock, createFixedIds, fixedId } from './fixed-ports.ts';

it('the clock shows the same time until it is set', () => {
  const clock = createFixedClock('2026-12-21T20:15:00Z');
  expect([clock.now(), clock.now()]).toEqual(['2026-12-21T20:15:00Z', '2026-12-21T20:15:00Z']);
  clock.set('2026-12-21T20:16:00Z');
  expect(clock.now()).toBe('2026-12-21T20:16:00Z');
});

it('two series of ids with the same start are equal', () => {
  const first = createFixedIds(40);
  const second = createFixedIds(40);
  expect([first.next(), first.next()]).toEqual([second.next(), second.next()]);
  expect(first.next()).toBe(fixedId(42));
});
