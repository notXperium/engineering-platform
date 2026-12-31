// How fast the system graph is, against the limits of
// docs/architecture/05-teststrategie.md, section 6: with real input in the real
// window. The computers of the automatic runs have no graphics card, so what
// they reach is less than what the user gets. Numbers come out with the log. On
// any other computer the limits are as much higher as it is slower now
// (time-limits.ts).

import { writeProject } from '@platform/core/model';
import { createGraphProject, type GraphProjectSize } from '@platform/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { compareDrawing, isComparisonSeen, type DrawingComparison } from './comparison-drawing.ts';
import { repeat, speedOf, startComparison, type Comparison, type Speed } from './computer-speed.ts';
import { GraphBench, type Place } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';
import { describeSpeed, limitHere } from './time-limits.ts';

/** For each gesture; as long as in docs/spikes/code/graph/bench. */
const LONG_ENOUGH = 1500;

interface Frames {
  readonly count: number;
  readonly median: number;
  /** 95 of 100 frames took this long at most. */
  readonly p95: number;
  readonly longest: number;
}

let bench: GraphBench;
let drawing: DrawingComparison;
let comparison: Comparison;

async function open(size: GraphProjectSize) {
  // The test runner says "test", and then the showcase would be built with the
  // slow React for developers. The application ships the other one.
  vi.stubEnv('NODE_ENV', 'production');
  bench = new GraphBench(
    await openShowcase({
      projects: [{ files: writeProject(createGraphProject(size)) }],
      size: { width: 1600, height: 1000 },
    }),
  );
  comparison = await startComparison();
  drawing = await compareDrawing(bench.showcase.app);
  await bench.box('EL-001').waitFor();
  await bench.settled();
}
const close = async () => {
  await drawing.close();
  await comparison.stop();
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
};

const report = (what: string, numbers: object) => {
  const system = `${process.platform} ${process.arch}`;
  console.log(`[speed] ${system} | ${what} | ${JSON.stringify(numbers)}`);
};

/** The times between the frames of the page while `work` goes on. */
async function framesDuring(work: () => Promise<void>): Promise<Frames> {
  expect(await isComparisonSeen(bench.showcase.app)).toBe(false);
  await bench.page.evaluate(() => {
    const times: number[] = [];
    const note = (time: number) => {
      times.push(time);
      if (!Object.hasOwn(globalThis, 'framesEnd')) requestAnimationFrame(note);
    };
    Object.assign(globalThis, { frames: times });
    requestAnimationFrame(note);
  });
  await work();
  const times = await bench.page.evaluate(() => {
    const page = globalThis as unknown as { frames: number[]; framesEnd?: true };
    page.framesEnd = true;
    const { frames } = page;
    return new Promise<number[]>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          delete page.framesEnd;
          resolve(frames);
        });
      });
    });
  });
  const lengths = times
    .slice(1)
    .map((time, index) => time - (times[index] ?? 0))
    .toSorted((a, b) => a - b);
  const at = (share: number) =>
    Math.round((lengths[Math.floor((lengths.length - 1) * share)] ?? 0) * 10) / 10;
  return { count: lengths.length, median: at(0.5), p95: at(0.95), longest: at(1) };
}

/** Moves the pressed pointer around in a closed curve and ends where it began. */
async function pullAround(from: Place, button: 'left' | 'middle', wide: number, high: number) {
  const { mouse } = bench.page;
  await mouse.move(from.x, from.y);
  await mouse.down({ button });
  const start = performance.now();
  for (let time = 0; time < LONG_ENOUGH; time = performance.now() - start) {
    const angle = (2 * Math.PI * time) / LONG_ENOUGH;
    await mouse.move(
      from.x + (wide * (1 - Math.cos(angle))) / 2,
      from.y + (high * Math.sin(angle)) / 2,
    );
  }
  await mouse.move(from.x, from.y);
}

