// How quick this computer is right now: fixed pieces of work that have nothing to
// do with the application. The tests that measure do them again and again between
// their measurements. How much longer than usual they take says how much slower
// everything else of the same kind is at that time (time-limits.ts).
//
// None of this work is done where the application does its own: were it the same
// process or the same page, whatever keeps the application busy would slow the
// comparison as well and raise the limit, and nobody would see it. Calculating and
// writing have a process of their own (comparison-process.ts), and what has to
// happen in a window has a window of its own.
//
// Whoever changes a piece of work here has to measure its line in `usual` again.

import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, open, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ElectronApplication, Page } from 'playwright';

/**
 * "in a window": the computer prefers the thread of a page to that of another
 * program, so under load it does not become as slow.
 */
export type Work = 'calculating' | 'calculating in a window' | 'writing' | 'drawing';

/**
 * Milliseconds on a computer that is as quick as those at GitHub with Linux, with
 * nothing beside: medians, for drawing the mean time from one picture to the next
 * (docs/plan/v0.1b/ap01-messwerte.md, sections 2 and 11). Drawing took 25.2 to 26.5
 * there. The others are from the computer of a session at a time when it was as
 * quick; there they took a little less, which makes the limits a little stricter.
 */
export const usual: Readonly<Record<Work, number>> = {
  calculating: 18,
  'calculating in a window': 13.5,
  writing: 48,
  drawing: 26,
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

/** So many rows, unless said otherwise. */
const ROWS = 12_000;

/**
 * Work in one thread as the service does it: rows as a project has them, in order,
 * into their notation and out of it again. Also runs in a page, so it uses nothing
 * from outside.
 */
export function calculate(count: number): { readonly time: number; readonly text: string } {
  const start = performance.now();
  const rows = Array.from({ length: count }, (_, index) => ({
    id: `row-${String((index * 7919) % count)}`,
    title: `Row number ${String(index)}`,
    props: { x: 8 * index, y: index % 97, note: 'about as long as most lines' },
  }));
  rows.sort((a, b) => (a.id < b.id ? -1 : 1));
  const text = rows.map((row) => JSON.stringify(row)).join('\n');
  const again = text
    .split('\n')
    .map((line) => JSON.parse(line) as { readonly id: string; readonly props: object });
  const byId = new Map(again.map((row) => [row.id, { ...row, props: { ...row.props } }]));
  if (byId.size !== count) throw new Error('Rows are missing');
  return { time: performance.now() - start, text };
}

/** So many times in a row, each after a moment in which others can do their work. */
export async function repeat(
  times: number,
  once: () => Promise<number>,
): Promise<readonly number[]> {
  const all: number[] = [];
  for (let count = 0; count < times; count++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    all.push(await once());
  }
  return all;
}

/** Milliseconds, in this process. */
export const calculateOnce = (): number => calculate(ROWS).time;

/**
 * Milliseconds to bring as much as a command changes in the large project into
 * its notation and to force it to the disk, in the same steps as the store.
 */
export async function write(): Promise<number> {
  const folder = await mkdtemp(path.join(await realpath(tmpdir()), 'computer-speed-'));
  const force = async (place: string) => {
    // Windows asks for the right to write, and other systems give a folder only for reading.
    const file = await open(place, process.platform === 'win32' ? 'r+' : 'r');
    await file.sync();
    await file.close();
  };
  const start = performance.now();
  for (const count of [18_000, 6000, 1]) {
    const { text } = calculate(count);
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

export interface Comparison {
  /** Milliseconds for each, measured in the other process. */
  readonly calculate: () => Promise<number>;
  readonly write: () => Promise<number>;
  readonly stop: () => Promise<void>;
}

/** What comparison-process.ts is asked for. */
export type Asked = 'calculate' | 'write';

/** Starts the process that calculates and writes for the comparison. */
export async function startComparison(): Promise<Comparison> {
  const child = fork(path.join(import.meta.dirname, 'comparison-process.ts'), { execArgv: [] });
  const ended = new Promise<never>((_resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code) => {
      reject(new Error(`The process of the comparison has ended with ${String(code)}`));
    });
  });
  // Also nobody may be waiting when it ends.
  ended.catch(() => undefined);
  const ask = async (what: Asked): Promise<number> => {
    const answer = once(child, 'message') as Promise<[number]>;
    child.send(what);
    const [time] = await Promise.race([answer, ended]);
    return time;
  };
  // The first times also pay for what is made only once.
  for (let count = 0; count < 3; count++) {
    await ask('calculate');
    await ask('write');
  }
  return {
    calculate: () => ask('calculate'),
    write: () => ask('write'),
    stop: async () => {
      child.disconnect();
      await ended.catch(() => undefined);
    },
  };
}

export interface Board {
  /**
   * Milliseconds from one picture to the next while boxes and lines are drawn for
   * about a second. Nothing if no pictures come at all.
   */
  readonly draw: () => Promise<readonly number[]>;
  /** Milliseconds for the same work as `calculateOnce`, in the window, so many times. */
  readonly calculate: (times: number) => Promise<readonly number[]>;
  readonly close: () => Promise<void>;
}

/** Large enough to draw in, and never covers all of the other window. */
const SIZE = { width: 800, height: 600 };
/** So long at most; without a picture on the screen nobody would end the drawing. */
const LONGEST_DRAWING_MS = 15_000;

/**
 * Opens a small window beside that of the application for the comparison. It is on
 * the screen only while something is drawn in it: in between there is nothing of
 * it to see, and nothing for it to do.
 */
export async function openBoard(app: ElectronApplication): Promise<Board> {
  const opened = app.waitForEvent('window');
  const id = await app.evaluate(async ({ BrowserWindow }, size) => {
    const board = new BrowserWindow({ ...size, useContentSize: true, show: false });
    await board.loadURL('about:blank');
    return board.id;
  }, SIZE);
  const page = await opened;
  const setVisible = (isVisible: boolean) =>
    app.evaluate(
      ({ BrowserWindow }, [board, isShown]) => {
        const window = BrowserWindow.fromId(board);
        // The window of the application keeps the focus.
        if (isShown) window?.showInactive();
        else window?.hide();
      },
      [id, isVisible] as const,
    );
  const onTheScreen = async (work: () => Promise<readonly number[]>) => {
    await setVisible(true);
    try {
      return await work();
    } finally {
      await setVisible(false);
      // Until the other window is drawn again where this one was.
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  };
  return {
    draw: () => onTheScreen(() => draw(page)),
    calculate: (times) =>
      onTheScreen(() =>
        repeat(times, async () => {
          const done = await page.evaluateHandle(calculate, ROWS);
          const time = await done.evaluate((result) => result.time);
          await done.dispose();
          return time;
        }),
      ),
    // Without asking the application, which has its own rules for the end of a window.
    close: () =>
      app.evaluate(({ BrowserWindow }, board) => {
        BrowserWindow.fromId(board)?.destroy();
      }, id),
  };
}

/**
 * With every picture other things move, from none of them to all: so some
 * pictures are close to being late on every computer, and the mean grows evenly
 * with the time that they take.
 */
async function draw(page: Page): Promise<readonly number[]> {
  const drawing = page.evaluate(async () => {
    const COUNT = 2500;
    const layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;background:white';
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
        'position:absolute;width:24px;height:16px;border:1px solid;border-radius:4px;background:#eef;font-size:9px;overflow:hidden';
      return { box, line };
    });
    layer.append(svg, ...all.map(({ box }) => box));
    document.body.append(layer);
    const picture = (step: number, moving: number) => {
      for (const [index, { box, line }] of all.slice(0, moving).entries()) {
        const x = (index % 28) * 28 + (step % 7);
        const y = (Math.floor(index / 28) * 20) % 580;
        box.style.left = `${String(x)}px`;
        box.style.top = `${String(y)}px`;
        line.setAttribute(
          'd',
          `M ${String(x)} ${String(y)} c 50 0 0 50 59 ${String(40 + (step % 3))}`,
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
  const { promise: tooLong, resolve } = Promise.withResolvers<readonly number[]>();
  const timer = setTimeout(resolve, LONGEST_DRAWING_MS, []);
  try {
    return await Promise.race([drawing, tooLong]);
  } finally {
    clearTimeout(timer);
  }
}
