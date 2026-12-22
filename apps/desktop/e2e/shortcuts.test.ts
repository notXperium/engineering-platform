// The table "Kürzel der Stufe v0.1a" of docs/design.md, section 14.4, row by row
// (AP11, S10). Rows and keys are read from the document: a new row without a test,
// a test without a row, or a key there that is not the one pressed here, fails. Every key is pressed in the real window with the
// keys of a Mac, and where Windows has other ones, once more with those. How a
// feature behaves in its details is tested where it was built.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { paletteTexts } from '@platform/texts';
import type { App } from '@platform/ui';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import {
  keyOf,
  missingFrom,
  pressedKey,
  readShortcutTable,
  type ShortcutRow,
} from './shortcut-table.ts';
import { openShowcase } from './showcase/open-showcase.ts';

let bench: GraphBench;
let system: 'mac' | 'windows';
type InPage = typeof globalThis & { readonly app: App };

const page = () => bench.page;
/** "Mod" is Command on a Mac and Ctrl elsewhere. */
/** Everything that was pressed and done since the row began, to compare it with the table. */
let did: string[] = [];
const keysHere = (keys: string) => {
  const here = keys.replace('Mod', system === 'mac' ? 'Meta' : 'Control');
  did.push(pressedKey(here));
  return here;
};
/** Types a text, and thereby begins to edit where that is possible. */
const write = async (text: string) => {
  did.push('type');
  await page().keyboard.type(text);
};
const hold = async (key: 'Shift' | 'Space', during: () => Promise<void>) => {
  await page().keyboard.down(key);
  await during();
  await page().keyboard.up(key);
};
/** Waits until the window has drawn what follows; the tests then wait for what they expect. */
const press = async (keys: string) => {
  await page().keyboard.press(keysHere(keys));
  await page().evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
    await Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => null)));
    await frame();
  });
};
/** For keys after which the canvas of the graph glides. */
const glide = (keys: string) => bench.press(keysHere(keys));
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
/** The row of a field in the inspector. */
const valueOf = (label: string) =>
  page()
    .getByRole('complementary', { name: 'Inspector' })
    .locator('.prop')
    .filter({ has: page().locator('.prop__label', { hasText: new RegExp(`^${label}$`) }) })
    .locator('.prop__value');
const inInspector = async (label: string) => {
  await bench.select('EL-005');
  await valueOf(label).focus();
};
const viewport = () =>
  page().evaluate(
    () => document.querySelector<HTMLElement>('.react-flow__viewport')?.style.transform,
  );

