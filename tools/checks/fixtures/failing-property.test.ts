import * as fc from 'fast-check';
import { it } from 'vitest';

// Deliberately wrong. checks.test.ts expects this file to fail.
it('claims that every integer is smaller than 10', async () => {
  await fc.assert(fc.property(fc.integer(), (n) => n < 10));
});
