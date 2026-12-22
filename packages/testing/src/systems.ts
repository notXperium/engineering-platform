import { describe } from 'vitest';

/**
 * Tests that make sense on some systems only. Elsewhere they do not exist, so
 * no test is ever skipped. Every use is listed in the report of its work
 * package, with the line of the run that shows it.
 */
export function describeOn(
  systems: readonly (typeof process.platform)[],
  name: string,
  tests: () => void,
): void {
  if (systems.includes(process.platform)) describe(`${name} (only on ${process.platform})`, tests);
}
