import { expect, it } from 'vitest';
import type { describeOn } from './systems.ts';

type Systems = Parameters<typeof describeOn>[0];

// "pnpm check" is the test here: it complains if one of these is allowed.
it('tests on some systems only name at least one, and only those the runs have', () => {
  const allowed: Systems[] = [['linux'], ['darwin', 'win32'], ['linux', 'darwin', 'win32']];
  // @ts-expect-error Without a system the tests would run nowhere, and nobody would notice.
  allowed.push([]);
  // @ts-expect-error There is no run on this system.
  allowed.push(['freebsd']);
  expect(allowed).toHaveLength(5);
});
