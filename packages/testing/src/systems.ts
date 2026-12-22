import { afterAll, describe } from 'vitest';

/** The systems of the runs at GitHub (05-teststrategie.md, section 7). */
export type System = 'linux' | 'darwin' | 'win32';

/**
 * Tests that make sense on some systems only. Elsewhere they do not exist, so
 * no test is ever skipped. They leave a line in the log of the run, because
 * every use is listed in the report of its work package together with that line.
 */
export function describeOn(
  systems: readonly [System, ...System[]],
  name: string,
  tests: () => void,
): void {
  if (!systems.some((system) => system === process.platform)) return;
  describe(name, () => {
    tests();
    afterAll(() => {
      console.log(`only on ${systems.join(' and ')}, ran on ${process.platform}: ${name}`);
    });
  });
}
