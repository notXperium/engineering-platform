// How quick this computer is right now: fixed pieces of work that have nothing to
// do with the application. The tests that measure do them again and again between
// their measurements. How much longer than usual they take says how much slower
// everything else of the same kind is at that time (time-limits.ts).
//
// Whoever changes a piece of work here has to measure its line in `usual` again.

import { createHash } from 'node:crypto';
import { mkdtemp, open, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Page } from 'playwright';

export type Work = 'calculating' | 'writing' | 'drawing';

/**
 * Milliseconds on a computer that is as quick as those at GitHub, with nothing
 * beside: medians, for drawing the mean time from one picture to the next. From
 * the computer of a session on 31 December 2026, on which the measured lines took
 * as long as at GitHub on Linux (docs/plan/v0.1b/ap01-messwerte.md).
 */
export const usual: Readonly<Record<Work, number>> = {
  calculating: 17.5,
  writing: 27,
  drawing: 21,
};

export interface Speed {
  readonly work: Work;
  /** What it takes now, in milliseconds, in the same way as `usual`. */
  readonly now: number;
}

/** The lower one of the two in the middle; NaN if there is nothing. */
export function medianOf(times: readonly number[]): number {
  return times.toSorted((a, b) => a - b)[Math.floor((times.length - 1) / 2)] ?? NaN;
}

export function speedOf(work: Work, times: readonly number[]): Speed {
  // Pictures come every 16.7 ms or a multiple of it, so only their mean moves with the load.
  const mean = times.reduce((sum, time) => sum + time, 0) / times.length;
  return { work, now: work === 'drawing' ? mean : medianOf(times) };
}

/** Rows as a project has them, in and out of their notation. */
function rowsAsText(count: number): string {
  const rows = Array.from({ length: count }, (_, index) => ({
    id: `row-${String((index * 7919) % count)}`,
    title: `Row number ${String(index)}`,
    props: { x: 8 * index, y: index % 97, note: 'about as long as most lines' },
  }));
  rows.sort((a, b) => (a.id < b.id ? -1 : 1));
  return rows.map((row) => JSON.stringify(row)).join('\n');
}

/** Milliseconds for work in one thread, as the service does it. */
export function calculate(): number {
  const start = performance.now();
  const rows = rowsAsText(12_000)
    .split('\n')
    .map((line) => JSON.parse(line) as { readonly id: string; readonly props: object });
  const byId = new Map(rows.map((row) => [row.id, { ...row, props: { ...row.props } }]));
  if (byId.size !== rows.length) throw new Error('Rows are missing');
  return performance.now() - start;
}

/** So many times in a row, each after a moment in which others can do their work. */
export async function calculateOften(times: number): Promise<readonly number[]> {
  const all: number[] = [];
  for (let count = 0; count < times; count++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    all.push(calculate());
  }
  return all;
}

/**
 * Milliseconds to bring as much as a command changes in the large project into
 * its notation and to force it to the disk, in the same steps as the store.
 */
export async function write(): Promise<number> {
  const folder = await mkdtemp(path.join(await realpath(tmpdir()), 'computer-speed-'));
  const force = async (place: string) => {
    // A folder cannot be forced to the disk on Windows.
    const file = await open(place, 'r+').catch(() => undefined);
    await file?.sync();
    await file?.close();
  };
  const start = performance.now();
  for (const count of [18_000, 6000, 1]) {
    const text = rowsAsText(count);
    const place = path.join(folder, createHash('sha256').update(text).digest('hex'));
    await writeFile(`${place}.next`, text);
    await force(`${place}.next`);
    await rename(`${place}.next`, place);
    await force(folder);
  }
  const time = performance.now() - start;
  await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  return time;
}

/**
 * Draws boxes and lines over the page for about a second, and takes them away
 * again. Milliseconds from each picture to the next. With every picture other
 * things move, from none of them to all: so some pictures are close to being late
 * on every computer, and the mean grows evenly with the time that they take.
 */
export function draw(page: Page): Promise<readonly number[]> {
  return page.evaluate(async () => {
    const COUNT = 1500;
    const layer = document.createElement('div');
    layer.style.cssText =
      'position:fixed;inset:0;z-index:99999;overflow:hidden;contain:strict;background:white;pointer-events:none';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    const all = Array.from({ length: COUNT }, (_, index) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', 'black');
      svg.append(line);
      const box = document.createElement('div');
      box.textContent = `Box number ${String(index)}`;
      box.style.cssText =
        'position:absolute;width:52px;height:24px;border:1px solid;border-radius:4px;background:#eef;font-size:9px;overflow:hidden';
      return { box, line };
    });
    layer.append(svg, ...all.map(({ box }) => box));
    document.body.append(layer);
    const picture = (step: number, moving: number) => {
      for (const [index, { box, line }] of all.slice(0, moving).entries()) {
        const x = (index % 28) * 56 + (step % 7);
        const y = (Math.floor(index / 28) * 28) % 980;
        box.style.left = `${String(x)}px`;
        box.style.top = `${String(y)}px`;
        line.setAttribute(
          'd',
          `M ${String(x)} ${String(y)} c 90 0 0 90 99 ${String(80 + (step % 3))}`,
        );
      }
    };
    const next = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
    picture(0, COUNT);
    for (let count = 0; count < 3; count++) await next();
    const times: number[] = [];
    let last = await next();
    for (let step = 1; step <= 40; step++) {
      picture(step, Math.round((COUNT * (step % 10)) / 9));
      const now = await next();
      times.push(now - last);
      last = now;
    }
    layer.remove();
    return times;
  });
}
