import { describe, expect, it } from 'vitest';
import { z } from '../model/index.ts';
import type { CommandError } from './command-error.ts';
import { CommandFailure } from './command-error.ts';
import { copyJson, idInput, parseInput } from './command-input.ts';
import { Placeholders } from './placeholders.ts';
import { at, benchId } from './test-bench.ts';

function refusalOf(action: () => unknown): CommandError {
  try {
    action();
  } catch (failure) {
    if (failure instanceof CommandFailure) return failure.error;
    throw failure;
  }
  throw new Error('Nothing was refused.');
}

describe('copyJson', () => {
  it('copies JSON, leaves out undefined fields and lets nobody change the copy', () => {
    const value = { a: [1, 'zwei', null, { b: true }], '9': 1, '10': 2, gone: undefined };
    const copy = copyJson(value);
    expect(copy).toEqual({ a: [1, 'zwei', null, { b: true }], '9': 1, '10': 2 });
    expect(copy).not.toHaveProperty('gone');
    value.a.push(5);
    expect((copy as { a: unknown[] }).a).toHaveLength(4);
    expect(() => (copy as { a: unknown[] }).a.push(6)).toThrow(TypeError);
  });

  it('takes "__proto__" for an ordinary name', () => {
    const copy = copyJson(JSON.parse('{"__proto__":{"admin":true}}'));
    expect(JSON.stringify(copy)).toBe('{"__proto__":{"admin":true}}');
    expect(Object.getPrototypeOf(copy)).toBe(Object.prototype);
  });

  const circular: { self?: object } = {};
  circular.self = circular;
  it.each([
    ['undefined', undefined, ''],
    ['a hole in a list', { list: [1, undefined] }, 'list.1'],
    ['a number that is none', { a: { b: NaN } }, 'a.b'],
    ['an endless number', [Infinity], '0'],
    ['a large integer', { a: 1n }, 'a'],
    ['a function', { a: () => 1 }, 'a'],
    ['a symbol', { a: Symbol('a') }, 'a'],
    ['a date', { a: new Date(0) }, 'a'],
    ['a map', { a: new Map() }, 'a'],
  ])('refuses %s', (_, value, path) => {
    const error = refusalOf(() => copyJson(value));
    expect(error).toMatchObject({ code: 'invalid-input', issues: [{ code: 'not-json', path }] });
  });

  it('refuses a circle instead of running forever', () => {
    expect(refusalOf(() => copyJson(circular)).issues?.[0]?.code).toBe('not-json');
  });
});

describe('parseInput', () => {
  const form = z.strictObject({
    id: idInput,
    size: z.number().min(1).max(5).optional(),
    kind: z.enum(['a', 'b']).optional(),
    target: z
      .union([
        idInput,
        // Two forms that both fit, but for the identifier.
        z.strictObject({ view: idInput }),
        z.strictObject({ view: idInput, x: z.number().optional() }),
      ])
      .optional(),
    places: z.record(idInput, z.strictObject({ next: idInput })).optional(),
  });

  it('says what is wrong with each field, by its place in the whole input', () => {
    const input = { size: 9, kind: 'c', places: { x: {}, [at.chip]: { next: 5 } }, other: 1 };
    const { issues } = refusalOf(() => parseInput(form, input, ['commands', 2, 'input']));
    expect(issues?.map(({ path, code }) => [path, code])).toEqual([
      ['commands.2.input.id', 'missing'],
      ['commands.2.input.size', 'wrong-value'],
      ['commands.2.input.kind', 'wrong-value'],
      ['commands.2.input.places.x', 'invalid-id'],
      [`commands.2.input.places.${at.chip}.next`, 'wrong-type'],
      ['commands.2.input.other', 'unknown-field'],
    ]);
    expect(issues?.[0]?.message).toEqual({
      key: 'error.invalid-input.missing',
      params: { field: 'commands.2.input.id' },
    });
  });

  it('replaces placeholders in values, in names of fields and where one of several forms may stand', () => {
    let last = 900;
    const placeholders = new Placeholders(() => benchId(++last));
    const input = {
      id: '$new:a',
      target: { view: '$new:b' },
      places: { '$new:c': { next: '$new:a' }, [at.board]: { next: '$new:c' } },
    };
    const { a = '', b = '', c = '' } = { a: benchId(901), b: benchId(902), c: benchId(903) };
    expect(parseInput(form, input, [], placeholders)).toEqual({
      id: a,
      target: { view: b },
      places: { [c]: { next: a }, [at.board]: { next: c } },
    });
    expect(placeholders.ids).toEqual({ a, b, c });
    const direct = { id: at.board, target: '$new:b' };
    expect(parseInput(form, direct, [], placeholders).target).toBe(b);
  });

  it('does not take a wrong identifier for a placeholder', () => {
    const placeholders = new Placeholders(() => benchId(901));
    for (const id of ['$new:', 'new:a', ' $new:a', at.board.toLowerCase()]) {
      const { issues } = refusalOf(() => parseInput(form, { id }, [], placeholders));
      expect(issues).toMatchObject([{ code: 'invalid-id', path: 'id' }]);
    }
    expect(placeholders.ids).toEqual({});
  });
});
