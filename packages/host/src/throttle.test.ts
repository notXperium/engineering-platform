import { TestComputer } from '@platform/testing';
import { expect, it } from 'vitest';
import { throttled } from './throttle.ts';

it('tells the first, then at most one in a tenth of a second, and always the last', () => {
  const { timer } = new TestComputer();
  const told: number[] = [];
  const { tell, finish } = throttled<number>(timer, (value) => told.push(value));
  for (const value of [1, 2, 3]) tell(value);
  expect(told).toEqual([1]);
  timer.pass(99);
  tell(4);
  expect(told).toEqual([1]);
  timer.pass(1);
  tell(5);
  tell(6);
  expect(told).toEqual([1, 5]);
  finish();
  expect(told).toEqual([1, 5, 6]);
  // Nothing twice.
  finish();
  expect(told).toEqual([1, 5, 6]);
});
