// "Delete" with its question, arranging, and the search in the system graph, at
// the showcase with the real commands. Pictures land in dist/pictures.

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;

async function open(places: Readonly<Record<string, object>> = likeThePattern) {
  bench = new GraphBench(
    await openShowcase({
      projects: [sampleWithView(places)],
      size: { width: 1640, height: 1040 },
      system: 'mac',
    }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
}
const close = async () => {
  expect(bench.showcase.complaints).toEqual([]);
  await bench.showcase.close();
};
const dialog = () => bench.page.getByRole('dialog');

describe('"Delete" without a graph on the screen', () => {
  beforeAll(async () => {
    await open();
    await bench.page.getByRole('button', { name: 'Elements', exact: true }).click();
    await bench.settled();
    expect(await bench.canvas.count()).toBe(0);
  });
  afterAll(close);

  it('says what the mainboard would take along, and one "Undo" brings all of it back', async () => {
    await bench.select('EL-002');
    await bench.isOneStep('Delete element', async () => {
      await bench.run('object.delete');
      await dialog().waitFor();
      const text = await dialog().innerText();
      expect(text).toContain('Delete “Mainboard”?');
      const facts = await dialog().getByRole('listitem').allInnerTexts();
      expect(facts.map((fact) => fact.replaceAll(/\s+/g, ' '))).toEqual([
        '10 child elements',
        '64 links',
        '11 interfaces that would have fewer than two ends',
      ]);
      await bench.settled();
      await bench.showcase.picture('delete-dialog');
      await bench.showcase.setTheme('dark');
      await bench.showcase.picture('delete-dialog-dark');
      await bench.showcase.setTheme('light');
      await dialog().getByRole('button', { name: 'Delete element' }).click();
      await dialog().waitFor({ state: 'detached' });
    });
    await bench.page
      .locator('.toast', { hasText: 'Deleted “Mainboard” and 10 child elements.' })
      .waitFor();
    await bench.step('undo');
  });

  it('can keep the child elements, and then says other numbers', async () => {
    await bench.select('EL-002');
    await bench.isOneStep('Delete element', async () => {
      await bench.run('object.delete');
      await dialog().getByRole('radio', { name: 'Keep the child elements' }).click();
      expect(await dialog().innerText()).not.toContain('11 interfaces');
      await dialog().getByRole('button', { name: 'Delete element' }).click();
      await dialog().waitFor({ state: 'detached' });
    });
    expect(await bench.parentOf('EL-003')).toBe('EL-001');
    await bench.step('undo');
    expect(await bench.parentOf('EL-003')).toBe('EL-002');
  });

  it('does nothing when the question is closed', async () => {
    const { rev } = await bench.history();
    await bench.select('EL-002');
    await bench.run('object.delete');
    await dialog().waitFor();
    await bench.press('Escape');
    expect(await dialog().count()).toBe(0);
    expect((await bench.history()).rev).toBe(rev);
  });

  it('refuses to delete the device, and says why', async () => {
    const { rev } = await bench.history();
    await bench.select('EL-001');
    await bench.run('object.delete');
    await bench.page.locator('.toast').last().waitFor();
    expect(await dialog().count()).toBe(0);
    expect((await bench.history()).rev).toBe(rev);
  });

  it('deletes several things of different kinds in one step', async () => {
    await bench.select('EL-016', 'EL-017', 'REQ-001');
    await bench.isOneStep('Delete 3 objects', async () => {
      await bench.run('object.delete');
      expect(await dialog().innerText()).toContain('Delete 3 objects?');
      await dialog().getByRole('button', { name: 'Delete 3 objects' }).click();
      await dialog().waitFor({ state: 'detached' });
    });
    await bench.step('undo');
  });
});

describe('"Delete" in the graph', () => {
  beforeAll(() => open());
  afterAll(close);

  it('takes a single link with one key, without a question', async () => {
    await bench.line('depends on: ESP32 firmware – SAMD21 firmware').focus();
    await bench.press('Space');
    await bench.isOneStep('Delete link', () => bench.press('Backspace'));
    await bench.page.locator('.toast', { hasText: 'Deleted the link.' }).waitFor();
    // The next key arrives in the graph.
    const isInside = await bench.canvas.evaluate((area) => area.contains(document.activeElement));
    expect(isInside).toBe(true);
    await bench.step('undo');
  });
});

describe('arranging', () => {
  beforeAll(() => open());
  afterAll(close);
  const band = () =>
    bench.page.locator('.banner', { hasText: 'The new arrangement is not saved yet.' });
  const start = async () => {
    await bench.page.getByRole('button', { name: 'Arrange', exact: true }).click();
    await band().waitFor();
    await bench.settled();
  };

  it('first shows what it would be, and "Revert" leaves everything as it was', async () => {
    const { rev } = await bench.history();
    await bench.canvas.focus();
    await bench.press('Shift+Digit1');
    const before = await bench.rect(bench.box('EL-012'));
    await start();
    await bench.showcase.picture('graph-arranged');
    expect((await bench.history()).rev).toBe(rev);
    await band().getByRole('button', { name: 'Revert' }).click();
    await bench.settled();
    const hasFocus = await bench.canvas.evaluate((area) => area === document.activeElement);
    expect(hasFocus).toBe(true);
    const after = await bench.rect(bench.box('EL-012'));
    expect(after.x).toBeCloseTo(before.x, 0);
    expect(after.y).toBeCloseTo(before.y, 0);
    expect((await bench.history()).rev).toBe(rev);
  });

  it('keeps it as one step, with no box above another one', async () => {
    await start();
    await bench.isOneStep('Arrange graph', () =>
      band().getByRole('button', { name: 'Keep arrangement' }).click(),
    );
    const overlaps = await bench.page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.g-node, .g-junction')].map((box) => {
        const { left, right, top, bottom } = box.getBoundingClientRect();
        return { left, right, top, bottom, name: box.textContent };
      });
      return boxes.flatMap((a, index) =>
        boxes
          .slice(index + 1)
          .filter(
            (b) =>
              a.left < b.right - 0.5 &&
              b.left < a.right - 0.5 &&
              a.top < b.bottom - 0.5 &&
              b.top < a.bottom - 0.5,
          )
          .map((b) => `${a.name} / ${b.name}`),
      );
    });
    expect(overlaps).toEqual([]);
    await bench.step('undo');
  });
});

