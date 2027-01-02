// "Delete" with its question, arranging, and the search in the system graph, at
// the showcase with the real commands. Pictures land in dist/pictures.

import type { App } from '@platform/ui';
import type { Locator } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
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
        '67 links',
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

describe('the "Undo" of the message after deleting', () => {
  beforeAll(() => open());
  afterAll(close);
  const undo = () => bench.page.locator('.toast').getByRole('button', { name: 'Undo' }).last();

  it('takes back the deletion as long as nothing came after it', async () => {
    const before = await bench.content();
    await bench.line('depends on: ESP32 firmware – SAMD21 firmware').focus();
    await bench.press('Space');
    await bench.press('Backspace');
    await undo().click();
    await bench.settled();
    expect(await bench.content()).toBe(before);
    expect(await bench.canRedo()).toBe(true);
  });

  it('brings a link back alone when something newer lies above it (15.5, rule 5)', async () => {
    const line = bench.line('depends on: ESP32 firmware – SAMD21 firmware');
    await line.focus();
    await bench.press('Space');
    await bench.press('Backspace');
    await undo().waitFor();
    await bench.execute('object.update', {
      id: await bench.idOf('EL-016'),
      patch: { title: 'Newer' },
    });
    await bench.settled();
    expect(await line.count()).toBe(0);
    const { rev } = await bench.history();
    await undo().click();
    await poll(() => line.count()).toBe(1);
    await bench.settled();
    expect((await bench.history()).rev).toBe(rev + 1);
    expect(await bench.box('Newer').count()).toBe(1);
  });

  it('takes back nothing of an object when something newer lies above it, and says so', async () => {
    await bench.execute('object.create', { type: 'function', title: 'Probe function' });
    await bench.selectIds(await bench.idOf('FN-008'));
    await bench.runBeside('object.delete');
    await bench.page.locator('.toast', { hasText: 'Deleted “Probe function”.' }).waitFor();
    await bench.execute('object.update', {
      id: await bench.idOf('EL-016'),
      patch: { title: 'Newest' },
    });
    await bench.settled();
    const { rev } = await bench.history();
    const before = await bench.content();
    await undo().click();
    await bench.page
      .locator('.toast', { hasText: 'Can’t undo: there are newer changes. Undo them first.' })
      .waitFor();
    await bench.settled();
    expect((await bench.history()).rev).toBe(rev);
    expect(await bench.content()).toBe(before);
    expect(await bench.box('Newest').count()).toBe(1);
  });
});

describe('deleting a note', () => {
  beforeAll(() => open());
  afterAll(close);

  it('asks nothing, although it is linked with two objects', async () => {
    await bench.execute('note.create', {
      text: 'Probe note',
      about: [await bench.idOf('EL-016'), await bench.idOf('EL-017')],
    });
    const id = await bench.page.evaluate(() => {
      const { app } = globalThis as unknown as {
        app: {
          store: { getState(): { session?: { store: { getState(): { graph: Graph } } } } };
        };
      };
      interface Graph {
        objects(type: string): readonly { id: string; title?: string }[];
      }
      const graph = app.store.getState().session?.store.getState().graph;
      return graph?.objects('note').find(({ title }) => title === 'Probe note')?.id ?? '';
    });
    await bench.selectIds(id);
    await bench.isOneStep('Delete note', () => bench.runBeside('object.delete'));
    expect(await dialog().count()).toBe(0);
    await bench.page.locator('.toast', { hasText: 'Deleted “Probe note”.' }).waitFor();
  });
});

describe('"Delete" in the graph', () => {
  beforeAll(() => open());
  afterAll(close);

  it('takes a single link with one key, without a question', async () => {
    await bench.line('depends on: ESP32 firmware – SAMD21 firmware').focus();
    await bench.press('Space');
    await bench.isOneStep('Delete link', () => bench.press('Backspace'));
    const text = 'Deleted the link between “ESP32 firmware” and “SAMD21 firmware”.';
    await bench.page.locator('.toast', { hasText: text }).waitFor();
    // The next key arrives in the graph.
    const isInside = await bench.canvas.evaluate((area) => area.contains(document.activeElement));
    expect(isInside).toBe(true);
    await bench.step('undo');
  });
});

