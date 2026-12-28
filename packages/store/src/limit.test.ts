import { expect, it } from 'vitest';
import { limitTo } from './limit.ts';

it('runs so many actions at once and no more, in order, also after failures', async () => {
  const limited = limitTo(3);
  let running = 0;
  let most = 0;
  const started: number[] = [];
  const action = (number: number) => async (): Promise<number> => {
    started.push(number);
    most = Math.max(most, ++running);
    await Promise.resolve();
    running--;
    if (number % 4 === 0) throw new Error(String(number));
    return number;
  };
  const numbers = Array.from({ length: 20 }, (_, index) => index);
  const results = await Promise.allSettled(numbers.map((number) => limited(action(number))));
  expect(most).toBe(3);
  expect(started).toEqual(numbers);
  expect(results.filter(({ status }) => status === 'rejected')).toHaveLength(5);
  // All places are free again.
  await Promise.all(numbers.slice(1, 4).map((number) => limited(action(number))));
  expect(most).toBe(3);
});
