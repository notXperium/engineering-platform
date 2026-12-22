// The table "Kürzel der Stufe v0.1a" of docs/design.md, section 14.4, row by row
// (AP11, S10). The rows are read from the document: a new one without a test, or
// a test without a row, fails. Every key is pressed in the real window with the
// keys of a Mac, and where Windows has other ones, once more with those. How a
// feature behaves in its details is tested where it was built.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { App } from '@platform/ui';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;
let system: 'mac' | 'windows';
type InPage = typeof globalThis & { readonly app: App };

const page = () => bench.page;
/** "Mod" is Command on a Mac and Ctrl elsewhere. */
const press = (keys: string) =>
  bench.press(keys.replace('Mod', system === 'mac' ? 'Meta' : 'Control'));
const go = async (id: string) => {
  await page().evaluate(async (view) => {
    (globalThis as InPage).app.openPage(view);
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
  }, id);
  await page().locator(`[data-page="${id}"]`).waitFor();
};
const elements = () => go('architecture.elements');
const structure = () => go('architecture.structure');
const graph = () => go('architecture.graph');
const activeTab = () => page().getByRole('tab', { selected: true }).innerText();
const zoneOfFocus = () =>
  page().evaluate(() => document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'));
const row = (text: string) => page().locator('[data-row]').filter({ hasText: text }).first();
const marked = () => page().locator('[role="option"][aria-selected="true"]').innerText();
const keysOf = async (): Promise<readonly unknown[]> => {
  const ids = await bench.selection();
  return page().evaluate((all) => {
    const state = (globalThis as InPage).app.store.getState().session?.store.getState();
    return all.map((id) => state?.graph.object(id)?.['key']);
  }, ids);
};
const zoom = async () =>
  Number(/(\d+) %/.exec(await page().locator('.g-header').innerText())?.[1] ?? Number.NaN);
const frame = () =>
  page().evaluate(() => {
    const state = (globalThis as InPage).app.store.getState().session?.frame.getState();
    return {
      navigation: state?.navigation,
      inspector: state?.inspector,
      review: state?.review,
      tabs: state?.tabs.length,
    };
  });
/** The cell or the row that the keys of a table are at. */
const active = () =>
  page().evaluate(() => {
    const id = document.activeElement?.getAttribute('aria-activedescendant');
    const cell = id ? document.getElementById(id) : null;
    const line = cell?.closest<HTMLElement>('[data-row]');
    return {
      field: cell?.closest<HTMLElement>('[data-field]')?.dataset['field'],
      row: line?.innerText.split('\n')[0]?.trim(),
      place: Number(line?.getAttribute('aria-rowindex')),
    };
  });
const inField = () => page().evaluate(() => document.activeElement?.tagName === 'INPUT');
const rename = async (title: string) => {
  await page().keyboard.type(title);
  await press('Enter');
};
const titleOf = (key: string) =>
  page().evaluate((name) => {
    const state = (globalThis as InPage).app.store.getState().session?.store.getState();
    return state?.graph.objectsWithKey(name)[0]?.['title'];
  }, key);
const box = async (key: string) => {
  await bench.box(key).focus();
  await bench.settled();
};
const inCell = async (key: string, field: string) => {
  await elements();
  await row(key).locator(`[data-field="${field}"]`).click();
};
const viewport = () =>
  page().evaluate(
    () => document.querySelector<HTMLElement>('.react-flow__viewport')?.style.transform,
  );

/** Built and tested elsewhere, because its place is not in this window yet. */
const elsewhere = (where: string) => ({ where });

const rows: Readonly<Record<string, (() => Promise<void>) | { readonly where: string }>> = {
  'Suche und Befehle öffnen': async () => {
    await press('Mod+k');
    const palette = page().getByRole('dialog', { name: 'Search or run a command' });
    expect(await palette.count()).toBe(1);
    await press('Mod+k');
    expect(await palette.count()).toBe(0);
  },
  Rückgängig: async () => {
    await bench.execute('object.update', {
      id: await bench.idOf('EL-008'),
      patch: { title: 'Amp' },
    });
    await press('Mod+z');
    expect(await titleOf('EL-008')).toBe('Headphone amplifier');
  },
  Wiederholen: async () => {
    const id = await bench.idOf('EL-008');
    for (const keys of system === 'mac' ? ['Mod+Shift+z'] : ['Mod+y', 'Mod+Shift+z']) {
      await bench.execute('object.update', { id, patch: { title: 'Amp' } });
      await press('Mod+z');
      expect(await titleOf('EL-008')).toBe('Headphone amplifier');
      await press(keys);
      expect(await titleOf('EL-008')).toBe('Amp');
      await press('Mod+z');
    }
  },
  'Neues Element (Schnell-Anlegen)': async () => {
    const make = async (title: string) => {
      await press('Mod+n');
      expect(await inField()).toBe(true);
      await rename(title);
      await press('Escape');
    };
    const keyOf = (title: string) =>
      page().evaluate((name) => {
        const state = (globalThis as InPage).app.store.getState().session?.store.getState();
        const found = state?.graph.objects('element').find((one) => one['title'] === name);
        return typeof found?.['key'] === 'string' ? found['key'] : 'none';
      }, title);
    await bench.select('EL-013');
    await box('EL-013');
    await make('In the box');
    expect(await bench.parentOf(await keyOf('In the box'))).toBe('EL-013');
    await elements();
    await make('In the table');
    expect(await keyOf('In the table')).toMatch(/^EL-/);
    expect(await bench.parentOf(await keyOf('In the table'))).toBeUndefined();
    // From a view that shows no elements.
    await go('kernel.notes');
    await make('From the notes');
    expect(await activeTab()).toBe('Elements');
    expect(await keyOf('From the notes')).toMatch(/^EL-/);
    expect(await bench.parentOf(await keyOf('From the notes'))).toBeUndefined();
  },
  'Bereich an Stelle 1 bis 9 der Navigation (v0.1a: Projects, System, Engineering, History)':
    async () => {
      for (const [digit, tab] of [
        ['1', 'Projects'],
        ['3', 'Requirements'],
        ['4', 'Notes'],
        ['2', 'System graph'],
      ] as const) {
        await press(`Mod+Digit${digit}`);
        expect(await activeTab()).toBe(tab);
      }
    },
  'Navigation ein und aus': async () => {
    const before = (await frame()).navigation;
    await press('Mod+b');
    expect((await frame()).navigation).toBe(!before);
    await press('Mod+b');
    expect((await frame()).navigation).toBe(before);
  },
  'Rechte Leiste ein und aus': async () => {
    const before = (await frame()).inspector;
    await press('Mod+Shift+b');
    expect((await frame()).inspector).toBe(!before);
    await press('Mod+Shift+b');
    expect((await frame()).inspector).toBe(before);
  },
  'Prüfleiste auf und zu': async () => {
    const before = (await frame()).review;
    await press('Mod+j');
    expect((await frame()).review).toBe(!before);
    await press('Mod+j');
    expect((await frame()).review).toBe(before);
  },
  'Nächste, vorige Zone': async () => {
    await box('EL-005');
    await press('F6');
    expect(await zoneOfFocus()).toBe('inspector');
    await press('Shift+F6');
    expect(await zoneOfFocus()).toBe('workspace');
  },
  'Nächster, voriger Reiter': async () => {
    await elements();
    const first = await activeTab();
    await press('Control+Tab');
    expect(await activeTab()).not.toBe(first);
    await press('Control+Shift+Tab');
    expect(await activeTab()).toBe(first);
  },
  'Reiter schließen': async () => {
    await go('architecture.interfaces');
    const { tabs = 0 } = await frame();
    await press('Mod+w');
    expect((await frame()).tabs).toBe(tabs - 1);
    expect(await activeTab()).not.toBe('Interfaces');
  },
  Einstellungen: async () => {
    await press('Mod+Comma');
    expect(await activeTab()).toBe('Settings');
  },
  'Projekt wechseln (öffnet „Projects“)': async () => {
    await press('Mod+o');
    expect(await activeTab()).toBe('Projects');
    // There, Enter opens the project that has the focus.
    await page().getByRole('grid').locator('[data-row]').first().click();
    await press('Enter');
    expect(await page().getByRole('banner').innerText()).toContain('Tangara');
  },
  'Öffnen (im Inspector zeigen)': async () => {
    await box('EL-005');
    await press('Enter');
    expect(await zoneOfFocus()).toBe('inspector');
    expect(await keysOf()).toEqual(['EL-005']);
    await structure();
    await row('EL-006').click();
    await press('Enter');
    expect(await zoneOfFocus()).toBe('inspector');
    expect(await keysOf()).toEqual(['EL-006']);
    await press('Mod+k');
    await page().keyboard.type('EL-007');
    await expect.poll(marked).toContain('EL-007');
    await press('Enter');
    expect(await zoneOfFocus()).toBe('inspector');
    expect(await keysOf()).toEqual(['EL-007']);
    // In a cell of a table, Enter edits.
    await inCell('EL-008', 'title');
    await press('Enter');
    expect(await inField()).toBe(true);
    await press('Escape');
  },
  Umbenennen: async () => {
    for (const [view, start, title] of [
      [graph, () => box('EL-009'), 'Jack one'],
      [structure, () => row('EL-009').click(), 'Jack two'],
      [elements, () => inCell('EL-009', 'title'), 'Jack three'],
    ] as const) {
      await view();
      await start();
      await press('F2');
      expect(await inField()).toBe(true);
      await page().keyboard.press(process.platform === 'darwin' ? 'Meta+a' : 'Control+a');
      await rename(title);
      expect(await titleOf('EL-009')).toBe(title);
    }
  },
  Löschen: async () => {
    for (const keys of system === 'mac' ? ['Backspace', 'Delete'] : ['Delete']) {
      await go('requirements.table');
      await row('REQ-011').click();
      await press(keys);
      if ((await page().getByRole('dialog').count()) > 0) await press('Mod+Enter');
      await expect.poll(() => titleOf('REQ-011')).toBeUndefined();
      await press('Mod+z');
      await expect.poll(() => titleOf('REQ-011')).toBeDefined();
    }
  },
  Verknüpfen: async () => {
    await bench.select('EL-005');
    await box('EL-005');
    await press('Mod+l');
    const menu = page().getByRole('menu');
    expect(await menu.getByRole('menuitem').count()).toBeGreaterThan(1);
    await menu.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    await page().getByRole('option').first().waitFor();
    await press('Escape');
  },
  'Im Graph zeigen': async () => {
    await elements();
    await row('EL-010').click();
    await press('Mod+g');
    expect(await activeTab()).toBe('System graph');
    expect(await keysOf()).toEqual(['EL-010']);
    await press('Mod+k');
    await page().keyboard.type('EL-011');
    await expect.poll(marked).toContain('EL-011');
    await press('Mod+Enter');
    await expect.poll(keysOf).toEqual(['EL-011']);
  },
  Kontextmenü: async () => {
    // A Mac has no key for menus.
    const keys = process.platform === 'darwin' ? ['Shift+F10'] : ['Shift+F10', 'ContextMenu'];
    for (const key of keys) {
      await box('EL-005');
      await press(key);
      expect(await page().getByRole('menuitem', { name: 'Copy key' }).count()).toBe(1);
      await press('Escape');
    }
  },
  'Alles auswählen': async () => {
    await box('EL-005');
    await press('Mod+a');
    expect((await bench.selection()).length).toBeGreaterThan(15);
    for (const view of [elements, structure]) {
      await view();
      await row('EL-005').click();
      expect(await bench.selection()).toHaveLength(1);
      await press('Mod+a');
      expect((await bench.selection()).length).toBeGreaterThan(15);
    }
  },
  'In der Ansicht suchen („Find in view“)': async () => {
    await box('EL-005');
    await press('Mod+f');
    expect(await inField()).toBe(true);
    await page().keyboard.type('battery');
    await bench.settled();
    const place = () => page().locator('.g-header').innerText();
    expect(await place()).toMatch(/1 of \d/);
    await press('Enter');
    expect(await place()).toMatch(/2 of \d/);
    await press('Shift+Enter');
    expect(await place()).toMatch(/1 of \d/);
    await press('Escape');
    await elements();
    await press('Mod+f');
    expect(await inField()).toBe(true);
    await press('Escape');
  },
  'Abbrechen, Schließen': async () => {
    await bench.select('EL-005');
    await box('EL-005');
    await press('Shift+F10');
    await press('Escape');
    expect(await page().getByRole('menu').count()).toBe(0);
    expect(await bench.selection()).toHaveLength(1);
    await press('Escape');
    expect(await bench.selection()).toHaveLength(0);
    await press('F6');
    expect(await zoneOfFocus()).toBe('inspector');
    await press('Escape');
    expect(await zoneOfFocus()).toBe('workspace');
  },

  'Vergrößern, Verkleinern': async () => {
    await box('EL-005');
    for (const [closer, farther] of [
      ['Mod+Equal', 'Mod+Minus'],
      ['Mod+NumpadAdd', 'Mod+NumpadSubtract'],
    ] as const) {
      const before = await zoom();
      await press(closer);
      const after = await zoom();
      expect(after).toBeGreaterThan(before);
      await press(farther);
      expect(await zoom()).toBeLessThan(after);
    }
  },
  'Zoom 100 %': async () => {
    await box('EL-005');
    await press('Mod+Equal');
    await press('Mod+Digit0');
    expect(await zoom()).toBe(100);
  },
  'Alles zeigen': async () => {
    await box('EL-005');
    await press('Mod+Equal');
    await press('Mod+Equal');
    const before = await zoom();
    await press('Shift+Digit1');
    expect(await zoom()).toBeLessThan(before);
  },
  'Auswahl zeigen': async () => {
    await bench.select('EL-005');
    await box('EL-005');
    await press('Shift+Digit1');
    const before = await viewport();
    await press('Shift+Digit2');
    expect(await viewport()).not.toBe(before);
  },
  'Automatisch anordnen': async () => {
    await box('EL-005');
    await press('Mod+Shift+l');
    const revert = page().getByRole('button', { name: 'Revert' });
    await revert.waitFor();
    await revert.click();
    await bench.settled();
  },
  'Subsystem aufklappen, zuklappen': async () => {
    await bench.select('EL-013');
    await box('EL-013');
    await press('Alt+ArrowLeft');
    expect(await bench.box('EL-014').count()).toBe(0);
    await press('Alt+ArrowRight');
    expect(await bench.box('EL-014').count()).toBe(1);
  },
  'Nächster, voriger Kasten': async () => {
    const focused = () =>
      page().evaluate(() => document.activeElement?.getAttribute('data-id') ?? undefined);
    await box('EL-005');
    const first = await focused();
    await press('Tab');
    expect(await focused()).not.toBe(first);
    await press('Shift+Tab');
    expect(await focused()).toBe(first);
    await press('Space');
    expect(await keysOf()).toEqual(['EL-005']);
    await press('Space');
    expect(await keysOf()).toEqual([]);
  },
  'Ausgewählte Kästen verschieben': async () => {
    await bench.select('EL-005');
    await box('EL-005');
    const left = async () => ((await bench.placeOf('EL-005')) as { readonly x: number }).x;
    const before = await left();
    await press('ArrowRight');
    const step = (await left()) - before;
    expect(step).toBeGreaterThan(0);
    await press('Shift+ArrowRight');
    expect(await left()).toBe(before + 5 * step);
    await press('Mod+z');
    await press('Mod+z');
  },
  'Ansicht verschieben': async () => {
    const { mouse, keyboard } = page();
    const { x, y } = await bench.rect(bench.canvas);
    const pull = async (button: 'left' | 'middle') => {
      await mouse.move(x + 30, y + 30);
      await mouse.down({ button });
      await mouse.move(x + 90, y + 70, { steps: 4 });
      await mouse.up({ button });
      await bench.settled();
    };
    const ways = [
      () => pull('middle'),
      async () => {
        await keyboard.down('Space');
        await pull('left');
        await keyboard.up('Space');
      },
      () => mouse.wheel(0, 40),
    ];
    await box('EL-005');
    for (const way of ways) {
      const before = await viewport();
      await way();
      await expect.poll(viewport).not.toBe(before);
    }
  },
  'Mehrere auswählen': async () => {
    await box('EL-005');
    await press('Shift+Digit1');
    const clickOn = async (key: string) => {
      const place = await bench.free(bench.box(key));
      await page().mouse.click(place.x, place.y);
    };
    await clickOn('EL-005');
    await page().keyboard.down('Shift');
    await clickOn('EL-006');
    await page().keyboard.up('Shift');
    await bench.settled();
    expect(await bench.selection()).toHaveLength(2);
    const { x, y, width, height } = await bench.rect(bench.canvas);
    await page().keyboard.down('Shift');
    await bench.pull({ x: x + 10, y: y + 10 }, { x: x + width - 10, y: y + height - 10 });
    await page().keyboard.up('Shift');
    expect((await bench.selection()).length).toBeGreaterThan(2);
  },

  'Zelle wechseln': async () => {
    await inCell('EL-005', 'title');
    const start = await active();
    await press('ArrowRight');
    expect((await active()).field).not.toBe('title');
    await press('ArrowLeft');
    await press('ArrowDown');
    expect((await active()).place).toBe(start.place + 1);
    await press('ArrowUp');
    expect(await active()).toEqual(start);
  },
  'Erste, letzte Zelle der Zeile': async () => {
    await inCell('EL-005', 'title');
    await press('End');
    expect((await active()).field).toBe('props.manufacturer');
    await press('Home');
    expect((await active()).field).toBe('key');
  },
  'Erste, letzte Zeile': async () => {
    await inCell('EL-005', 'title');
    await press(system === 'mac' ? 'Mod+ArrowDown' : 'Mod+End');
    const last = (await active()).place;
    await press(system === 'mac' ? 'Mod+ArrowUp' : 'Mod+Home');
    expect((await active()).row).toBe('EL-001');
    expect(last).toBeGreaterThan(20);
  },
  'Seite hoch, runter': async () => {
    await inCell('EL-001', 'title');
    const before = (await active()).place;
    await press('PageDown');
    const after = (await active()).place;
    expect(after).toBeGreaterThan(before + 1);
    await press('PageUp');
    expect((await active()).place).toBeLessThan(after);
  },
  'Auswahl erweitern': async () => {
    for (const view of [elements, structure]) {
      await view();
      await row('EL-005').click();
      await press('Shift+ArrowDown');
      expect(await bench.selection()).toHaveLength(2);
      await press('Shift+ArrowUp');
      expect(await bench.selection()).toHaveLength(1);
    }
  },
  'Zelle bearbeiten': async () => {
    for (const keys of ['Enter', 'F2', 'x']) {
      await inCell('EL-010', 'title');
      await press(keys);
      expect(await inField()).toBe(true);
      await press('Escape');
    }
    await row('EL-010').locator('[data-field="title"]').dblclick();
    await expect.poll(inField).toBe(true);
    await press('Escape');
  },
  'Eingabe übernehmen': async () => {
    await inCell('EL-010', 'title');
    const { place } = await active();
    for (const [keys, to] of [
      ['Enter', { place: place + 1, field: 'title' }],
      ['Tab', { place, field: 'props.label' }],
      ['Shift+Tab', { place, field: 'key' }],
    ] as const) {
      await inCell('EL-010', 'title');
      await press('F2');
      await page().keyboard.type('Slot');
      await press(keys);
      expect(await titleOf('EL-010')).toBe('Slot');
      expect(await active()).toMatchObject(to);
      await press('Mod+z');
    }
  },
  'Eingabe verwerfen': async () => {
    const before = await titleOf('EL-010');
    await inCell('EL-010', 'title');
    await press('x');
    await press('Escape');
    expect(await inField()).toBe(false);
    expect(await titleOf('EL-010')).toBe(before);
  },
  'Gruppe auf, zu': async () => {
    await go('requirements.table');
    await page().getByRole('button', { name: 'Group', exact: true }).click();
    await page().locator('[role^="menuitem"]').filter({ hasText: 'Status' }).first().click();
    await bench.settled();
    const count = () => page().locator('[data-row]').count();
    await row('REQ-004').click();
    await press('ArrowUp');
    const before = await count();
    await press('ArrowLeft');
    expect(await count()).toBeLessThan(before);
    await press('ArrowRight');
    expect(await count()).toBe(before);
  },

  'Zeile wechseln': async () => {
    await structure();
    await row('EL-005').click();
    await press('ArrowDown');
    const [next] = await keysOf();
    expect(next).not.toBe('EL-005');
    await press('ArrowUp');
    expect(await keysOf()).toEqual(['EL-005']);
  },
  'Aufklappen oder zum ersten Unterelement; zuklappen oder zum übergeordneten': async () => {
    await structure();
    await row('EL-013').click();
    await press('ArrowRight');
    expect(await keysOf()).toEqual(['EL-014']);
    await press('ArrowLeft');
    expect(await keysOf()).toEqual(['EL-013']);
    const count = () => page().locator('.tree [data-row]').count();
    const before = await count();
    await press('ArrowLeft');
    expect(await count()).toBeLessThan(before);
    await press('ArrowRight');
    expect(await count()).toBe(before);
  },

  'Feld wechseln': elsewhere('AP8'),
  'Wert bearbeiten': elsewhere('AP8'),
  Übernehmen: elsewhere('AP8'),
  Verwerfen: elsewhere('AP8'),

  'Bewegen, ausführen, schließen': async () => {
    await press('Mod+k');
    const first = await marked();
    await press('ArrowDown');
    expect(await marked()).not.toBe(first);
    await press('ArrowUp');
    expect(await marked()).toBe(first);
    await press('ArrowDown');
    await press('Enter');
    expect(await activeTab()).toBe('Structure');
    await press('Mod+k');
    await press('Escape');
    expect(await page().getByRole('dialog').count()).toBe(0);
    await row('EL-005').click();
    await press('Shift+F10');
    const inMenu = () => page().locator('[role="menuitem"][data-highlighted]').innerText();
    // Opened with the keys, the menu begins with its first entry.
    expect(await inMenu()).toContain('Open');
    await press('ArrowDown');
    expect(await inMenu()).not.toContain('Open');
    await press('ArrowUp');
    await press('Enter');
    expect(await zoneOfFocus()).toBe('inspector');
  },
  'Ausführende Schaltfläche des Dialogs': async () => {
    await bench.select('EL-002');
    await bench.run('object.delete');
    const dialog = page().getByRole('dialog');
    await dialog.waitFor();
    await press('Mod+Enter');
    await dialog.waitFor({ state: 'detached' });
    await expect.poll(() => titleOf('EL-002')).toBeUndefined();
    await press('Mod+z');
    await expect.poll(() => titleOf('EL-002')).toBe('Mainboard');
  },

  'Beenden; Fenster schließen; Vollbild': async () => {
    // Quitting and closing are up to the system: src/main/app-menu.test.ts.
    await bench.showcase.app.evaluate(({ BrowserWindow }) => {
      const [window] = BrowserWindow.getAllWindows();
      const asked: boolean[] = [];
      Object.assign(globalThis, { asked });
      if (window) window.setFullScreen = (isFull) => void asked.push(isFull);
    });
    await press(system === 'mac' ? 'Control+Meta+f' : 'F11');
    await expect
      .poll(() =>
        bench.showcase.app.evaluate(
          () => (globalThis as unknown as { readonly asked: readonly boolean[] }).asked,
        ),
      )
      .toEqual([true]);
  },
  'Menü öffnen': async () => {
    await press('F10');
    // On a Mac, the menu is in the menu bar of the system.
    expect(await page().getByRole('menu').count()).toBe(system === 'mac' ? 0 : 1);
    await press('Escape');
  },
};

/** The rows of the table, without the headings between them. */
const design = readFileSync(path.resolve(import.meta.dirname, '../../../docs/design.md'), 'utf8');
const table = /### 14\.4 [^\n]*\s+((?:\|[^\n]*\n)+)/.exec(design)?.[1] ?? '';
const lines = table
  .split('\n')
  .slice(2)
  .map((line) => line.split('|').map((cell) => cell.trim()))
  .map(([, name = '', mac = '', windows = '']) => ({ name, mac, windows }))
  .filter(({ name }) => name !== '' && !name.startsWith('**'));
const names = lines.map(({ name }) => name);

it('has a test for every row of the design, and none without a row', () => {
  expect(names.length).toBeGreaterThan(40);
  expect(Object.keys(rows).toSorted()).toEqual(names.toSorted());
});

const isTested = ({ name }: { readonly name: string }) => typeof rows[name] === 'function';
/** Enter, Shift+F10 or the arrows are the same everywhere; "⌘" and "Ctrl" are not. */
const isOther = ({ mac, windows }: (typeof lines)[number]) =>
  /⌘|–/.test(mac) || /Ctrl/.test(windows);

describe.each([
  ['mac', lines.filter(isTested)],
  ['windows', lines.filter(isTested).filter(isOther)],
] as const)('with the keys of %s', (which, pressed) => {
  beforeAll(async () => {
    system = which;
    bench = new GraphBench(
      await openShowcase({ projects: [sampleWithView(likeThePattern)], system: which }),
    );
    await bench.box('EL-001').waitFor();
    await bench.settled();
  });
  afterAll(async () => {
    const { complaints } = bench.showcase;
    await bench.showcase.close();
    expect(complaints).toEqual([]);
  });
  /** Every row begins in the graph, with nothing selected and nothing open. */
  beforeEach(async () => {
    await page().keyboard.press('Escape');
    await graph();
    await bench.selectIds();
  });

  it.each(pressed)('$name', async ({ name }) => {
    const test = rows[name];
    if (typeof test === 'function') await test();
  });
});
