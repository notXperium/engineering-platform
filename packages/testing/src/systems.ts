import { afterAll, describe } from 'vitest';

/**
 * Tests that make sense on some systems only. Elsewhere they do not exist, so
 * no test is ever skipped. They leave a line in the log of the run, because
 * every use is listed in the report of its work package together with that line.
 */
export function describeOn(
  systems: readonly (typeof process.platform)[],
  name: string,
  tests: () => void,
): void {
  if (!systems.includes(process.platform)) return;
  describe(name, () => {
    tests();
    afterAll(() => {
      console.log(`only on ${systems.join(' and ')}, ran on ${process.platform}: ${name}`);
    });
  });
}