describe('arranging that takes too long', () => {
  beforeAll(async () => {
    await open();
    // Stands in for a graph that is too big: a worker that never answers.
    await bench.page.evaluate(() => {
      class SilentWorker {
        postMessage(): void {
          // Says nothing.
        }
        terminate(): void {
          // Nothing to end.
        }
      }
      Object.assign(globalThis, { Worker: SilentWorker });
    });
  });
  afterAll(close);
  const header = () => bench.page.locator('.g-header');
  const start = async () => {
    await header().getByRole('button', { name: 'Arrange', exact: true }).click();
    await header().getByText('Arranging…').waitFor();
  };

  it('can be canceled, and the graph can be used all the time', async () => {
    const { rev } = await bench.history();
    await start();
    const { x, y } = await bench.middle(bench.box('EL-008'));
    await bench.page.mouse.click(x, y);
    expect(await bench.page.locator('.g-node--selected').count()).toBe(1);
    await header().getByRole('button', { name: 'Cancel' }).click();
    await header().getByRole('button', { name: 'Arrange', exact: true }).waitFor();
    expect(await bench.page.locator('.banner').count()).toBe(0);
    expect((await bench.history()).rev).toBe(rev);
  });

  it('is stopped after five seconds, and says so', async () => {
    await start();
    const band = bench.page.locator('.banner');
    await band.waitFor();
    expect(await band.innerText()).toContain(
      'Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.',
    );
    await bench.settled();
    await bench.showcase.picture('graph-arranging-stopped');
    await band.getByRole('button', { name: 'Dismiss' }).click();
    await bench.settled();
    expect(await band.count()).toBe(0);
  });
});

describe('the search in the graph', () => {
  beforeAll(() => open({ ...likeThePattern, 'EL-013': { x: 736, y: 136, collapsed: true } }));
  afterAll(close);
  const field = () => bench.page.locator('.g-search input');
  const count = () => bench.page.locator('.g-search__count').innerText();

  it('dims what does not match, counts, and goes from one to the next', async () => {
    await bench.canvas.click({ position: { x: 8, y: 8 } });
    await bench.press('Meta+f');
    await bench.page.keyboard.type('firmware');
    await bench.settled();
    expect(await count()).toBe('1 of 2');
    expect(await bench.box('EL-007').locator('.is-dimmed').count()).toBe(1);
    expect(await bench.box('EL-021').locator('.is-dimmed').count()).toBe(0);
    await bench.showcase.picture('graph-search');
    await bench.press('Enter');
    expect(await count()).toBe('2 of 2');
    await bench.press('Enter');
    expect(await count()).toBe('1 of 2');
    await bench.press('Shift+Enter');
    expect(await count()).toBe('2 of 2');
  });

  it('finds what is inside of a collapsed box, by the box', async () => {
    await field().fill('touchwheel');
    await bench.settled();
    expect(await bench.box('EL-013').locator('.is-match').count()).toBe(1);
    expect(await bench.box('EL-007').locator('.is-dimmed').count()).toBe(1);
  });

  it('ends with Escape', async () => {
    await field().press('Escape');
    await bench.settled();
    expect(await field().count()).toBe(0);
    expect(await bench.page.locator('.is-dimmed').count()).toBe(0);
  });
});