const rows: Readonly<Record<string, () => Promise<void>>> = {
  'Suche und Befehle öffnen': async () => {
    await press('Mod+k');
    const palette = page().getByRole('dialog', { name: 'Search or run a command' });
    await expect.poll(() => palette.count()).toBe(1);
    await press('Mod+k');
    await expect.poll(() => palette.count()).toBe(0);
  },
  Rückgängig: async () => {
    await bench.execute('object.update', {
      id: await bench.idOf('EL-008'),
      patch: { title: 'Amp' },
    });
    await press('Mod+z');
    await expect.poll(async () => titleOf('EL-008')).toBe('Headphone amplifier');
  },
  Wiederholen: async () => {
    const id = await bench.idOf('EL-008');
    for (const keys of system === 'mac' ? ['Mod+Shift+z'] : ['Mod+y', 'Mod+Shift+z']) {
      await bench.execute('object.update', { id, patch: { title: 'Amp' } });
      await press('Mod+z');
      await expect.poll(async () => titleOf('EL-008')).toBe('Headphone amplifier');
      await press(keys);
      await expect.poll(async () => titleOf('EL-008')).toBe('Amp');
      await press('Mod+z');
    }
  },
  'Neues Element (Schnell-Anlegen)': async () => {
    const make = async (title: string) => {
      await press('Mod+n');
      await expect.poll(inField).toBe(true);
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
    await expect.poll(async () => bench.parentOf(await keyOf('In the box'))).toBe('EL-013');
    await elements();
    await make('In the table');
    await expect.poll(async () => keyOf('In the table')).toMatch(/^EL-/);
    await expect.poll(async () => bench.parentOf(await keyOf('In the table'))).toBeUndefined();
    // From a view that shows no elements.
    await go('kernel.notes');
    await make('From the notes');
    await expect.poll(activeTab).toBe('Elements');
    await expect.poll(async () => keyOf('From the notes')).toMatch(/^EL-/);
    await expect.poll(async () => bench.parentOf(await keyOf('From the notes'))).toBeUndefined();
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
        await expect.poll(activeTab).toBe(tab);
      }
    },
  'Navigation ein und aus': async () => {
    const before = (await frame()).navigation;
    await press('Mod+b');
    await expect.poll(async () => (await frame()).navigation).toBe(!before);
    await press('Mod+b');
    await expect.poll(async () => (await frame()).navigation).toBe(before);
  },
  'Rechte Leiste ein und aus': async () => {
    const before = (await frame()).inspector;
    await press('Mod+Shift+b');
    await expect.poll(async () => (await frame()).inspector).toBe(!before);
    await press('Mod+Shift+b');
    await expect.poll(async () => (await frame()).inspector).toBe(before);
  },
  'Prüfleiste auf und zu': async () => {
    const before = (await frame()).review;
    await press('Mod+j');
    await expect.poll(async () => (await frame()).review).toBe(!before);
    await press('Mod+j');
    await expect.poll(async () => (await frame()).review).toBe(before);
  },
  'Nächste, vorige Zone': async () => {
    await box('EL-005');
    await press('F6');
    await expect.poll(zoneOfFocus).toBe('inspector');
    await press('Shift+F6');
    await expect.poll(zoneOfFocus).toBe('workspace');
  },
  'Nächster, voriger Reiter': async () => {
    await elements();
    const first = await activeTab();
    await press('Control+Tab');
    await expect.poll(activeTab).not.toBe(first);
    await press('Control+Shift+Tab');
    await expect.poll(activeTab).toBe(first);
  },
  'Reiter schließen': async () => {
    await go('architecture.interfaces');
    const { tabs = 0 } = await frame();
    await press('Mod+w');
    await expect.poll(async () => (await frame()).tabs).toBe(tabs - 1);
    await expect.poll(activeTab).not.toBe('Interfaces');
  },
  Einstellungen: async () => {
    await press('Mod+Comma');
    await expect.poll(activeTab).toBe('Settings');
  },
  'Projekt wechseln (öffnet „Projects“)': async () => {
    await press('Mod+o');
    await expect.poll(activeTab).toBe('Projects');
    // There, Enter opens the project that has the focus.
    await page().getByRole('grid').locator('[data-row]').first().click();
    await press('Enter');
    await expect.poll(() => page().getByRole('banner').innerText()).toContain('Tangara');
  },
  'Öffnen (im Inspector zeigen)': async () => {
    await box('EL-005');
    await press('Enter');
    await expect.poll(zoneOfFocus).toBe('inspector');
    await expect.poll(keysOf).toEqual(['EL-005']);
    await structure();
    await row('EL-006').click();
    await press('Enter');
    await expect.poll(zoneOfFocus).toBe('inspector');
    await expect.poll(keysOf).toEqual(['EL-006']);
    await press('Mod+k');
    await page().keyboard.type('EL-007');
    await expect.poll(marked).toContain('EL-007');
    await press('Enter');
    await expect.poll(zoneOfFocus).toBe('inspector');
    await expect.poll(keysOf).toEqual(['EL-007']);
    // In a cell of a table, Enter edits.
    await inCell('EL-008', 'title');
    await press('Enter');
    await expect.poll(inField).toBe(true);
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
      await expect.poll(inField).toBe(true);
      await page().keyboard.press(process.platform === 'darwin' ? 'Meta+a' : 'Control+a');
      await rename(title);
      await expect.poll(async () => titleOf('EL-009')).toBe(title);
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
    await expect.poll(() => menu.getByRole('menuitem').count()).toBeGreaterThan(1);
    await menu.getByRole('menuitem', { name: 'Part of' }).press('Enter');
    await page().getByRole('option').first().waitFor();
    await press('Escape');
  },
  'Im Graph zeigen': async () => {
    await elements();
    await row('EL-010').click();
    await press('Mod+g');
    await expect.poll(activeTab).toBe('System graph');
    await expect.poll(keysOf).toEqual(['EL-010']);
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
      await expect.poll(() => page().getByRole('menuitem', { name: 'Copy key' }).count()).toBe(1);
      await press('Escape');
    }
  },
  'Alles auswählen': async () => {
    await box('EL-005');
    await press('Mod+a');
    await expect.poll(async () => (await bench.selection()).length).toBeGreaterThan(15);
    for (const view of [elements, structure]) {
      await view();
      await row('EL-005').click();
      await expect.poll(async () => bench.selection()).toHaveLength(1);
      await press('Mod+a');
      await expect.poll(async () => (await bench.selection()).length).toBeGreaterThan(15);
    }
  },
  'In der Ansicht suchen („Find in view“)': async () => {
    await box('EL-005');
    await press('Mod+f');
    await expect.poll(inField).toBe(true);
    await page().keyboard.type('battery');
    await bench.settled();
    const place = () => page().locator('.g-header').innerText();
    await expect.poll(place).toMatch(/1 of \d/);
    await press('Enter');
    await expect.poll(place).toMatch(/2 of \d/);
    await press('Shift+Enter');
    await expect.poll(place).toMatch(/1 of \d/);
    await press('Escape');
    await elements();
    await press('Mod+f');
    await expect.poll(inField).toBe(true);
    await press('Escape');
  },
  'Abbrechen, Schließen': async () => {
    await bench.select('EL-005');
    await box('EL-005');
    await press('Shift+F10');
    await press('Escape');
    await expect.poll(() => page().getByRole('menu').count()).toBe(0);
    await expect.poll(async () => bench.selection()).toHaveLength(1);
    await press('Escape');
    await expect.poll(async () => bench.selection()).toHaveLength(0);
    await press('F6');
    await expect.poll(zoneOfFocus).toBe('inspector');
    await press('Escape');
    await expect.poll(zoneOfFocus).toBe('workspace');
  },

  'Vergrößern, Verkleinern': async () => {
    await box('EL-005');
    for (const [closer, farther] of [
      ['Mod+Equal', 'Mod+Minus'],
      ['Mod+NumpadAdd', 'Mod+NumpadSubtract'],
    ] as const) {
      const before = await zoom();
      await glide(closer);
      const after = await zoom();
      expect(after).toBeGreaterThan(before);
      await glide(farther);
      await expect.poll(zoom).toBeLessThan(after);
    }
  },
  'Zoom 100 %': async () => {
    await box('EL-005');
    await glide('Mod+Equal');
    await glide('Mod+Digit0');
    await expect.poll(zoom).toBe(100);
  },
  'Alles zeigen': async () => {
    await box('EL-005');
    await glide('Mod+Equal');
    await glide('Mod+Equal');
    const before = await zoom();
    await glide('Shift+Digit1');
    await expect.poll(zoom).toBeLessThan(before);
  },
  'Auswahl zeigen': async () => {
    await bench.select('EL-005');
    await box('EL-005');
    await glide('Shift+Digit1');
    const before = await viewport();
    await glide('Shift+Digit2');
    await expect.poll(viewport).not.toBe(before);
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
    await expect.poll(async () => bench.box('EL-014').count()).toBe(0);
    await press('Alt+ArrowRight');
    await expect.poll(async () => bench.box('EL-014').count()).toBe(1);
  },
  'Nächster, voriger Kasten': async () => {
    const focused = () =>
      page().evaluate(() => document.activeElement?.getAttribute('data-id') ?? undefined);
    await box('EL-005');
    const first = await focused();
    await press('Tab');
    await expect.poll(focused).not.toBe(first);
    await press('Shift+Tab');
    await expect.poll(focused).toBe(first);
    await press('Space');
    await expect.poll(keysOf).toEqual(['EL-005']);
    await press('Space');
    await expect.poll(keysOf).toEqual([]);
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
    await expect.poll(left).toBe(before + 5 * step);
    await press('Mod+z');
    await press('Mod+z');
  },
  'Ansicht verschieben': async () => {
    const { mouse } = page();
    const { x, y } = await bench.rect(bench.canvas);
    const pull = async (button: 'left' | 'middle') => {
      await mouse.move(x + 30, y + 30);
      await mouse.down({ button });
      await mouse.move(x + 90, y + 70, { steps: 4 });
      await mouse.up({ button });
      await bench.settled();
    };
    const ways = [
      async () => {
        await pull('middle');
        did.push('middle button');
      },
      async () => {
        await hold('Space', () => pull('left'));
        did.push('Space', 'drag');
      },
      async () => {
        await mouse.wheel(0, 40);
        did.push('wheel');
      },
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
    await hold('Shift', () => clickOn('EL-006'));
    did.push('Shift+click');
    await bench.settled();
    await expect.poll(async () => bench.selection()).toHaveLength(2);
    const { x, y, width, height } = await bench.rect(bench.canvas);
    await hold('Shift', () =>
      bench.pull({ x: x + 10, y: y + 10 }, { x: x + width - 10, y: y + height - 10 }),
    );
    did.push('Shift+drag');
    await expect.poll(async () => (await bench.selection()).length).toBeGreaterThan(2);
  },

  'Zelle wechseln': async () => {
    await inCell('EL-005', 'title');
    const start = await active();
    await press('ArrowRight');
    await expect.poll(async () => (await active()).field).not.toBe('title');
    await press('ArrowLeft');
    await press('ArrowDown');
    await expect.poll(async () => (await active()).place).toBe(start.place + 1);
    await press('ArrowUp');
    await expect.poll(active).toEqual(start);
  },
  'Erste, letzte Zelle der Zeile': async () => {
    await inCell('EL-005', 'title');
    await press('End');
    await expect.poll(async () => (await active()).field).toBe('props.manufacturer');
    await press('Home');
    await expect.poll(async () => (await active()).field).toBe('key');
  },
  'Erste, letzte Zeile': async () => {
    await inCell('EL-005', 'title');
    await press(system === 'mac' ? 'Mod+ArrowDown' : 'Mod+End');
    const last = (await active()).place;
    await press(system === 'mac' ? 'Mod+ArrowUp' : 'Mod+Home');
    await expect.poll(async () => (await active()).row).toBe('EL-001');
    expect(last).toBeGreaterThan(20);
  },
  'Seite hoch, runter': async () => {
    await inCell('EL-001', 'title');
    const before = (await active()).place;
    await press('PageDown');
    const after = (await active()).place;
    expect(after).toBeGreaterThan(before + 1);
    await press('PageUp');
    await expect.poll(async () => (await active()).place).toBeLessThan(after);
  },
  'Auswahl erweitern': async () => {
    for (const view of [elements, structure]) {
      await view();
      await row('EL-005').click();
      await press('Shift+ArrowDown');
      await expect.poll(async () => bench.selection()).toHaveLength(2);
      await press('Shift+ArrowUp');
      await expect.poll(async () => bench.selection()).toHaveLength(1);
    }
  },
  'Zelle bearbeiten': async () => {
    for (const begin of [() => press('Enter'), () => press('F2'), () => write('x')]) {
      await inCell('EL-010', 'title');
      await begin();
      await expect.poll(inField).toBe(true);
      await press('Escape');
    }
    await row('EL-010').locator('[data-field="title"]').dblclick();
    did.push('double click');
    await expect.poll(inField).toBe(true);
    await press('Escape');
  },
  'Eingabe übernehmen': async () => {
    await inCell('EL-010', 'title');
    const { place } = await active();
    // A value that stays as it is does not keep anybody in the cell either.
    for (const [keys, field] of [
      ['Tab', 'props.label'],
      ['Shift+Tab', 'key'],
    ] as const) {
      await inCell('EL-010', 'title');
      await press('F2');
      await press(keys);
      await expect.poll(active).toMatchObject({ place, field });
    }
    for (const [keys, to] of [
      ['Enter', { place: place + 1, field: 'title' }],
      ['Tab', { place, field: 'props.label' }],
      ['Shift+Tab', { place, field: 'key' }],
    ] as const) {
      await inCell('EL-010', 'title');
      await press('F2');
      await page().keyboard.type('Slot');
      await press(keys);
      await expect.poll(async () => titleOf('EL-010')).toBe('Slot');
      await expect.poll(active).toMatchObject(to);
      await press('Mod+z');
    }
  },
  'Eingabe verwerfen': async () => {
    const before = await titleOf('EL-010');
    await inCell('EL-010', 'title');
    await press('x');
    await press('Escape');
    await expect.poll(inField).toBe(false);
    await expect.poll(async () => titleOf('EL-010')).toBe(before);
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
    await expect.poll(count).toBeLessThan(before);
    await press('ArrowRight');
    await expect.poll(count).toBe(before);
  },

  'Zeile wechseln': async () => {
    await structure();
    await row('EL-005').click();
    await press('ArrowDown');
    const [next] = await keysOf();
    expect(next).not.toBe('EL-005');
    await press('ArrowUp');
    await expect.poll(keysOf).toEqual(['EL-005']);
  },
  'Aufklappen oder zum ersten Unterelement; zuklappen oder zum übergeordneten': async () => {
    await structure();
    await row('EL-013').click();
    await press('ArrowRight');
    await expect.poll(keysOf).toEqual(['EL-014']);
    await press('ArrowLeft');
    await expect.poll(keysOf).toEqual(['EL-013']);
    const count = () => page().locator('.tree [data-row]').count();
    const before = await count();
    await press('ArrowLeft');
    await expect.poll(count).toBeLessThan(before);
    await press('ArrowRight');
    await expect.poll(count).toBe(before);
  },

  'Feld wechseln': async () => {
    await inInspector('Manufacturer');
    const label = () =>
      page().evaluate(() => document.activeElement?.closest('.prop')?.textContent.trim());
    const first = await label();
    await press('Tab');
    await expect.poll(label).not.toBe(first);
    await expect.poll(zoneOfFocus).toBe('inspector');
    await press('Shift+Tab');
    await expect.poll(label).toBe(first);
  },
  'Wert bearbeiten': async () => {
    for (const keys of ['Enter', 'Space']) {
      await inInspector('Manufacturer');
      await press(keys);
      await expect.poll(inField).toBe(true);
      await press('Escape');
    }
  },
  Übernehmen: async () => {
    await inInspector('Manufacturer');
    await press('Enter');
    await page().keyboard.type('Acme');
    await press('Enter');
    await expect.poll(() => valueOf('Manufacturer').innerText()).toContain('Acme');
    await press('Mod+z');
    await inInspector('Description');
    await press('Enter');
    await page().keyboard.type('Two lines');
    await press('Mod+Enter');
    await expect.poll(() => valueOf('Description').innerText()).toContain('Two lines');
    await press('Mod+z');
  },
  Verwerfen: async () => {
    await inInspector('Manufacturer');
    const before = await valueOf('Manufacturer').innerText();
    await press('Enter');
    await page().keyboard.type('Acme');
    await press('Escape');
    await expect.poll(inField).toBe(false);
    await expect.poll(() => valueOf('Manufacturer').innerText()).toBe(before);
  },

  'Bewegen, ausführen, schließen': async () => {
    await press('Mod+k');
    const first = await marked();
    await press('ArrowDown');
    await expect.poll(marked).not.toBe(first);
    await press('ArrowUp');
    await expect.poll(marked).toBe(first);
    await press('ArrowDown');
    await press('Enter');
    await expect.poll(activeTab).toBe('Structure');
    await press('Mod+k');
    await press('Escape');
    await expect.poll(() => page().getByRole('dialog').count()).toBe(0);
    await row('EL-005').click();
    await press('Shift+F10');
    const inMenu = () => page().locator('[role="menuitem"][data-highlighted]').innerText();
    // Opened with the keys, the menu begins with its first entry.
    await expect.poll(inMenu).toContain('Open');
    await press('ArrowDown');
    await expect.poll(inMenu).not.toContain('Open');
    await press('ArrowUp');
    await press('Enter');
    await expect.poll(zoneOfFocus).toBe('inspector');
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
    // Nobody quits here: what the table says is compared with what the menu shows. On
    // a Mac that is the entry of the palette; the system draws the menu itself.
    if (system === 'mac') {
      await press('Mod+k');
      await write('Quit');
      const quit = page().locator('[role="option"]').filter({ hasText: paletteTexts.quitOnMac });
      did = [keyOf(await quit.locator('.kbd').innerText(), system)];
      await press('Escape');
    } else {
      await press('F10');
      await page().getByRole('menuitem', { name: 'File' }).click();
      const exit = page().getByRole('menuitem', { name: 'Exit' });
      did = [keyOf(await exit.locator('.menu__shortcut').innerText(), system)];
      await press('Escape');
      await press('Escape');
    }
    expect(did[0]).toBeDefined();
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
    await expect.poll(() => page().getByRole('menu').count()).toBe(system === 'mac' ? 0 : 1);
    await press('Escape');
  },
};

