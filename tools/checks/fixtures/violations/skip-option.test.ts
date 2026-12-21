import { expect, it } from 'vitest';

it('is switched off by an option', { skip: true }, () => {
  expect(1).toBe(2);
});
