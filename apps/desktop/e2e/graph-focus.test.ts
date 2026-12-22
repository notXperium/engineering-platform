// Where the focus is after each gesture that takes something away or puts it
// somewhere else (docs/design.md, 14.2). It is read right after the gesture,
// before anything else happens.

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;
beforeAll(async () => {
  bench = new GraphBench(
    await openShowcase({
      projects: [sampleWithView(likeThePattern)],
      size: { width: 1640, height: 1040 },
      system: 'mac',
    }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
  await bench.canvas.focus();
  await bench.press('Meta+0');
});
afterAll(async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
});

/** The name of the box or line with the focus, "canvas", or where else it is. */
const focused = () =>
  bench.page.evaluate(() => {
    const { activeElement } = document;
    if (activeElement?.classList.contains('g-canvas')) return 'canvas';
    return activeElement?.getAttribute('aria-label') ?? activeElement?.tagName ?? '';
  });
const choose = async (key: string) => {
  await bench.press('Escape');
  await bench.box(key).focus();
  await bench.press('Space');
};
/** The next key works: it selects everything. */
const canGoOn = async () => {
  await bench.press('Meta+a');
  expect((await bench.selection()).length).toBeGreaterThan(5);
  await bench.press('Escape');
};

describe('the focus stays in the graph', () => {
  it('at the box around, after a box was deleted without a question', async () => {
    await bench.execute('element.create', {
      title: 'Light sensor',
      parent: await bench.idOf('EL-013'),
    });
    await bench.settled();
    await choose('EL-023');
    await bench.press('Backspace');
    expect(await bench.box('EL-023').count()).toBe(0);
    expect(await focused()).toBe('EL-013 Faceplate');
    await canGoOn();
  });

  it('at the box around, after a box was deleted with a question', async () => {
    await choose('EL-007');
    await bench.press('Backspace');
    const dialog = bench.page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Delete element' }).press('Enter');
    await dialog.waitFor({ state: 'detached' });
    await bench.settled();
    expect(await bench.box('EL-007').count()).toBe(0);
    expect(await focused()).toBe('EL-002 Mainboard');
    await canGoOn();
    await bench.step('undo');
  });

  it('on the canvas, after a line was deleted', async () => {
    const line = bench.line('depends on: ESP32 firmware – SAMD21 firmware');
    await bench.press('Escape');
    await line.focus();
    await bench.press('Space');
    await bench.press('Backspace');
    expect(await line.count()).toBe(0);
    expect(await focused()).toBe('canvas');
    await canGoOn();
    await bench.step('undo');
  });

  it('at the box itself, after it was put into another one with the keyboard', async () => {
    await choose('EL-016');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    await bench.page.getByRole('combobox', { name: 'Search' }).fill('Faceplate');
    await bench.press('Enter');
    expect(await bench.parentOf('EL-016')).toBe('EL-013');
    expect(await focused()).toBe('EL-016 Battery (3-pin)');
    await canGoOn();
    await bench.step('undo');
  });

  it('at the collapsed box around, after it was put into that one', async () => {
    await choose('EL-016');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    await bench.page.getByRole('combobox', { name: 'Search' }).fill('Enclosure');
    await bench.press('Enter');
    expect(await bench.box('EL-016').count()).toBe(0);
    expect(await focused()).toBe('EL-018 Enclosure');
    await canGoOn();
    await bench.step('undo');
  });

  it('at a box that was linked, and at one that was collapsed and expanded', async () => {
    await choose('EL-016');
    await bench.press('Meta+l');
    await bench.page.getByRole('menuitem', { name: 'Relates to' }).press('Enter');
    await bench.page.getByRole('combobox', { name: 'Search' }).fill('2-pin');
    await bench.press('Enter');
    expect(await focused()).toBe('EL-016 Battery (3-pin)');
    await bench.step('undo');
    await choose('EL-013');
    await bench.press('Alt+ArrowLeft');
    expect(await focused()).toBe('EL-013 Faceplate');
    await bench.press('Alt+ArrowRight');
    expect(await focused()).toBe('EL-013 Faceplate');
  });

  it('at the box with the focus, after "Undo" and "Redo" moved it', async () => {
    await choose('EL-016');
    await bench.press('ArrowRight');
    await bench.press('Meta+z');
    expect(await focused()).toBe('EL-016 Battery (3-pin)');
    await bench.press('Meta+Shift+z');
    expect(await focused()).toBe('EL-016 Battery (3-pin)');
  });
});