describe('what is selected but not shown in the graph', () => {
  beforeAll(() => open());
  afterAll(close);
  const inspector = () => bench.page.locator('[data-zone="inspector"]');
  const entry = (name: string) => bench.page.getByRole('navigation').getByRole('button', { name });
  /** In the table of the requirements; then back to the graph, where no requirement can be seen. */
  const selectRequirement = async () => {
    await entry('Engineering').click();
    await bench.page.locator('[data-row]', { hasText: 'REQ-001' }).first().click();
    await inspector().getByText('REQ-001', { exact: true }).waitFor();
    await entry('System').click();
    await bench.box('EL-016').waitFor();
    await bench.settled();
    expect(await bench.selection()).toEqual([await bench.idOf('REQ-001')]);
  };
  const isThere = async (key: string) => (await bench.content()).includes(`"key":"${key}"`);
  const linkMenu = () => bench.page.getByRole('menu');

  it('is not meant by the space bar, "Delete" and "Link to"', async () => {
    await selectRequirement();
    await bench.box('EL-016').focus();
    await bench.press('Space');
    expect(await bench.selection()).toEqual([await bench.idOf('EL-016')]);
    await inspector().getByText('EL-016', { exact: true }).waitFor();
    await bench.press('Meta+l');
    await linkMenu().waitFor();
    await bench.press('Escape');
    await bench.press('Backspace');
    await dialog().waitFor();
    expect(await dialog().innerText()).toContain('Delete “Battery (3-pin)”?');
    await dialog().getByRole('button', { name: 'Delete element' }).click();
    await poll(() => isThere('EL-016')).toBe(false);
    expect(await isThere('REQ-001')).toBe(true);
    await bench.step('undo');
  });

  it('stays selected for the inspector, but no key of the graph reaches it', async () => {
    await selectRequirement();
    const { rev } = await bench.history();
    await bench.box('EL-016').focus();
    for (const key of ['Backspace', 'Delete', 'Meta+l', 'F2']) {
      await bench.press(key);
      expect(await dialog().count(), key).toBe(0);
      expect(await linkMenu().count(), key).toBe(0);
      // "F2" is about the box with the focus.
      if (key === 'F2') await bench.press('Escape');
    }
    expect((await bench.history()).rev).toBe(rev);
    await inspector().getByText('REQ-001', { exact: true }).waitFor();
    // From there it can be linked and deleted as before.
    await inspector().locator('.insp-head__title, h3').first().click();
    await inspector().focus();
    await bench.press('Meta+l');
    await linkMenu().waitFor();
    await bench.press('Escape');
    await bench.isOneStep('Delete requirement', async () => {
      await inspector().getByRole('button', { name: 'More actions' }).click();
      await bench.page.getByRole('menuitem', { name: 'Delete' }).click();
      await dialog().getByRole('button', { name: 'Delete requirement' }).click();
      await dialog().waitFor({ state: 'detached' });
    });
    await bench.step('undo');
  });

  it('is in the menu of the system as soon as the focus is in the inspector', async () => {
    await bench.page.evaluate(() => {
      const { app } = globalThis as unknown as { app: App };
      const shell: { reportMenu: App['shell']['reportMenu'] } = app.shell;
      const report = shell.reportMenu;
      // What the main process is told: a Mac draws its menu from it.
      shell.reportMenu = (state) => {
        const isOn = String(state['object.link-to']?.enabled);
        document.documentElement.dataset['linkTo'] = isOn;
        report(state);
      };
    });
    const isOn = () => bench.page.locator('html').getAttribute('data-link-to');
    await selectRequirement();
    await inspector().focus();
    await poll(isOn).toBe('true');
    await bench.box('EL-016').focus();
    await poll(isOn).toBe('false');
    await inspector().focus();
    await poll(isOn).toBe('true');
    // What is shown is meant from everywhere.
    await bench.box('EL-016').focus();
    await bench.press('Space');
    await poll(isOn).toBe('true');
  });

  it('is added to with the mouse as before, and the graph still means only what it shows', async () => {
    await selectRequirement();
    const at = await bench.free(bench.box('EL-016'));
    await bench.page.keyboard.down('Shift');
    await bench.page.mouse.click(at.x, at.y);
    await bench.page.keyboard.up('Shift');
    await bench.settled();
    expect(await bench.selection()).toHaveLength(2);
    await inspector().getByText('2 objects selected').waitFor();
    // The context menu of the box as well as the key.
    await bench.page.mouse.click(at.x, at.y, { button: 'right' });
    await bench.page.getByRole('menuitem', { name: 'Delete' }).click();
    await dialog().waitFor();
    expect(await dialog().innerText()).toContain('Delete “Battery (3-pin)”?');
    await bench.press('Escape');
    await bench.box('EL-016').focus();
    await bench.press('Backspace');
    await dialog().waitFor();
    expect(await dialog().innerText()).toContain('Delete “Battery (3-pin)”?');
    await bench.press('Escape');
    // The inspector says two, and means two.
    await inspector().locator('.insp-actions').getByRole('button', { name: 'Delete' }).click();
    await dialog().waitFor();
    expect(await dialog().innerText()).toContain('Delete 2 objects?');
    await bench.press('Escape');
  });
});

