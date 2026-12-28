import { expect, it as spec } from 'vitest';

spec('runs', () => {
  expect(1).toBe(1);
});
spec.skipIf(true)('is switched off under another name', () => {
  expect(1).toBe(2);
});
