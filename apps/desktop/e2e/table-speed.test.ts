// Scrolling through a table with 5,000 rows (05-teststrategie.md, section 6;
// AP9, point 2): with the wheel at the pace of a quick hand, and with the bar
// from one end to the other. The time from one picture to the next is taken in
// the page. The computers at GitHub have no graphics card. On any other computer
// the limits are as much higher as it draws more slowly now (time-limits.ts).

import { writeProject } from '@platform/core/model';
import { createLargeProject } from '@platform/testing';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { compareDrawing, isComparisonSeen, type DrawingComparison } from './comparison-drawing.ts';
import { speedOf } from './computer-speed.ts';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';
import { describeSpeed, limitHere } from './time-limits.ts';

const ROWS = 5000;
const MEDIAN = 20;
/** 95 % of the pictures have to be faster. */
const NEARLY_ALL = 50;

/** Half of its objects are elements. */
const large = createLargeProject({ objects: 2 * ROWS + 400, links: 15_000 });

let showcase: Showcase;
let comparison: DrawingComparison;
beforeAll(async () => {
  // The test runner says "test", and then the showcase would be built with the
  // slow React for developers. The application ships the other one.
  vi.stubEnv('NODE_ENV', 'production');
  showcase = await openShowcase({ projects: [{ files: writeProject(large) }] });
  comparison = await compareDrawing(showcase.app);
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await comparison.close();
  await showcase.close();
});

/** Milliseconds between the pictures while `move` changes the place of the content. */
const measure = (way: 'wheel' | 'ends') =>
  showcase.page.evaluate(async (how) => {
    const grid = document.querySelector<HTMLElement>('[role="grid"]');
    if (!grid) throw new Error('No table');
    const times: number[] = [];
    const end = grid.scrollHeight - grid.clientHeight;
    /** Eight rows with each picture: nobody reads any more, but it still moves evenly. */
    const step = how === 'wheel' ? 208 : end / 240;
    let last = await new Promise<number>((resolve) => requestAnimationFrame(resolve));
    for (let count = 1; count <= 240; count++) {
      grid.scrollTop = step * count;
      const now = await new Promise<number>((resolve) => requestAnimationFrame(resolve));
      times.push(now - last);
      last = now;
    }
    // What is in sight belongs to where the content stands now.
    const rows = [...grid.querySelectorAll('[data-row]')].map((row) => row.getBoundingClientRect());
    const { top, bottom } = grid.getBoundingClientRect();
    const seen = rows.filter((row) => row.bottom > top && row.top < bottom).length;
    return { times, seen, room: grid.clientHeight, drawn: rows.length };
  }, way);

const share = (times: readonly number[], part: number): number =>
  times.toSorted((a, b) => a - b)[Math.min(times.length - 1, Math.floor(times.length * part))] ?? 0;

it('5,000 rows move evenly, and only those in sight are drawn', async () => {
  const { page } = showcase;
  await page.getByRole('button', { name: 'Elements', exact: true }).click();
  const grid = page.getByRole('grid');
  await grid.waitFor();
  expect(Number(await grid.getAttribute('aria-rowcount'))).toBeGreaterThanOrEqual(ROWS);
  // The first round also pays for what is made only once.
  await measure('wheel');
  let before = await comparison.draw();
  for (const way of ['wheel', 'ends'] as const) {
    expect(await isComparisonSeen(showcase.app)).toBe(false);
    const { times, seen, room, drawn } = await measure(way);
    const [median, nearlyAll, longest] = [0.5, 0.95, 1].map((part) => share(times, part));
    console.log(
      `table with ${String(ROWS)} rows, ${way}, ${process.platform}: ` +
        `median ${String(median?.toFixed(1))} ms, 95 % ${String(nearlyAll?.toFixed(1))} ms, ` +
        `longest ${String(longest?.toFixed(1))} ms`,
    );
    const after = await comparison.draw();
    const speed = speedOf('drawing', [...before, ...after]);
    before = after;
    console.log(describeSpeed(speed));
    expect(seen).toBeGreaterThanOrEqual(Math.floor(room / 26) - 1);
    expect(drawn).toBeLessThan(80);
    expect(median).toBeLessThanOrEqual(limitHere(MEDIAN, speed));
    expect(nearlyAll).toBeLessThan(limitHere(NEARLY_ALL, speed));
  }
  expect(showcase.complaints).toEqual([]);
});
