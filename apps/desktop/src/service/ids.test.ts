import { creationTime, isId } from '@platform/core/model';
import { expect, it } from 'vitest';
import { createIds } from './ids.ts';

const sorted = (ids: readonly string[]) => [...ids].sort();

it('gives valid identifiers with the time in them', () => {
  const time = Date.UTC(2026, 11, 22, 8);
  const id = createIds(() => time).next();
  expect(isId(id)).toBe(true);
  expect(creationTime(id)).toBe(time);
});

it('gives each one after the ones before, also if the clock is put back', () => {
  let time = 1_800_000_000_000;
  const ids = createIds(() => time);
  const given = Array.from({ length: 2_000 }, (_, index) => {
    if (index % 100 === 0) time += index % 300 === 0 ? -5_000 : 3;
    return ids.next();
  });
  expect(new Set(given).size).toBe(given.length);
  expect(given).toEqual(sorted(given));
});

it('goes on into the next millisecond when one is full', () => {
  const ids = createIds(
    () => 1_800_000_000_000,
    (count) => new Uint8Array(count).fill(31),
  );
  const given = [ids.next(), ids.next(), ids.next()];
  expect(given[0]).toMatch(/Z{16}$/);
  expect(given[1]).toMatch(/0{16}$/);
  expect(given).toEqual(sorted(given));
  expect(given.every(isId)).toBe(true);
});

it('gives other ones with every start', () => {
  const now = () => 1_800_000_000_000;
  expect(createIds(now).next()).not.toBe(createIds(now).next());
});