/** Lets go, and takes the step back: the next gesture finds everything where it was. */
async function letGo() {
  const { rev } = await bench.history();
  await bench.page.mouse.up();
  await bench.settled();
  if ((await bench.history()).rev !== rev) await bench.step('undo');
}

/** Closer and back again, with the wheel. */
async function zoomInAndOut(at: Place) {
  const { mouse, keyboard } = bench.page;
  await mouse.move(at.x, at.y);
  await keyboard.down('Control');
  const start = performance.now();
  for (let time = 0; time < LONG_ENOUGH; time = performance.now() - start) {
    await mouse.wheel(0, time < LONG_ENOUGH / 2 ? -30 : 30);
  }
  await keyboard.up('Control');
}

interface Gesture {
  readonly frames: Frames;
  /** From right before it and right after it. */
  readonly speed: Speed;
}

async function gestures(what: string, box: string, frame: string) {
  let before = await drawing.draw();
  const measured: Record<string, Gesture> = {};
  const note = async (gesture: string, frames: Frames) => {
    const after = await drawing.draw();
    measured[gesture] = { frames, speed: speedOf('drawing', [...before, ...after]) };
    before = after;
  };
  await bench.canvas.focus();
  await bench.press('Shift+Digit1');
  const middle = await bench.middle(bench.canvas);
  const { mouse } = bench.page;
  const pan = await framesDuring(() => pullAround(middle, 'middle', 400, 180));
  await mouse.up({ button: 'middle' });
  await bench.settled();
  await note('pan', pan);
  const zoom = await framesDuring(() => zoomInAndOut(middle));
  await bench.settled();
  await note('zoom', zoom);
  await bench.press('Shift+Digit1');
  const leaf = await bench.free(bench.box(box));
  const one = await framesDuring(() => pullAround(leaf, 'left', 140, 60));
  expect(await bench.box(box).getAttribute('class')).toContain('dragging');
  await letGo();
  await note('box', one);
  // Near the edge the canvas moves along, the farther the faster the computer is.
  await bench.press('Shift+Digit1');
  const grip = await bench.free(bench.box(frame).locator('.g-sub__head'));
  const all = await framesDuring(() => pullAround(grip, 'left', 140, 60));
  expect(await bench.box(frame).getAttribute('class')).toContain('dragging');
  await letGo();
  await note('subsystem', all);
  const lines = await bench.page.locator('.react-flow__edge').count();
  const boxes = await bench.page.locator('.g-node, .g-sub').count();
  for (const [gesture, { frames, speed }] of Object.entries(measured)) {
    report(`${what}: ${gesture}`, { boxes, lines, ...frames });
    console.log(describeSpeed(speed));
  }
  return { boxes, measured };
}

/** Where the canvas is, and whether the worker still has the graph. */
const canvasNow = () =>
  bench.page.evaluate(() => {
    const viewport = document.querySelector('.react-flow__viewport');
    const { m41: x } = new DOMMatrix(viewport ? getComputedStyle(viewport).transform : '');
    return { x, isArranging: document.querySelector('.g-header [role="status"]') !== null };
  });

