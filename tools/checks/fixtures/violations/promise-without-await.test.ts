import * as fc from 'fast-check';
import { it } from 'vitest';

it('never notices that the property is wrong', () => {
  fc.assert(fc.property(fc.integer(), (n) => n < 10));
});
