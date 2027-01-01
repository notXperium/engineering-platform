import { expect, it } from 'vitest';
import { forEachTogether } from './together.ts';

const quiet = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** Actions that end when the test says so. */
function begin(items: readonly string[], count: number) {
  const open = new Map<string, (error?: Error) => void>();
  const begun: string[] = [];
  let outcome = 'under way';
  const all = forEachTogether(items, count, (item) => {
    begun.push(item);
    return new Promise((resolve, reject) => {
      open.set(item, (error) => {
        open.delete(item);
        if (error) reject(error);
        else resolve();
      });
    });
  }).then(
    () => (outcome = 'done'),
    (error: unknown) => (outcome = (error as Error).message),
  );
  const end = async (item: string, error?: Error): Promise<void> => {
    open.get(item)?.(error);
    await quiet();
  };
  return { begun, end, all, outcome: () => outcome };
}

it('begins the next one in the order as soon as one has ended', async () => {
  const { begun, end, all, outcome } = begin(['a', 'b', 'c', 'd'], 2);
  expect(begun).toEqual(['a', 'b']);
  await end('b');
  expect(begun).toEqual(['a', 'b', 'c']);
  await end('a');
  expect(begun).toEqual(['a', 'b', 'c', 'd']);
  await end('d');
  expect(outcome()).toBe('under way');
  await end('c');
  expect(await all).toBe('done');
});

it('begins no other one after a failure, and waits for those under way', async () => {
  const { begun, end, all, outcome } = begin(['a', 'b', 'c', 'd'], 2);
  await end('a', new Error('first'));
  expect(outcome()).toBe('under way');
  await end('b', new Error('second'));
  expect(await all).toBe('first');
  expect(begun).toEqual(['a', 'b']);
});

it('has nothing to do for nothing', async () => {
  expect(await begin([], 3).all).toBe('done');
});