describe('500 boxes', () => {
  beforeAll(() => open({ elements: 500 }));
  afterAll(close);

  it('can be seen for the first time within 1.5 seconds', async () => {
    await bench.page.getByRole('button', { name: 'Elements', exact: true }).click();
    await bench.canvas.waitFor({ state: 'detached' });
    const before = await drawing.draw();
    const time = await bench.page.evaluate(async () => {
      const button = [...document.querySelectorAll('nav button, [data-zone] button')].find(
        (one) => one.textContent === 'System graph',
      );
      const start = performance.now();
      (button as HTMLElement | undefined)?.click();
      const isThere = () => {
        const boxes = document.querySelectorAll<HTMLElement>('.react-flow__node');
        return boxes.length >= 500 && [...boxes].every((box) => box.style.visibility !== 'hidden');
      };
      while (!isThere()) await new Promise((resolve) => requestAnimationFrame(resolve));
      // Until it is on the screen.
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await new Promise((resolve) => setTimeout(resolve));
      return Math.round(performance.now() - start);
    });
    const speed = speedOf('drawing', [...before, ...(await drawing.draw())]);
    report('500 boxes: first picture', { ms: time });
    console.log(describeSpeed(speed));
    expect(time).toBeLessThanOrEqual(limitHere(1500, speed));
  });

  it('follow the pointer at 30 frames a second or more', async () => {
    const { boxes, measured } = await gestures('500 boxes', 'EL-300', 'EL-040');
    expect(boxes).toBeGreaterThanOrEqual(500);
    for (const [gesture, { frames, speed }] of Object.entries(measured)) {
      const { median, p95 } = frames;
      expect.soft(median, `${gesture}, median`).toBeLessThanOrEqual(limitHere(33.4, speed));
      expect.soft(p95, `${gesture}, 95 of 100`).toBeLessThanOrEqual(limitHere(50.5, speed));
    }
  });

  it('are arranged within 2 seconds, while the window stays usable', async () => {
    const [drawnBefore, calculatedBefore] = [
      await drawing.draw(),
      await repeat(9, comparison.calculate),
    ];
    await bench.canvas.focus();
    const middle = await bench.middle(bench.canvas);
    let time = 0;
    const frames = await framesDuring(async () => {
      const done = bench.page.evaluate(async () => {
        const start = performance.now();
        const button = [...document.querySelectorAll<HTMLElement>('.g-header button')].find(
          (one) => one.textContent === 'Arrange',
        );
        button?.click();
        // The header says that it goes on, until the answer is here.
        const isRunning = () => document.querySelector('.g-header [role="status"]') !== null;
        await new Promise((resolve) => requestAnimationFrame(resolve));
        while (isRunning()) await new Promise((resolve) => requestAnimationFrame(resolve));
        return Math.round(performance.now() - start);
      });
      // Meanwhile the user goes on working, and sees that it works.
      await bench.page.mouse.move(middle.x, middle.y);
      const before = await canvasNow();
      for (let step = 0; step < 10; step++) await bench.page.mouse.wheel(20, 0);
      const during = await canvasNow();
      expect(during.isArranging).toBe(true);
      expect(during.x).toBeLessThan(before.x - 50);
      for (let step = 0; step < 10; step++) await bench.page.mouse.wheel(-20, 0);
      time = await done;
    });
    report('500 boxes: arrange', { ms: time, ...frames });
    await bench.page.locator('.banner').waitFor();
    // The worker calculates, and the window draws.
    const calculating = speedOf('calculating', [
      ...calculatedBefore,
      ...(await repeat(9, comparison.calculate)),
    ]);
    const drawingNow = speedOf('drawing', [...drawnBefore, ...(await drawing.draw())]);
    for (const speed of [calculating, drawingNow]) console.log(describeSpeed(speed));
    expect(time).toBeLessThanOrEqual(limitHere(2000, calculating));
    expect(frames.median).toBeLessThanOrEqual(limitHere(33.4, drawingNow));
    await bench.showcase.picture('graph-500-arranged');
  });
});

describe('150 boxes out of 5,000 elements', () => {
  beforeAll(() => open({ elements: 5000, visible: 150 }));
  afterAll(close);

  it('follow the pointer at 50 frames a second or more', async () => {
    const { boxes, measured } = await gestures('150 of 5,000', 'EL-080', 'EL-002');
    expect(boxes).toBeGreaterThan(130);
    expect(boxes).toBeLessThanOrEqual(150);
    await bench.showcase.picture('graph-150-of-5000');
    for (const [gesture, { frames, speed }] of Object.entries(measured)) {
      expect.soft(frames.median, `${gesture}, median`).toBeLessThanOrEqual(limitHere(20, speed));
    }
  });
});
