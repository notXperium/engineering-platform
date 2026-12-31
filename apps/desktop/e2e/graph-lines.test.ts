// The lines of the system graph keep out of the way of boxes (docs/design.md,
// 9.4, "Ausweichen"), looked at on the screen: at rest and while a box is pulled.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraphBench } from './graph-bench.ts';
import { openShowcase, pictures } from './showcase/open-showcase.ts';

let bench: GraphBench;

/** The whole sample project, with its view as it lies in the repository. */
beforeAll(async () => {
  bench = new GraphBench(await openShowcase());
  await bench.box('EL-001').waitFor();
  await bench.settled();
});
afterAll(async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
});

describe('the whole sample project', () => {
  it('can be seen as one picture', async () => {
    // Twice as many pixels, so that every line can be followed.
    const { page } = bench;
    const devtools = await page.context().newCDPSession(page);
    const size = { width: 1440, height: 900, mobile: false };
    await devtools.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 2 });
    await bench.settled();
    const { data } = await devtools.send('Page.captureScreenshot', { format: 'png' });
    mkdirSync(pictures, { recursive: true });
    writeFileSync(path.join(pictures, 'graph-lines.png'), Buffer.from(data, 'base64'));
    await devtools.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 1 });
    await bench.settled();
  });
});
