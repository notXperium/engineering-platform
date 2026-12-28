import { describeMeasurements, measureStore } from '@platform/testing/measure-store';
import { expect, it } from 'vitest';

// No limit is checked here: other tests run at the same time. AP12 does that.
it(
  'works with a large and a small project; the times are printed',
  { timeout: 180_000 },
  async () => {
    const measurements = await measureStore(5);
    console.log(`${process.platform}\n${describeMeasurements(measurements)}`);
    expect(measurements).toHaveLength(10);
  },
);
