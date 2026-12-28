import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { PersistentMap } from './persistent-map.ts';

it('behaves like a map, and no version ever changes', { timeout: 120_000 }, async () => {
  // Large enough that the changes are worked in several times.
  const change = fc.array(fc.tuple(fc.nat({ max: 200 }), fc.option(fc.nat(), { nil: undefined })), {
    maxLength: 120,
    size: 'max',
  });
  await fc.assert(
    fc.property(fc.array(change, { maxLength: 15, size: 'max' }), (changes) => {
      const expected = new Map<number, number>();
      const versions: { map: PersistentMap<number, number>; expected: Map<number, number> }[] = [];
      let map = PersistentMap.empty<number, number>();
      for (const entries of changes) {
        map = map.with(new Map(entries));
        for (const [key, value] of new Map(entries)) {
          if (value === undefined) expected.delete(key);
          else expected.set(key, value);
        }
        versions.push({ map, expected: new Map(expected) });
      }
      for (const version of versions) {
        for (let key = 0; key <= 200; key++) {
          expect(version.map.get(key)).toBe(version.expected.get(key));
        }
      }
    }),
    // Such long examples would take minutes to shrink.
    { numRuns: 30, endOnFailure: true },
  );
});