describe('"Link to" for a box outside of what can be seen', () => {
  beforeAll(() => open());
  afterAll(close);
  const inside = async (surface: Locator) => {
    const { x, y, width, height } = await bench.rect(surface);
    const size = await bench.page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    expect([x >= 0, y >= 0, x + width <= size.w, y + height <= size.h]).toEqual([
      ...[true, true, true, true],
    ]);
  };
  const isInSight = async (key: string) => {
    const [area, box] = [await bench.rect(bench.canvas), await bench.rect(bench.box(key))];
    return (
      box.x >= area.x &&
      box.y >= area.y &&
      box.x + box.width <= area.x + area.width &&
      box.y + box.height <= area.y + area.height
    );
  };

  it.each([
    ['far to the left and above', -3000, -2000],
    ['far to the right and below', 3000, 2000],
  ] as const)('opens at the box, which comes into sight: %s', async (_, right, down) => {
    const { mouse } = bench.page;
    await bench.box('EL-016').focus();
    await bench.press('Escape');
    await bench.box('EL-016').focus();
    await bench.press('Space');
    const area = await bench.rect(bench.canvas);
    // The wheel moves the canvas against its own direction.
    await mouse.move(area.x + 8, area.y + 8);
    await mouse.wheel(-right, -down);
    await bench.settled();
    expect(await isInSight('EL-016')).toBe(false);

    await bench.press('Meta+l');
    const menu = bench.page.getByRole('menu');
    await menu.waitFor();
    await inside(menu);
    expect(await isInSight('EL-016')).toBe(true);
    // Below the box, as always.
    const [at, there] = [await bench.rect(menu), await bench.rect(bench.box('EL-016'))];
    expect(Math.abs(at.x - there.x)).toBeLessThan(8);
    expect(Math.abs(at.y - there.y - there.height)).toBeLessThan(8);
    if (down === 2000) await bench.showcase.picture('graph-link-to-outside');
    await bench.page.getByRole('menuitem', { name: 'Depends on' }).click();
    const picker = bench.page.locator('.picker');
    await picker.waitFor();
    await inside(picker);
    await bench.press('Escape');
  });

  it('opens at the edge for a box that stands out over it, and nothing moves', async () => {
    const { mouse } = bench.page;
    await bench.press('Shift+1');
    const [area, start] = [await bench.rect(bench.canvas), await bench.rect(bench.box('EL-016'))];
    await mouse.move(area.x + 8, area.y + 8);
    // The library moves the canvas by half of what the wheel says.
    await mouse.wheel(
      2 * (start.x + start.width / 2 - area.x),
      2 * (start.y + start.height / 2 - area.y - area.height),
    );
    await bench.settled();
    const before = await bench.rect(bench.box('EL-016'));
    expect(before.x).toBeLessThan(area.x);
    expect(before.y + before.height).toBeGreaterThan(area.y + area.height);
    await bench.box('EL-016').focus();
    await bench.press('Meta+l');
    const menu = bench.page.getByRole('menu');
    await menu.waitFor();
    await inside(menu);
    expect((await bench.rect(menu)).x).toBeGreaterThanOrEqual(area.x);
    expect(await bench.rect(bench.box('EL-016'))).toEqual(before);
    await bench.press('Escape');
  });

  it('opens at once where the box can be seen, and nothing moves', async () => {
    await bench.press('Shift+1');
    await bench.box('EL-016').focus();
    const before = await bench.rect(bench.box('EL-016'));
    await bench.press('Meta+l');
    await bench.page.getByRole('menu').waitFor();
    expect(await bench.rect(bench.box('EL-016'))).toEqual(before);
    await bench.press('Escape');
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

describe('an arrangement that is not kept yet', () => {
  beforeAll(() => open());
  afterAll(close);

  it('can be kept although some of it was deleted or put elsewhere in the meantime', async () => {
    await bench.page.getByRole('button', { name: 'Arrange', exact: true }).click();
    const band = bench.page.locator('.banner', { hasText: 'not saved yet' });
    await band.waitFor();
    await bench.settled();
    // From the menu, another view or another program.
    await bench.execute('element.delete', {
      id: await bench.idOf('EL-016'),
      children: 'delete',
    });
    await bench.execute('element.move', {
      id: await bench.idOf('EL-017'),
      parent: await bench.idOf('EL-013'),
    });
    await bench.settled();
    await bench.isOneStep('Arrange graph', () =>
      band.getByRole('button', { name: 'Keep arrangement' }).click(),
    );
    expect(await band.count()).toBe(0);
    // Its place counted from the box where it was. In the new one it gets a free one.
    expect(await bench.parentOf('EL-017')).toBe('EL-013');
    expect(await bench.placeOf('EL-017')).toBeUndefined();
    expect(await bench.placeOf('EL-007')).toBeDefined();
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
