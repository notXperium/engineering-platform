// The comparison must neither be slowed by the application nor change what is
// measured in it (AP1 of v0.1b, review of round 0).

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { compareDrawing, isComparisonSeen } from './comparison-drawing.ts';
import { openBoard, startComparison } from './computer-speed.ts';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

/** Leaves this process only moments in between, as a service that is busy with much. */
async function busyUntil(isDone: () => boolean): Promise<void> {
  while (!isDone()) {
    const end = performance.now() + 300;
    while (performance.now() < end);
    await new Promise((resolve) => setTimeout(resolve));
  }
}

it('calculating and writing are not slowed by the process of the test, where the service runs', async () => {
  const comparison = await startComparison();
  for (const work of [comparison.calculate, comparison.write]) {
    let time: number | undefined;
    const working = work().then((answer) => {
      time = answer;
    });
    await busyUntil(() => time !== undefined);
    await working;
    // Every step of the writing would have waited for 300 ms.
    expect(time).toBeLessThan(1000);
  }
  await comparison.stop();
});

it('says so when its process ends, and does not wait for ever', async () => {
  const comparison = await startComparison();
  await comparison.stop();
  await expect(comparison.calculate()).rejects.toThrow('The process of the comparison has ended');
});

describe('the window of the comparison', () => {
  let showcase: Showcase;
  beforeAll(async () => {
    showcase = await openShowcase();
  });
  afterAll(() => showcase.close());
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const windows = () =>
    showcase.app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length);

  it('is on the screen only while something is drawn in it', async () => {
    const board = await openBoard(showcase.app);
    expect(await isComparisonSeen(showcase.app)).toBe(false);
    const drawing = board.draw();
    await expect.poll(() => isComparisonSeen(showcase.app)).toBe(true);
    expect((await drawing).length).toBeGreaterThan(0);
    expect(await isComparisonSeen(showcase.app)).toBe(false);
    expect(await showcase.page.evaluate(() => document.hasFocus())).toBe(true);
    await board.close();
    expect(await windows()).toBe(1);
  });

  it('does not exist at GitHub before everything is measured', async () => {
    vi.stubEnv('GITHUB_ACTIONS', 'true');
    const comparison = await compareDrawing(showcase.app);
    expect(await comparison.draw()).toEqual([]);
    expect(await windows()).toBe(1);
    const printed = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    await comparison.close();
    expect(printed.mock.calls.join('\n')).toMatch(/drawing takes [\d.]+ ms/);
    printed.mockRestore();
    expect(await windows()).toBe(1);
  });
});