const design = readFileSync(path.resolve(import.meta.dirname, '../../../docs/design.md'), 'utf8');
const lines = readShortcutTable(design);
const names = lines.map(({ name }) => name);

it('has a test for every row of the design, and none without a row', () => {
  expect(names.length).toBeGreaterThan(40);
  expect(Object.keys(rows).toSorted()).toEqual(names.toSorted());
});

describe('the keys of the table', () => {
  it.each([
    ['`⇧⌘Z`', 'mac', ['Meta+Shift+z']],
    ['`Ctrl+Y`, `Ctrl+Shift+Z`', 'windows', ['Control+y', 'Control+Shift+z']],
    ['`⌘+`, `⌘−`', 'mac', ['Meta+NumpadAdd', 'Meta+Minus']],
    ['`Ctrl++`, `Ctrl+−`', 'windows', ['Control+Equal', 'Control+NumpadSubtract']],
    ['`⌘1` … `⌘9`', 'mac', ['Meta+Digit1', 'Meta+Digit4']],
    ['Pfeiltasten: ein Rasterschritt; mit `⇧` vier', 'mac', ['ArrowRight', 'Shift+ArrowRight']],
    ['`Home`, `End` (Mac: `Fn←`, `Fn→`)', 'mac', ['Home', 'End']],
    ['`Alt+Right`', 'windows', ['Alt+ArrowRight']],
    ['`⇧` plus Klick', 'mac', ['Shift+click']],
  ] as const)('%s are the ones that were pressed', (cell, on, pressed) => {
    expect(missingFrom(cell, on, pressed.map(pressedKey))).toEqual([]);
  });

  it.each([
    ['another key', '`⌘K`', ['Meta+j'], ['Meta+K']],
    ['another modifier', '`⇧⌘B`', ['Meta+b'], ['Shift+Meta+B']],
    ['one key more', '`⌫`, `⌦`', ['Backspace'], ['Delete']],
    ['a shorter range', '`⌘1` … `⌘3`', ['Meta+Digit1', 'Meta+Digit4'], ['Meta+3']],
    ['another gesture', 'mittlere Maustaste, Rollen', ['wheel'], ['middle button']],
    ['a modifier that nobody held', 'Pfeiltasten: mit `⇧` vier', ['ArrowUp'], ['Shift+']],
  ] as const)('are missed: %s', (_what, cell, pressed, missing) => {
    expect(missingFrom(cell, 'mac', pressed.map(pressedKey))).toEqual(missing);
  });

  it('are never passed over: a word that nobody knows fails', () => {
    expect(() => missingFrom('`⌘K` oder Maustaste 5', 'mac', ['Meta+K'])).toThrow('Maustaste 5');
  });
});

/** Enter, Shift+F10 or the arrows are the same everywhere; "⌘" and "Ctrl" are not. */
const isOther = ({ mac, windows }: ShortcutRow) => /⌘|⌫|–/.test(mac) || /Ctrl/.test(windows);

describe.each([
  ['mac', lines],
  ['windows', lines.filter(isOther)],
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
    did = [];
  });

  it.each(pressed)('$name', async (line) => {
    await rows[line.name]?.();
    expect(missingFrom(line[which], which, did)).toEqual([]);
    // Where Windows has the same keys, this was the test for both.
    if (!isOther(line)) expect(missingFrom(line.windows, 'windows', did)).toEqual([]);
    // Another key in the table would be noticed: each one, put in the place of another.
    for (const [token] of line[which].matchAll(/`[^`]+`/g)) {
      const changed = line[which].replace(token, '`F8`');
      expect(missingFrom(changed, which, did)).toContain('F8');
    }
  });
});
