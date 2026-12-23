// The context menu of an object in the real graph, tables and tree: the same
// entries everywhere, with the right button and with the keys (AP11: point 3,
// S4, S5). Its pattern is docs/design/muster/06-meldungen.html#befehlspalette.

import type { App } from '@platform/ui';
import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterEach, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase, type ShowcaseOptions } from './showcase/open-showcase.ts';

let bench: GraphBench;
type InPage = typeof globalThis & { readonly app: App };

const open = async (options: ShowcaseOptions = {}) => {
  bench = new GraphBench(
    await openShowcase({
      projects: [sampleWithView(likeThePattern, { layers: ['functions', 'requirements'] })],
      size: { width: 1640, height: 1040 },
      ...options,
    }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
};
afterEach(async () => {
  const { complaints } = bench.showcase;
  await bench.showcase.close();
  expect(complaints).toEqual([]);
});

const page = () => bench.page;
const menu = () => page().getByRole('menu');
const go = async (view: string) => {
  const area = { Requirements: 'Engineering', Notes: 'History' }[view];
  const entry = (name: string) =>
    page().getByRole('navigation').getByRole('button', { name, exact: true });
  if (!area && (await entry(view).count()) === 0) await entry('System').click();
  await entry(area ?? view).click();
  await bench.settled();
};
const row = (text: string) => page().locator('[data-row]').filter({ hasText: text }).first();

/** An entry as "Copy key" or "(Copy key)" if it is off; "-" is a line. */
const entries = async () => {
  await menu().waitFor();
  return menu()
    .locator(':scope > *')
    .evaluateAll((all) =>
      all.map((one) => {
        if (one.getAttribute('role') === 'separator') return '-';
        const text = one.querySelector('.menu__text')?.textContent ?? '';
        return one.hasAttribute('data-disabled') ? `(${text})` : text;
      }),
    );
};
/** What every view has. "Delete" is always the last one, after a line (8.10). */
const ofTheObject = async () => {
  const all = await entries();
  return [...all.slice(0, 6), ...all.slice(-2)];
};
/** What a view adds, between "Copy key" and "Delete". */
const ofTheView = async () => (await entries()).slice(6, -2);
const close = async () => {
  await page().keyboard.press('Escape');
  await menu().waitFor({ state: 'detached' });
  await bench.settled();
};
const pick = async (name: string) => {
  await menu().getByRole('menuitem', { name }).click();
  await menu().waitFor({ state: 'detached' });
  await bench.settled();
};
const rightClick = async (place: Locator) => {
  const { x, y } = await bench.free(place);
  await page().mouse.click(x, y, { button: 'right' });
};
const zoneOfFocus = () =>
  page().evaluate(() => document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'));
const activeTab = () => page().getByRole('tab', { selected: true }).innerText();

describe('has the same entries everywhere', () => {
  it.each([
    ['element', 'EL-005', ['Elements', 'Structure']],
    ['function', 'FN-005', ['Functions']],
    ['interface', 'IF-009', ['Interfaces']],
    ['requirement', 'REQ-002', ['Requirements']],
  ] as const)('for a %s', async (_type, key, views) => {
    await open();
    await rightClick(bench.box(key));
    const inGraph = await ofTheObject();
    expect(inGraph.map((entry) => entry.replaceAll(/[()]/g, ''))).toEqual([
      'Open',
      'Link to',
      'Show in graph',
      '-',
      'Rename',
      'Copy key',
      '-',
      'Delete',
    ]);
    expect(await bench.selection()).toEqual([await bench.idOf(key)]);
    // What only the graph can do stands before "Delete".
    expect((await ofTheView()).map((entry) => entry.replaceAll(/[()]/g, ''))).toEqual([
      '-',
      'Collapse',
      'Expand',
    ]);
    await close();
    for (const view of views) {
      await go(view);
      await rightClick(row(key));
      expect(await ofTheObject()).toEqual(inGraph);
      expect(await bench.selection()).toEqual([await bench.idOf(key)]);
      await close();
    }
  });

  it('for a note, which has no key and no place in the graph', async () => {
    await open();
    await go('Notes');
    await rightClick(row('FreeCAD'));
    expect(await entries()).toEqual([
      'Open',
      'Link to',
      '(Show in graph)',
      '-',
      'Rename',
      '(Copy key)',
      '-',
      'Delete',
    ]);
  });

  it('for several objects, but only what is possible with all of them', async () => {
    await open();
    await bench.select('EL-005', 'EL-006');
    await rightClick(bench.box('EL-006'));
    const inGraph = await ofTheObject();
    expect(inGraph).toEqual([
      'Open',
      'Link to',
      'Show in graph',
      '-',
      '(Rename)',
      '(Copy key)',
      '-',
      'Delete',
    ]);
    await close();
    for (const view of ['Elements', 'Structure']) {
      await go(view);
      await rightClick(row('EL-006'));
      expect(await ofTheObject()).toEqual(inGraph);
      expect(await bench.selection()).toHaveLength(2);
      await close();
    }
  });
});

describe('opens at the object', () => {
  it('with Shift+F10 and the key for menus, in the graph, a table and the tree', async () => {
    await open();
    const isMac = process.platform === 'darwin';
    // A Mac has no key for menus.
    const keys = isMac ? ['Shift+F10'] : ['Shift+F10', 'ContextMenu'];
    for (const key of keys) {
      await go('System graph');
      await bench.box('EL-005').focus();
      await page().keyboard.press(key);
      expect((await ofTheObject())[0]).toBe('Open');
      expect(await bench.selection()).toEqual([await bench.idOf('EL-005')]);
      await close();
      for (const view of ['Elements', 'Structure']) {
        await go(view);
        await row('EL-006').click();
        await page().keyboard.press('ArrowDown');
        const target = page().locator('[role="row"][aria-selected="true"], .tree__row--selected');
        const [id] = await bench.selection();
        await page().keyboard.press(key);
        expect((await ofTheObject())[0]).toBe('Open');
        expect(await bench.selection()).toEqual([id]);
        // Right below the row, not at the edge of the table.
        const [from, to] = [await bench.rect(target), await bench.rect(menu())];
        expect(Math.abs(to.y - (from.y + from.height))).toBeLessThan(tokens['space.4']);
        await close();
        // The focus is where it was, so the next key goes there.
        expect(await zoneOfFocus()).toBe('workspace');
      }
    }
  });

  it('and not where there is none', async () => {
    await open();
    await bench.select('EL-005');
    const { x, y } = await bench.rect(bench.canvas);
    await page().mouse.click(x + 20, y + 20, { button: 'right' });
    await bench.settled();
    expect(await menu().count()).toBe(0);
    expect(await bench.selection()).toHaveLength(1);
    await go('Elements');
    for (const place of [
      page().getByRole('columnheader', { name: 'Title' }),
      page().locator('[data-row="new"]'),
      page().locator('.view-bar').first(),
    ]) {
      await place.click({ button: 'right' });
      await bench.settled();
      expect(await menu().count()).toBe(0);
    }
  });
});

describe('does the same everywhere', () => {
  it('"Open" shows the object in the inspector and stays in the view', async () => {
    await open();
    for (const [view, place] of [
      ['System graph', () => bench.box('FN-005')],
      ['Elements', () => row('EL-005')],
      ['Structure', () => row('EL-006')],
    ] as const) {
      await go(view);
      await rightClick(place());
      await pick('Open');
      expect(await zoneOfFocus()).toBe('inspector');
      expect(await activeTab()).toBe(view);
    }
  });

  it('"Rename" makes the title a field in its place', async () => {
    await open();
    for (const [view, place, name] of [
      ['System graph', () => bench.box('EL-005'), 'Charger one'],
      ['Elements', () => row('EL-005'), 'Charger two'],
      ['Structure', () => row('EL-005'), 'Charger three'],
    ] as const) {
      await go(view);
      await bench.isOneStep('Rename element', async () => {
        await rightClick(place());
        await pick('Rename');
        const field = page().locator('[data-zone="workspace"] input:focus');
        await field.waitFor();
        await field.fill(name);
        await page().keyboard.press('Enter');
      });
    }
  });

  it('"Link to" asks for the relation and then for the object', async () => {
    await open();
    for (const [view, place, isClosed] of [
      ['System graph', () => bench.box('EL-005'), false],
      ['Elements', () => row('EL-006'), false],
      // It hangs on the inspector, which opens for it.
      ['Structure', () => row('EL-007'), true],
    ] as const) {
      await go(view);
      if (isClosed) await bench.press('Meta+Shift+b');
      await bench.isOneStep('Create link', async () => {
        await rightClick(place());
        await menu().getByRole('menuitem', { name: 'Link to' }).click();
        await menu().getByRole('menuitem', { name: 'Depends on' }).click();
        const picker = page().locator('.picker');
        await picker.getByRole('combobox').fill('EL-016');
        await page().keyboard.press('Enter');
        await picker.waitFor({ state: 'detached' });
      });
    }
  });

  it('"Link to" links several at once, from the graph as from a table', async () => {
    await open();
    for (const [view, place, target] of [
      ['System graph', () => bench.box('EL-006'), 'EL-016'],
      ['Elements', () => row('EL-006'), 'EL-017'],
    ] as const) {
      await go(view);
      await bench.select('EL-005', 'EL-006');
      const links = () =>
        page().evaluate(
          () =>
            (globalThis as InPage).app.store.getState().session?.store.getState().graph.links()
              .length ?? 0,
        );
      const before = await links();
      await rightClick(place());
      await menu().getByRole('menuitem', { name: 'Link to' }).click();
      await menu().getByRole('menuitem', { name: 'Depends on' }).click();
      const picker = page().locator('.picker');
      await picker.getByRole('combobox').fill(target);
      await page().keyboard.press('Enter');
      await poll(links).toBe(before + 2);
    }
  });

  it('"Show in graph" and "Delete" work from a table', async () => {
    await open();
    await go('Requirements');
    await rightClick(row('REQ-002'));
    await pick('Show in graph');
    expect(await activeTab()).toBe('System graph');
    expect(await bench.selection()).toEqual([await bench.idOf('REQ-002')]);
    await go('Notes');
    await rightClick(row('FreeCAD'));
    await pick('Delete');
    await page()
      .locator('.toast', { hasText: 'Deleted “Case.FCStd needs FreeCAD 0.21”.' })
      .waitFor();
  });

  it('"Collapse" stands there in the graph and folds a subsystem', async () => {
    await open();
    await rightClick(bench.box('EL-013').locator('.g-sub__head'));
    // The actions of the graph follow the selection with the next drawing.
    await poll(ofTheView).toEqual(['-', 'Collapse', '(Expand)']);
    await bench.isOneStep('Collapse subsystem', () => pick('Collapse'));
  });

  it('"Derive requirement" stands there in the table of the requirements', async () => {
    await open();
    await go('Requirements');
    await rightClick(row('REQ-002'));
    expect(await ofTheView()).toEqual(['-', 'Derive requirement']);
    await bench.isOneStep('Derive requirement', async () => {
      await pick('Derive requirement');
      // The title is a field at once, and what stands in it is marked.
      const field = page().locator('[data-row] input:focus');
      await field.waitFor();
      expect(await field.inputValue()).toBe('New requirement');
      expect(
        await field.evaluate((input: HTMLInputElement) => [
          input.selectionStart,
          input.selectionEnd,
        ]),
      ).toEqual([0, 'New requirement'.length]);
      expect(await bench.selection()).toEqual([await bench.idOf('REQ-012')]);
      await page().keyboard.press('Escape');
    });
    await rightClick(row('REQ-012'));
    await pick('Derive requirement');
    await page().locator('[data-row] input:focus').waitFor();
    await page().keyboard.type('Lasts for a day');
    await page().keyboard.press('Enter');
    await row('Lasts for a day').waitFor();
    await close().catch(() => undefined);
    await bench.select('REQ-001', 'REQ-002');
    await rightClick(row('REQ-002'));
    expect(await entries()).not.toContain('Derive requirement');
  });
});

describe('at a reference to an object', () => {
  it('in the inspector it is about that object, and the focus stays in there', async () => {
    await open();
    await bench.select('EL-005');
    const inspector = page().getByRole('complementary', { name: 'Inspector' });
    const reference = inspector.locator('.objref--link').filter({ hasText: 'EL-002' }).first();
    await reference.click({ button: 'right' });
    expect(await entries()).toEqual([
      'Open',
      'Link to',
      'Show in graph',
      '-',
      'Rename',
      'Copy key',
      '-',
      'Delete',
    ]);
    expect(await bench.selection()).toEqual([await bench.idOf('EL-002')]);
    await close();
    expect(await zoneOfFocus()).toBe('inspector');
    // With the keys as well.
    await bench.select('EL-005');
    await reference.focus();
    await page().keyboard.press('Shift+F10');
    expect((await entries())[0]).toBe('Open');
    expect(await bench.selection()).toEqual([await bench.idOf('EL-002')]);
    await close();
    expect(await zoneOfFocus()).toBe('inspector');
    // Next to a reference, there is none.
    await inspector.locator('.insp-head__heading').click({ button: 'right' });
    await bench.settled();
    expect(await menu().count()).toBe(0);
  });

  it('at a note in the inspector it is about the note', async () => {
    await open();
    await bench.execute('note.create', {
      text: 'Ask for a sample',
      about: [await bench.idOf('EL-005')],
    });
    await bench.select('EL-005');
    const inspector = page().getByRole('complementary', { name: 'Inspector' });
    await inspector.locator('.note-row').first().click({ button: 'right' });
    expect(await entries()).toContain('(Copy key)');
    await pick('Open');
    expect(await activeTab()).toBe('Notes');
    expect(await zoneOfFocus()).toBe('inspector');
  });

  it('in the review it is about the object of the finding', async () => {
    await open();
    await bench.execute('element.create', { title: 'Loose' });
    await bench.press('Meta+j');
    const finding = page().locator('.finding').first();
    await finding.click({ button: 'right' });
    const all = await entries();
    expect(all.slice(0, 2)).toEqual(['Open', 'Link to']);
    expect(all).toHaveLength(8);
    expect(await bench.selection()).toEqual([await bench.idOf('EL-023')]);
    await pick('Open');
    expect(await zoneOfFocus()).toBe('inspector');
  });
});

it('looks like the pattern, in a table and in the graph, light and dark', async () => {
  await open({ size: { width: 1440, height: 900 } });
  const both = async (name: string) => {
    await page().mouse.move(0, 0);
    await bench.settled();
    await bench.showcase.picture(name);
    await bench.showcase.setTheme('dark');
    await bench.showcase.picture(`${name}-dark`);
    await bench.showcase.setTheme('light');
  };
  await rightClick(bench.box('EL-006'));
  await menu().waitFor();
  await both('context-menu-graph');
  const { width } = await bench.rect(menu());
  expect(width).toBeGreaterThanOrEqual(tokens['size.menu.min-width']);
  expect(width).toBeLessThanOrEqual(tokens['size.menu.max-width']);
  const { height } = await bench.rect(menu().getByRole('menuitem', { name: 'Open' }));
  expect(height).toBe(tokens['size.row.md']);
  expect(await menu().getByRole('menuitem').first().innerText()).toMatch(/^Open\s*↵$/);
  await close();
  await go('Requirements');
  await rightClick(row('REQ-002'));
  // In a table, Enter edits the cell.
  expect((await menu().getByRole('menuitem').first().innerText()).trim()).toBe('Open');
  await both('context-menu-table');
});
