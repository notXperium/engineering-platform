import { createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  counterOf,
  createGraph,
  creationTime,
  formatKey,
  isId,
  nextKey,
  parseKey,
  raiseCounter,
} from './index.ts';

describe('identifiers', () => {
  it.each([
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RD', true],
    ['7ZZZZZZZZZZZZZZZZZZZZZZZZZ', true],
    ['8ZZZZZZZZZZZZZZZZZZZZZZZZZ', false],
    ['01jfa7m3k2q8zv5t9xh4b6n0rd', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0R', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RDX', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RI', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RL', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RO', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RU', false],
    ['01JFA7M3K2Q8ZV5T9XH4B6N0RD\n', false],
    [7, false],
    [undefined, false],
  ])('%j is one: %s', (value, expected) => {
    expect(isId(value)).toBe(expected);
  });

  it('tell when they were made', () => {
    expect(creationTime('00000000000000000000000000')).toBe(0);
    // Example of the ULID specification.
    expect(creationTime('01ARYZ6S41TSV4RRFFQ69G5FAV')).toBe(1469918176385);
    expect(creationTime('7ZZZZZZZZZZZZZZZZZZZZZZZZZ')).toBe(281474976710655);
  });

  it('of the test helper are valid and ascend', () => {
    const ids = createFixedIds();
    const given = Array.from({ length: 2000 }, () => ids.next());
    expect(given.every(isId)).toBe(true);
    expect([...given].sort()).toEqual(given);
    expect(new Set(given).size).toBe(given.length);
  });
});

describe('keys', () => {
  it('have at least three digits', () => {
    expect([1, 12, 999, 1024].map((number) => formatKey('REQ', number))).toEqual([
      'REQ-001',
      'REQ-012',
      'REQ-999',
      'REQ-1024',
    ]);
  });

  it('can be taken apart', () => {
    expect(parseKey('REQ-1024')).toEqual({ prefix: 'REQ', number: 1024 });
    expect(['REQ-12', 'req-012', 'REQ012', 'REQ-012a', ''].map(parseKey)).toEqual(
      Array.from({ length: 5 }, () => undefined),
    );
  });

  const graph = (counters: Record<string, number>, ...keys: string[]) =>
    createGraph({
      schema: referenceSchema,
      project: { formatVersion: 1, id: fixedId(0), root: fixedId(1), counters },
      objects: keys.map((key, index) => ({ id: fixedId(index + 1), type: 'element', key })),
    });

  it('go on from the counter, not from the largest key in use', () => {
    expect(nextKey(graph({ EL: 41 }, 'EL-001'), 'EL')).toEqual({ key: 'EL-042', number: 42 });
    expect(nextKey(graph({}, 'EL-001'), 'REQ')).toEqual({ key: 'REQ-001', number: 1 });
  });

  it('raise the counter, which never goes back', () => {
    const { project } = graph({ EL: 5, FN: 1 });
    expect(raiseCounter(project, 'EL', 7).counters).toEqual({ EL: 7, FN: 1 });
    expect(raiseCounter(project, 'REQ', 1).counters).toEqual({ EL: 5, FN: 1, REQ: 1 });
    expect(raiseCounter(project, 'EL', 4)).toBe(project);
    expect(counterOf({ ...project, counters: 'broken' }, 'EL')).toBe(0);
  });

  it('are never given twice, even if the counter was damaged', () => {
    expect(nextKey(graph({ EL: 1 }, 'EL-002', 'EL-003'), 'EL').key).toBe('EL-004');
  });
});
