// The command palette in the real window: pictures and measures against the
// pattern (docs/design/muster/06-meldungen.html#befehlspalette), and everything
// that has to be possible without a mouse (AP11: points 1 and 2, S4, S7).

import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterEach, describe, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase, type ShowcaseOptions } from './showcase/open-showcase.ts';

let bench: GraphBench;

const open = async (options: ShowcaseOptions = {}) => {
  bench = new GraphBench(
    await openShowcase({ projects: [sampleWithView(likeThePattern)], ...options }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
};
afterEach(async () => {
  // Also: the library behind the list writes no style block into the page (S7).
  const { complaints } = bench.showcase;
  await bench.showcase.close();
  expect(complaints).toEqual([]);
});

const page = () => bench.page;
const palette = () => page().getByRole('dialog', { name: 'Search or run a command' });
const options = () => palette().getByRole('option');
const marked = () => palette().locator('[role="option"][aria-selected="true"]');
const type = (text: string) => page().keyboard.type(text);
const openPalette = async () => {
  await page().keyboard.press('Meta+k');
  await palette().waitFor();
};
const isClosed = () => palette().waitFor({ state: 'detached' });
/** Opens the palette, types this and carries out what is marked then. */
const run = async (text: string) => {
  await openPalette();
  await type(text);
  await poll(() => marked().locator('.shortened').innerText()).toBe(text);
  await page().keyboard.press('Enter');
  await isClosed();
  await bench.settled();
};
const activeTab = () => page().getByRole('tab', { selected: true }).innerText();
const zoneOfFocus = () =>
  page().evaluate(
    () => document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone') ?? null,
  );
const style = (place: Locator, property: string) =>
  place.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
/** What the value with this name is on this page: "rgb(…)". */
const token = (name: string) =>
  page().evaluate((wanted) => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = `var(${wanted})`;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);

describe('looks like the pattern', () => {
  it('without an input, with hits and without one, light and dark', async () => {
    await open();
    await page().mouse.move(0, 0);
    const both = async (name: string) => {
      await bench.settled();
      await bench.showcase.picture(name);
      await bench.showcase.setTheme('dark');
      await bench.showcase.picture(`${name}-dark`);
      await bench.showcase.setTheme('light');
    };
    await openPalette();
    expect(await palette().locator('.palette__group').allInnerTexts()).toEqual([
      'Go to',
      'Create',
      'Commands',
    ]);
    expect(await palette().locator('.palette__foot').innerText()).toMatch(
      /^↑\s*↓\s*move\s*↵\s*run\s*Esc\s*close$/,
    );
    await both('palette');
    await type('batt');
    await poll(() => palette().locator('.palette__group').count()).toBe(4);
    // Where there is room, only what stands behind the found part is cut.
    const cut = await palette()
      .locator('.palette__title')
      .evaluateAll((all) =>
        all.filter((one) => one.scrollWidth > one.clientWidth).map((one) => one.textContent),
      );
    expect(cut).toEqual([]);
    expect(await palette().locator('.palette__foot').innerText()).toMatch(
      /^↵\s*open\s*⌘↵\s*show in graph$/,
    );
    await both('palette-found');
    await palette().getByRole('combobox').fill('gyroscope');
    await palette().getByText('No results for “gyroscope”.').waitFor();
    await both('palette-nothing');
  });

  it('in its measures and colors', async () => {
    await open();
    await openPalette();
    await page().mouse.move(0, 0);
    const box = await bench.rect(palette());
    expect(box.width).toBe(tokens['size.palette.width']);
    // In the middle, in the upper third of the window.
    expect(box.x + box.width / 2).toBe(1440 / 2);
    expect(box.y).toBeGreaterThan(tokens['size.topbar.height']);
    expect(box.y).toBeLessThan(900 / 3);
    const input = await bench.rect(palette().locator('.palette__input'));
    expect(input.height).toBe(tokens['size.palette.input-height']);
    const list = await bench.rect(palette().locator('.palette__list'));
    expect(list.height).toBe(tokens['size.palette.max-list-height']);
    for (const place of [0, 5, 12]) {
      const { height } = await bench.rect(options().nth(place));
      expect(height).toBe(tokens['size.row.md']);
    }
    expect(await marked().count()).toBe(1);
    expect(await style(marked(), 'background-color')).toBe(await token('--color-state-selected'));
    expect(await style(marked(), 'box-shadow')).toBe(
      `${await token('--color-accent-default')} ${String(tokens['border.width.thick'])}px 0px 0px 0px inset`,
    );
    const second = options().nth(1);
    await second.hover();
    await poll(() => style(second, 'background-color')).toBe(await token('--color-state-hover'));
    // The pointer alone does not move the mark.
    expect(await marked().innerText()).toContain('System graph');
    const off = palette().locator('[role="option"][aria-disabled="true"]').first();
    expect(await style(off, 'color')).toBe(await token('--color-text-disabled'));

    await type('batt');
    const match = palette().locator('.match').first();
    await match.waitFor();
    expect(await match.innerText()).toBe('Batt');
    expect(await style(match, 'background-color')).toBe(await token('--color-accent-soft'));
    expect(await style(match, 'font-weight')).toBe('600');
  });

  it('keeps its width off the edges of the smallest window', async () => {
    await open({ size: { width: 500, height: 640 } });
    await openPalette();
    const box = await bench.rect(palette());
    expect(box.x).toBe(tokens['space.7']);
    expect(box.x + box.width).toBe(500 - tokens['space.7']);
    expect(box.y + box.height).toBeLessThanOrEqual(640);
  });
});

describe('without a mouse', () => {
  it('goes to every view', async () => {
    await open();
    for (const name of [
      'Structure',
      'Elements',
      'Functions',
      'Interfaces',
      'Requirements',
      'Notes',
      'System graph',
    ]) {
      await run(name);
      expect(await activeTab()).toBe(name);
      expect(await zoneOfFocus()).toBe('workspace');
    }
    await run('Projects');
    expect(await activeTab()).toBe('Projects');
  });

  it('makes an object of every type, from a view that shows none of them', async () => {
    await open();
    const made = [
      ['New function', 'Functions', 'Play a melody'],
      ['New requirement', 'Requirements', 'Runs for ten hours'],
      ['New note', 'Notes', 'Ask for a sample'],
      // The table of the notes has no elements, so theirs opens.
      ['New element', 'Elements', 'Second display'],
    ] as const;
    for (const [entry, view, title] of made) {
      await run(entry);
      expect(await activeTab()).toBe(view);
      const field = page().locator('[data-row="new"] input, [data-row="new"] textarea');
      await poll(() => field.evaluate((element) => element === document.activeElement)).toBe(true);
      await type(title);
      await page().keyboard.press('Enter');
      await page().locator('[data-row]').filter({ hasText: title }).waitFor();
      await page().keyboard.press('Escape');
    }
    // An interface is made in the last row of its table.
    await run('Interfaces');
    await page().keyboard.press('Meta+ArrowDown');
    await page().keyboard.press('ArrowDown');
    await page().keyboard.press('Enter');
    await type('Sync pulse');
    await page().keyboard.press('Enter');
    await page().locator('[data-row]').filter({ hasText: 'Sync pulse' }).waitFor();
  });

  it('takes a step back and repeats it, called by its name', async () => {
    await open();
    await bench.select('EL-005');
    await bench.execute('object.update', {
      id: await bench.idOf('EL-005'),
      patch: { title: 'Charger' },
    });
    await openPalette();
    await type('undo');
    await poll(() => marked().locator('.shortened').innerText()).toBe('Undo: Rename element');
    await page().keyboard.press('Enter');
    await bench.box('Battery charger').waitFor();
    await openPalette();
    await type('redo');
    await poll(() => marked().locator('.shortened').innerText()).toBe('Redo: Rename element');
    await page().keyboard.press('Enter');
    await poll(() => bench.box('Battery charger').count()).toBe(0);
  });

  it('gives the focus back to the box it came from, and renames it from there', async () => {
    await open();
    await bench.select('EL-005');
    await bench.box('EL-005').focus();
    await openPalette();
    await page().keyboard.press('Escape');
    await isClosed();
    const focused = () => page().evaluate(() => document.activeElement?.getAttribute('aria-label'));
    expect(await focused()).toContain('EL-005');
    await run('Rename');
    await type('Charger');
    await page().keyboard.press('Enter');
    await bench.box('Charger').waitFor();
  });

  it('gives it back as well when the field in the top bar opens and closes it', async () => {
    await open();
    await bench.box('EL-005').focus();
    const field = page()
      .getByRole('banner')
      .getByRole('button', { name: /Search or run a command/ });
    await field.click();
    await palette().waitFor();
    await field.click();
    await isClosed();
    expect(
      await page().evaluate(() => document.activeElement?.getAttribute('aria-label')),
    ).toContain('EL-005');
  });

  it('zooms to fit with the focus in the graph, also after a click on the field', async () => {
    await open();
    await bench.press('Meta+0');
    await bench.box('EL-005').focus();
    const zoom = () => page().locator('.g-header').innerText();
    const before = await zoom();
    await page()
      .getByRole('banner')
      .getByRole('button', { name: /Search or run a command/ })
      .click();
    await palette().waitFor();
    await type('Zoom to fit');
    await poll(() => marked().innerText()).toContain('Zoom to fit');
    await page().keyboard.press('Enter');
    await isClosed();
    await bench.settled();
    expect(await zoom()).not.toBe(before);
  });
});

describe('the search', () => {
  it('shows a hit in the graph with the main key', async () => {
    await open();
    await run('Notes');
    await openPalette();
    await type('faceplate');
    await poll(() => marked().innerText()).toContain('Faceplate');
    await page().keyboard.press('Meta+Enter');
    await isClosed();
    await poll(activeTab).toBe('System graph');
    await poll(() => bench.selection()).toHaveLength(1);
  });

  it('opens a hit: its table, its row, and the focus in the inspector', async () => {
    await open();
    await openPalette();
    await type('at least 2200');
    await poll(() => marked().innerText()).toContain('REQ-002');
    await page().keyboard.press('Enter');
    await poll(activeTab).toBe('Requirements');
    const row = page().getByRole('row', { selected: true });
    await poll(() => row.innerText()).toContain('REQ-002');
    await poll(zoneOfFocus).toBe('inspector');
  });

  it('has the context menu of a hit, with the pointer and with the keys', async () => {
    await open();
    const menu = page().getByRole('menu');
    const pickIn = async (name: string) => {
      await menu.getByRole('menuitem', { name }).click();
      await isClosed();
      await bench.settled();
    };
    await openPalette();
    await type('batt');
    const hit = options().filter({ hasText: 'EL-017' });
    await hit.click({ button: 'right' });
    await menu.waitFor();
    expect(await bench.selection()).toEqual([await bench.idOf('EL-017')]);
    // It can be seen as a whole, above the palette.
    const { x, y, width, height } = await bench.rect(menu);
    const isOnTop = await page().evaluate(
      ([left, top]) => document.elementFromPoint(left, top)?.closest('[role="menu"]') !== null,
      [x + width / 2, y + height - 12] as const,
    );
    expect(isOnTop).toBe(true);
    // Escape closes the menu alone.
    await page().keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });
    expect(await palette().count()).toBe(1);
    await hit.click({ button: 'right' });
    await pickIn('Open');
    expect(await zoneOfFocus()).toBe('inspector');
    expect(await bench.selection()).toEqual([await bench.idOf('EL-017')]);

    await openPalette();
    await type('REQ-002');
    await poll(() => marked().innerText()).toContain('REQ-002');
    await page().keyboard.press('Shift+F10');
    await menu.waitFor();
    await pickIn('Show in graph');
    expect(await bench.selection()).toEqual([await bench.idOf('REQ-002')]);
    expect(await activeTab()).toBe('System graph');
    // A command is no object.
    await openPalette();
    await options().first().click({ button: 'right' });
    await bench.settled();
    expect(await menu.count()).toBe(0);
  });

  it('always shows what was found, however long the title is', async () => {
    await open();
    const long = 'A title with eighty characters that leaves no room for anything that comes after';
    await bench.execute('object.update', {
      id: await bench.idOf('EL-005'),
      patch: {
        title: long,
        description: 'It stands behind some words: qwertz, and more after it.',
      },
    });
    await openPalette();
    for (const text of ['qwertz', 'behind some words: qwertz, and more']) {
      await palette().getByRole('combobox').fill(text);
      const match = palette().locator('.match');
      await poll(() => match.allInnerTexts()).toEqual([text]);
      const isSeen = await match.evaluate((element) => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        const row = element.closest('[role="option"]');
        return [left + 2, right - 2].every((x) => {
          const there = document.elementFromPoint(x, (top + bottom) / 2);
          return there !== null && row?.contains(there) === true && element.contains(there);
        });
      });
      expect(isSeen).toBe(true);
      // The title gives way, but it is still there.
      const title = await bench.rect(marked().locator('.palette__title'));
      expect(title.width).toBeGreaterThan(tokens['space.8']);
    }
    await bench.showcase.picture('palette-found-long');
  });

  it('shows the part of a long title in which something was found (Nr. 91, P5)', async () => {
    await open();
    const words =
      'Bracket for the long flat cable between the board and the front of the housing, ';
    const title = `${words}revision with qwertzuiop and a clip`.padEnd(120, '!');
    expect([title.length, title.indexOf('qwertzuiop')]).toEqual([120, 94]);
    await bench.execute('object.update', { id: await bench.idOf('EL-005'), patch: { title } });
    // Character 100 as well, which lies inside of a word.
    const found = [
      { text: 'qwertzuiop', shown: '…with qwertzuiop and a clip' },
      { text: title.slice(100, 104), shown: '…with qwertzuiop and a clip' },
    ];
    await openPalette();
    const shownTitle = marked().locator('.palette__title');
    for (const { text, shown } of found) {
      await palette().getByRole('combobox').fill(text);
      const match = palette().locator('.match');
      await poll(() => match.allInnerTexts()).toEqual([text]);
      expect((await shownTitle.innerText()).slice(0, shown.length)).toBe(shown);
      const [part, row] = [await bench.rect(match), await bench.rect(shownTitle)];
      expect(part.x).toBeGreaterThanOrEqual(row.x);
      expect(part.x + part.width).toBeLessThanOrEqual(row.x + row.width);
      expect(await match.evaluate((one) => getComputedStyle(one).fontWeight)).toBe('600');
      expect(await marked().locator('.key').innerText()).toBe('EL-005');
      await bench.showcase.picture(`palette-found-late-${text}`);
    }
    // Where it can be seen anyway, the title begins as it is called.
    await palette().getByRole('combobox').fill('flat cable between');
    await poll(() => palette().locator('.match').first().innerText()).toBe('flat cable between');
    expect((await shownTitle.innerText()).startsWith('Bracket for')).toBe(true);
    // Half of it would be hidden by the "…" at the end of the row.
    const beginning = await shownTitle.evaluate((element) => {
      const { right } = element.getBoundingClientRect();
      const range = document.createRange();
      const [node] = [...element.childNodes].filter(({ nodeType }) => nodeType === 3).slice(-1);
      const texts = node?.textContent ?? '';
      let end = 0;
      while (node && end < texts.length) {
        range.setStart(node, end);
        range.setEnd(node, end + 1);
        if (range.getBoundingClientRect().right > right) break;
        end++;
      }
      return element.textContent.length - texts.length + end;
    });
    const last = title.slice(beginning - 6, beginning);
    await palette().getByRole('combobox').fill(last);
    await poll(() => palette().locator('.match').first().innerText()).toBe(last.trim());
    expect((await shownTitle.innerText()).startsWith('…')).toBe(true);
  });

  it('closes with a click elsewhere, which then has the focus', async () => {
    await open();
    await openPalette();
    await page().getByRole('navigation').getByRole('button', { name: 'Structure' }).click();
    await isClosed();
    await poll(activeTab).toBe('Structure');
  });
});
