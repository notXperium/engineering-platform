// The rules follow the types of the core. If the core gets a new value, kind or
// field, its rule must not compile any more: otherwise the window would refuse
// what the service sends. The compiler checks this file ("pnpm check"), and
// complains as well when one of the errors expected here is gone.

import { z } from '@platform/core/model';
import { expect, it } from 'vitest';
import { covering, type FieldsOf } from './forms.ts';

type Shape =
  | { readonly kind: 'dot' }
  | { readonly kind: 'line'; readonly length: number; readonly color?: string };

const dot = z.strictObject({ kind: z.literal('dot') });
const line = z.strictObject({
  kind: z.literal('line'),
  length: z.number(),
  color: z.string().exactOptional(),
} satisfies FieldsOf<Extract<Shape, { kind: 'line' }>>);

it('a rule that covers its type is handed on as it is', () => {
  const rule = z.enum(['a', 'b']);
  expect(covering<'a' | 'b'>()(rule)).toBe(rule);
  const shape = z.discriminatedUnion('kind', [dot, line]);
  expect(covering<Shape>()(shape)).toBe(shape);
});

it('a rule that misses something does not compile', () => {
  // @ts-expect-error The value "b" is missing.
  covering<'a' | 'b'>()(z.enum(['a']));
  // @ts-expect-error The type has no value "c".
  covering<'a' | 'b'>()(z.enum(['a', 'b', 'c']));
  // @ts-expect-error The kind "line" is missing.
  covering<Shape>()(z.discriminatedUnion('kind', [dot]));
  // @ts-expect-error The field "color" of one of the kinds is missing.
  const fields = { kind: z.string(), length: z.number() } satisfies FieldsOf<Shape>;
  expect(fields).toBeDefined();
});
