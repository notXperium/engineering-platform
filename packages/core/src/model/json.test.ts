import { describe, expect, it } from 'vitest';
import { parseJsonObject } from './json.ts';

describe('parseJsonObject', () => {
  it.each(['', '   ', '{', '[]', 'null', '1', '"text"', '{"a":1}{"b":2}', "{'a':1}", '{"a":NaN}'])(
    'refuses %j: no JSON object',
    (text) => {
      expect(parseJsonObject(text)).toEqual({ ok: false, reason: 'not-an-object' });
    },
  );

  it.each([
    '1e999',
    '-1e999',
    '12345678901234567890',
    '1e-999',
    '9007199254740993',
    '10000000000000000000000000001',
  ])('refuses the number %s, which would be written as another one', (number) => {
    expect(parseJsonObject(`{"a":[${number}]}`)).toEqual({
      ok: false,
      reason: 'unsupported-value',
    });
    expect(parseJsonObject(`{"a": ${number}}`)).toEqual({ ok: false, reason: 'unsupported-value' });
  });

  it.each([
    ['0', 0],
    ['0.0e5', 0],
    ['0.10000000000000001', 0.1],
    ['1.7976931348623157e308', Number.MAX_VALUE],
    ['5e-324', Number.MIN_VALUE],
    ['9007199254740991', Number.MAX_SAFE_INTEGER],
    ['12345678901234567000', 12345678901234567000],
    ['1e+21', 1e21],
  ])('accepts the number %s', (text, value) => {
    expect(parseJsonObject(`{"a":${text}}`)).toEqual({ ok: true, value: { a: value } });
  });

  it('does not take digits in a text for a number', () => {
    const value = { a: 'x:12345678901234567890', b: '\\":[1e999,', '01E5': ',1e999' };
    expect(parseJsonObject(JSON.stringify(value))).toEqual({ ok: true, value });
  });

  it('refuses a nesting nobody can follow, but not many brackets side by side', () => {
    const nested = (depth: number): string => `{"a":${'['.repeat(depth)}1${']'.repeat(depth)}}`;
    expect(parseJsonObject(nested(99)).ok).toBe(true);
    expect(parseJsonObject(nested(101))).toEqual({ ok: false, reason: 'unsupported-value' });
    expect(parseJsonObject(nested(100_000)).ok).toBe(false);
    const wide = JSON.stringify({ a: Array.from({ length: 500 }, () => ({})) });
    expect(parseJsonObject(wide).ok).toBe(true);
  });
});
