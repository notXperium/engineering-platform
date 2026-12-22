// The window as the user sees it: places, sizes, colors, real keys and the
// real content policy. Pictures of it land in dist/pictures.

import { execFileSync } from 'node:child_process';
import type { Graph, Id } from '@platform/core/model';
import { loadSampleProject } from '@platform/testing';
import { describeOn } from '@platform/testing/systems';
import { tokens } from '@platform/ui/tokens';
import type { Locator } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { shellMessage } from '../src/shared/bridge.ts';
import { openShowcase, type Showcase } from './showcase/open-showcase.ts';

const topBar = tokens['size.topbar.height'];
const nav = tokens['size.nav.width'];
const navClosed = tokens['size.nav.collapsed-width'];
const inspector = tokens['size.inspector.width'];
const reviewClosed = tokens['size.review.collapsed-height'];
const reviewOpen = tokens['size.review.default-height'];
const tabs = tokens['size.tab.height'];

/** One damaged line, one element nobody has placed, one interface with a single end. */
function projectWithFindings() {
  const files = { ...loadSampleProject() };
  const lines = (name: string) => (files[name] ?? '').trimEnd().split('\n');
  const notes = lines('data/notes.jsonl');
  notes.splice(3, 0, '{"id": "01KW');
  files['data/notes.jsonl'] = `${notes.join('\n')}\n`;
  const elements = lines('data/elements.jsonl').map((line) => JSON.parse(line) as Row);
  const interfaces = lines('data/interfaces.jsonl').map((line) => JSON.parse(line) as Row);
  const last = elements.at(-1);
  const alone = interfaces.at(-1);
  let hasEnd = false;
  files['data/links.jsonl'] = `${lines('data/links.jsonl')
    .filter((line) => {
      const link = JSON.parse(line) as { type: string; source: Id; target: Id };
      if (link.type === 'contains') return link.target !== last?.id;
      if (link.type !== 'connects' || link.source !== alone?.id) return true;
      const isFirst = !hasEnd;
      hasEnd = true;
      return isFirst;
    })
    .join('\n')}\n`;
  return { files };
}
interface Row {
  readonly id: Id;
}

let showcase: Showcase;
const zone = (name: string) => showcase.page.locator(`[data-zone="${name}"]`);
const box = async (place: Locator) => {
  const found = await place.boundingBox();
  if (!found) throw new Error('Nothing to measure');
  const { x, y, width, height } = found;
  return { x, y, width, height };
};
/** Waits until nothing moves any more. */
const settled = () =>
  showcase.page.evaluate(async () => {
    const step = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await step();
    await step();
    await Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => null)));
    await step();
  });
const press = async (keys: string) => {
  await showcase.page.keyboard.press(keys);
  await settled();
};
const button = (name: string | RegExp) => showcase.page.getByRole('button', { name });
const zoneOfFocus = () =>
  showcase.page.evaluate(
    () => document.activeElement?.closest<HTMLElement>('[data-zone]')?.dataset['zone'],
  );

describe('the window', () => {
  beforeAll(async () => {
    showcase = await openShowcase({ projects: [projectWithFindings()] });
  });
  afterAll(() => showcase.close());

  it('has its five zones in the places and sizes of the design', async () => {
    const height = 900 - topBar;
    expect(await box(zone('top-bar'))).toEqual({ x: 0, y: 0, width: 1440, height: topBar });
    expect(await box(zone('navigation'))).toEqual({ x: 0, y: topBar, width: nav, height });
    const middle = 1440 - nav - inspector;
    expect(await box(zone('inspector'))).toEqual({
      x: nav + middle,
      y: topBar,
      width: inspector,
      height,
    });
    expect(await box(zone('workspace'))).toEqual({
      x: nav,
      y: topBar,
      width: middle,
      height: height - reviewClosed,
    });
    expect(await box(zone('review'))).toEqual({
      x: nav,
      y: 900 - reviewClosed,
      width: middle,
      height: reviewClosed,
    });
    expect((await box(showcase.page.locator('.tab-bar'))).height).toBe(tabs);
    expect((await box(showcase.page.locator('.tab--active'))).height).toBe(tabs);
  });

  it('looks like the sketch, light and dark, with the same rules for both', async () => {
    await showcase.page.getByRole('button', { name: 'Engineering' }).click();
    await showcase.page.getByRole('tab', { name: 'System graph' }).click();
    await press('Meta+j');
    expect(await box(zone('review'))).toMatchObject({ y: 900 - reviewOpen, height: reviewOpen });
    const colors = () =>
      showcase.page.evaluate(() =>
        ['top-bar', 'workspace', 'inspector'].map((name) => {
          const element = document.querySelector(`[data-zone="${name}"]`);
          return element && getComputedStyle(element).backgroundColor;
        }),
      );
    await showcase.picture('window-light');
    // color.surface.window, .content, .panel
    expect(await colors()).toEqual([
      'rgb(243, 244, 246)',
      'rgb(255, 255, 255)',
      'rgb(248, 249, 250)',
    ]);
    await showcase.setTheme('dark');
    await showcase.picture('window-dark');
    expect(await colors()).toEqual(['rgb(31, 34, 38)', 'rgb(23, 25, 28)', 'rgb(27, 30, 33)']);
    await showcase.setTheme('light');
    const rows = zone('review').getByRole('listitem');
    expect(await rows.count()).toBe(3);
    // Level, reference and sentence begin where the sketch has them.
    const row = rows.first();
    const level = tokens['space.5'];
    const reference = level + tokens['size.review.level-width'] + tokens['space.5'];
    const sentence = reference + tokens['size.review.ref-width'] + tokens['space.5'];
    const starts = [
      row.locator('.status'),
      row.locator('.finding__ref'),
      row.locator('.finding__text'),
    ];
    const found = await Promise.all(starts.map(async (part) => (await box(part)).x - nav));
    expect(found).toEqual([level, reference, sentence]);
    expect(await rows.first().innerText()).toContain('Line 4 of notes.jsonl could not be read.');
  });

  it('gives a panel back the width it had, and leaves nothing of a closed one', async () => {
    await button('Hide inspector').click();
    await settled();
    await expect.poll(() => zone('inspector').count()).toBe(0);
    expect((await box(zone('workspace'))).width).toBe(1440 - nav);
    await button('Show inspector').click();
    await settled();
    expect(await box(zone('inspector'))).toMatchObject({ x: 1440 - inspector, width: inspector });
    await press('Meta+b');
    expect((await box(zone('navigation'))).width).toBe(navClosed);
    expect((await box(zone('workspace'))).x).toBe(navClosed);
    await showcase.picture('window-navigation-closed');
    await press('Meta+b');
    expect((await box(zone('navigation'))).width).toBe(nav);
  });

  it('changes the width of the inspector with the pointer, within its limits', async () => {
    const { page } = showcase;
    const pull = async (from: number, to: number) => {
      await page.mouse.move(from, 400);
      await page.mouse.down();
      await page.mouse.move((from + to) / 2, 400);
      await page.mouse.move(to, 400);
      await page.mouse.up();
      await settled();
      return (await box(zone('inspector'))).width;
    };
    const edge = 1440 - inspector;
    expect(await pull(edge, edge - 60)).toBe(inspector + 60);
    expect(await pull(edge - 60, 1430)).toBe(tokens['size.inspector.min-width']);
    expect(await pull(1440 - tokens['size.inspector.min-width'], 300)).toBe(
      tokens['size.inspector.max-width'],
    );
    // A double click brings the default back.
    await page.mouse.dblclick(1440 - tokens['size.inspector.max-width'], 400);
    await settled();
    expect((await box(zone('inspector'))).width).toBe(inspector);
  });

  it('changes both sizes with the arrow keys in steps of eight', async () => {
    const side = showcase.page.getByRole('separator', { name: 'Resize the inspector' });
    await side.focus();
    await press('ArrowLeft');
    await press('ArrowLeft');
    expect((await box(zone('inspector'))).width).toBe(inspector + 16);
    await press('ArrowRight');
    expect((await box(zone('inspector'))).width).toBe(inspector + 8);
    await showcase.page.getByRole('separator', { name: 'Resize the list' }).focus();
    await press('ArrowUp');
    expect((await box(zone('review'))).height).toBe(reviewOpen + 8);
    for (let count = 0; count < 12; count++) await showcase.page.keyboard.press('ArrowDown');
    await settled();
    expect((await box(zone('review'))).height).toBe(tokens['size.review.min-height']);
  });

  it('remembers the sizes for the project', async () => {
    await showcase.page.reload();
    await zone('review').waitFor();
    await settled();
    expect((await box(zone('inspector'))).width).toBe(inspector + 8);
    expect((await box(zone('review'))).height).toBe(tokens['size.review.min-height']);
    expect(await showcase.page.getByRole('tab').allInnerTexts()).toEqual([
      'System graph',
      'Requirements',
    ]);
  });

  it('keeps to the limits in the smallest window (2.1)', async () => {
    const { page } = showcase;
    const review = page.getByRole('separator', { name: 'Resize the list' });
    await review.focus();
    for (let count = 0; count < 80; count++) await page.keyboard.press('ArrowUp');
    await settled();
    // Half of the height below the tabs
    expect((await box(zone('review'))).height).toBe(Math.floor((900 - topBar - tabs) / 2));
    const side = page.getByRole('separator', { name: 'Resize the inspector' });
    await side.focus();
    for (let count = 0; count < 40; count++) await page.keyboard.press('ArrowLeft');
    await settled();
    expect((await box(zone('inspector'))).width).toBe(tokens['size.inspector.max-width']);

    await showcase.setSize({ width: 1024, height: 640 });
    await settled();
    const [work, right, below] = await Promise.all(
      ['workspace', 'inspector', 'review'].map((name) => box(zone(name))),
    );
    // The workspace has given way to its smallest width, the inspector gave the rest.
    expect(work?.width).toBe(tokens['size.workspace.min-width']);
    expect(right?.width).toBe(1024 - nav - tokens['size.workspace.min-width']);
    expect((right?.x ?? 0) + (right?.width ?? 0)).toBe(1024);
    expect(below?.height).toBe(Math.floor((640 - topBar - tabs) / 2));
    await showcase.picture('window-smallest');
    // Something is left of every sentence, and no action touches the edge.
    for (const row of await zone('review').getByRole('listitem').all()) {
      const sentence = row.locator('.finding__text');
      const { width } = await box(sentence);
      expect(width).toBeGreaterThan(tokens['size.tab.min-width']);
      const isShortened = await sentence.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      );
      expect(isShortened).toBe(true);
      const [action, whole] = [await box(row.getByRole('button')), await box(row)];
      expect(action.x + action.width).toBeCloseTo(whole.x + whole.width - tokens['space.4'], 0);
    }
    const isTooWide = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(isTooWide).toBe(false);
    await showcase.setSize({ width: 1440, height: 900 });
    await settled();
  });

  it('gathers the tabs that do not fit behind "n more"', async () => {
    const { page } = showcase;
    await showcase.setSize({ width: 1024, height: 640 });
    for (const name of ['System', 'Structure', 'Elements', 'Functions', 'Interfaces', 'History']) {
      await zone('navigation').getByRole('button', { name, exact: true }).click();
    }
    await settled();
    const more = page.getByRole('button', { name: /^\d+ more$/ });
    await more.waitFor();
    const shown = page.getByRole('tab');
    // The active one is always there.
    expect(await page.getByRole('tab', { selected: true }).innerText()).toBe('Notes');
    for (const tab of await page.locator('.tab').all()) {
      const { width } = await box(tab);
      expect(width).toBeGreaterThanOrEqual(tokens['size.tab.min-width']);
      expect(width).toBeLessThanOrEqual(tokens['size.tab.max-width']);
    }
    const hidden = Number.parseInt(await more.innerText(), 10);
    expect((await shown.count()) + hidden).toBe(7);
    await more.click();
    await showcase.picture('tabs-more');
    await page.getByRole('menuitem').first().click();
    expect(await shown.count()).toBe(7 - hidden);
    await showcase.setSize({ width: 1440, height: 900 });
    await settled();
    expect(await more.count()).toBe(0);
  });

  it('goes through its zones with F6, and the focus can always be seen', async () => {
    const seen: (string | undefined)[] = [];
    for (let count = 0; count < 5; count++) {
      await press('F6');
      seen.push(await zoneOfFocus());
      const ring = await showcase.page.evaluate(() => {
        const { outlineStyle, outlineWidth } = getComputedStyle(
          document.activeElement ?? document.body,
        );
        return `${outlineStyle} ${outlineWidth}`;
      });
      expect(ring).toBe('solid 2px');
    }
    const order = ['top-bar', 'navigation', 'workspace', 'inspector', 'review'];
    const first = order.indexOf(seen[0] ?? '');
    expect(seen).toEqual([...order.slice(first), ...order.slice(0, first)]);
  });

  it('takes back and repeats a step with the keys, and says which one', async () => {
    const { page } = showcase;
    expect(await button('Undo').isDisabled()).toBe(true);
    await rename('Renamed');
    expect(await button('Undo: Rename element').isEnabled()).toBe(true);
    await button('Undo: Rename element').hover();
    await page.locator('.tooltip', { hasText: 'Undo: Rename element' }).waitFor();
    await showcase.picture('undo-tooltip');
    await press('Meta+z');
    await page.locator('.toast', { hasText: 'Undid: Rename element' }).waitFor();
    await showcase.picture('undo-toast');
    expect(await button('Undo').isDisabled()).toBe(true);
    await press('Meta+Shift+Z');
    await page.locator('.toast', { hasText: 'Redid: Rename element' }).waitFor();
  });

  it('lets the menu of the system reach neither behind a dialog nor into a text', async () => {
    const { app, page } = showcase;
    /** The message that a click or a key in the menu bar of a Mac sends to the window. */
    const pick = (id: string) =>
      app.evaluate(
        ({ BrowserWindow }, [channel, action]) => {
          const message = { kind: 'action', id: action };
          BrowserWindow.getAllWindows()[0]?.webContents.send(channel, message);
        },
        [shellMessage, id] as const,
      );
    const isOpen = async () => (await zone('review').getAttribute('data-collapsed')) === null;
    const before = await isOpen();
    await countRuns();
    await page.evaluate(() => {
      (globalThis as unknown as { app: ShownApp }).app.messages.unexpected();
    });
    await page.getByRole('dialog').waitFor();
    await pick('view.review');
    await pick('object.delete');
    await page.waitForTimeout(200);
    expect(await isOpen()).toBe(before);
    await press('Escape');
    await expect.poll(() => page.getByRole('dialog').count()).toBe(0);

    await addField();
    await pick('object.delete');
    await pick('object.rename');
    await page.waitForTimeout(200);
    expect(await runs()).toEqual({
      'object.delete': 0,
      'object.rename': 0,
      'graph.zoom-to-fit': 0,
    });
    await page.locator('#field').evaluate((field) => {
      field.remove();
    });

    // Nor to a control that needs the key itself.
    await addObjects();
    await disciplines().focus();
    await pick('object.delete');
    await press('Backspace');
    expect(await chosen()).toEqual(['Electronics']);
    expect((await runs())['object.delete']).toBe(0);
    await object().focus();
    await pick('object.delete');
    await expect.poll(async () => (await runs())['object.delete']).toBe(1);
  });

  it('leaves its edges alone while a dialog or a menu lies over them', async () => {
    const { page } = showcase;
    const before = await box(zone('inspector'));
    const pull = async () => {
      await page.mouse.move(before.x, 60);
      await page.mouse.down();
      await page.mouse.move(before.x + 80, 60, { steps: 4 });
      await page.mouse.up();
      await settled();
    };
    await page.evaluate(() => {
      (globalThis as unknown as { app: ShownApp }).app.messages.unexpected();
    });
    await page.getByRole('dialog', { name: 'Something went wrong' }).waitFor();
    await settled();
    await showcase.picture('unexpected-error');
    await pull();
    expect(await box(zone('inspector'))).toEqual(before);
    await press('Escape');
    await expect.poll(() => page.getByRole('dialog').count()).toBe(0);
    await pull();
    expect((await box(zone('inspector'))).width).toBe(before.width - 80);
  });

  it('has complained about nothing', () => {
    expect(showcase.complaints).toEqual([]);
  });
});

/** Changes the project as another part of the window would. */
async function rename(title: string): Promise<void> {
  const { page } = showcase;
  await page.evaluate(async (next) => {
    const { app } = globalThis as unknown as { app: ShownApp };
    const { session } = app.store.getState();
    const { root } = session.store.getState().graph.project;
    await session.execute('object.update', { id: root, patch: { title: next } });
  }, title);
}
interface ShownApp {
  readonly messages: { unexpected(): void };
  readonly actions: { register(id: string, handler: { run(): void }): void };
  readonly store: {
    getState(): {
      readonly session: {
        readonly store: { getState(): { readonly graph: Graph } };
        execute(name: string, input: object): Promise<unknown>;
      };
    };
  };
}

/** Registers what later packages will register, and counts how often it runs. */
async function countRuns(): Promise<void> {
  await showcase.page.evaluate(() => {
    const { app } = globalThis as unknown as { app: ShownApp };
    const counted: Record<string, number> = {};
    Object.assign(globalThis, { counted });
    for (const id of ['object.delete', 'object.rename', 'graph.zoom-to-fit']) {
      counted[id] = 0;
      app.actions.register(id, { run: () => (counted[id] = (counted[id] ?? 0) + 1) });
    }
  });
}
const runs = () =>
  showcase.page.evaluate(
    () => (globalThis as unknown as { counted: Record<string, number> }).counted,
  );
/** The window has no view with objects yet. */
const addObjects = async () => {
  await showcase.page.evaluate(() => {
    (globalThis as unknown as { showObjectView(): void }).showObjectView();
  });
  await disciplines().waitFor();
};
const object = () => showcase.page.getByRole('group', { name: 'Object' });
const disciplines = () => showcase.page.getByRole('combobox', { name: 'Disciplines' });
const chosen = () => disciplines().locator('.tag').allInnerTexts();
/** The window has no field of its own yet. */
const addField = () =>
  showcase.page.evaluate(() => {
    const field = document.body.appendChild(document.createElement('input'));
    field.id = 'field';
    field.focus();
  });

describeOn(['darwin'], 'real keys, which pass the menu bar of the system', () => {
  /** Unlike the keys of Playwright, these go the way of the keyboard. */
  const type = (keys: string) =>
    execFileSync('osascript', ['-e', `tell application "System Events" to ${keys}`]);
  const backspace = 'key code 51';
  const f2 = 'key code 120';
  const f6 = 'key code 97';
  const commandJ = 'keystroke "j" using command down';
  const isOn = (id: string) =>
    showcase.app.evaluate(
      ({ Menu }, wanted) => Menu.getApplicationMenu()?.getMenuItemById(wanted)?.enabled,
      id,
    );
  const isClosed = async () => (await zone('review').getAttribute('data-collapsed')) !== null;
  /** Long enough for a second effect to show. */
  const pause = () => showcase.page.waitForTimeout(500);

  beforeAll(async () => {
    showcase = await openShowcase();
    await showcase.app.evaluate(({ app, BrowserWindow }) => {
      app.focus({ steal: true });
      BrowserWindow.getAllWindows()[0]?.focus();
    });
    await countRuns();
    await addObjects();
  });
  afterAll(() => showcase.close());

  it('with Command work once, not once more through the menu', async () => {
    expect(await isClosed()).toBe(true);
    type(commandJ);
    await expect.poll(isClosed).toBe(false);
    await pause();
    expect(await isClosed()).toBe(false);
  });

  it('without Command work once as well', async () => {
    await button('Hide navigation').focus();
    type(f6);
    await expect.poll(zoneOfFocus).toBe('navigation');
    await pause();
    expect(await zoneOfFocus()).toBe('navigation');
    await object().focus();
    await expect.poll(() => isOn('object.delete')).toBe(true);
    type(backspace);
    await expect.poll(async () => (await runs())['object.delete']).toBe(1);
    await pause();
    expect(await runs()).toEqual({
      'object.delete': 1,
      'object.rename': 0,
      'graph.zoom-to-fit': 0,
    });
  });

  it('belong to a control that needs them itself', async () => {
    const before = await runs();
    await disciplines().focus();
    await expect.poll(() => isOn('object.delete')).toBe(false);
    expect(await chosen()).toEqual(['Electronics', 'Firmware']);
    type(backspace);
    await expect.poll(chosen).toEqual(['Electronics']);
    // Its open list as well.
    await press('ArrowDown');
    await showcase.page.getByRole('listbox').waitFor();
    type(backspace);
    type(f2);
    await pause();
    expect(await chosen()).toEqual(['Electronics']);
    expect(await runs()).toEqual(before);
    await press('Escape');
    await object().focus();
    await expect.poll(() => isOn('object.delete')).toBe(true);
  });

  it('belong to the text while the user types in a field', async () => {
    const before = await runs();
    await addField();
    await expect.poll(() => isOn('object.delete')).toBe(false);
    const text = () => showcase.page.locator('#field').inputValue();
    type('keystroke "ab!"');
    await expect.poll(text).toBe('ab!');
    type(backspace);
    await expect.poll(text).toBe('ab');
    type(f2);
    await pause();
    expect(await runs()).toEqual(before);
  });

  it('do not reach behind a dialog', async () => {
    const { page } = showcase;
    await page.evaluate(() => {
      (globalThis as unknown as { app: ShownApp }).app.messages.unexpected();
    });
    await page.getByRole('dialog').waitFor();
    await expect.poll(() => isOn('view.review')).toBe(false);
    const before = [await isClosed(), await runs()];
    type(commandJ);
    type(backspace);
    await pause();
    expect([await isClosed(), await runs()]).toEqual(before);
    expect(showcase.complaints).toEqual([]);
  });
});

describe('the window on Windows', () => {
  beforeAll(async () => {
    showcase = await openShowcase({ system: 'windows' });
  });
  afterAll(() => showcase.close());

  it('offers in its menu what the object with the focus allows, not what a control needs itself', async () => {
    const { page } = showcase;
    await countRuns();
    await addObjects();
    const openEdit = async () => {
      await button('Menu').click();
      await page.getByRole('menuitem', { name: 'Edit' }).press('ArrowRight');
      return page.getByRole('menuitem', { name: /^Delete/ });
    };
    await disciplines().focus();
    expect(await (await openEdit()).getAttribute('aria-disabled')).toBe('true');
    await press('Escape');
    // Next to the objects, still in the view.
    await page
      .locator('[data-object-actions]')
      .filter({ has: disciplines() })
      .click({ position: { x: 2, y: 2 } });
    const entry = await openEdit();
    expect(await entry.getAttribute('aria-disabled')).toBeNull();
    await entry.click();
    await expect.poll(async () => (await runs())['object.delete']).toBe(1);
    // Without the view, as the next test expects the window.
    await page.reload();
    await zone('review').waitFor();
  });

  it('has the menu of the application behind a button, and room for the buttons of the system', async () => {
    const { page } = showcase;
    const right = await box(button('Hide inspector'));
    expect(1440 - right.x - right.width).toBe(tokens['size.topbar.inset-windows']);
    await press('F10');
    expect(await page.getByRole('menuitem').allInnerTexts()).toEqual([
      'File',
      'Edit',
      'View',
      'Go',
      'Help',
    ]);
    await page.getByRole('menuitem', { name: 'View' }).press('ArrowRight');
    await page.getByRole('menuitemcheckbox', { name: /Navigation/ }).waitFor();
    await settled();
    await showcase.picture('menu-windows');
    await page.getByRole('menuitem', { name: 'Theme' }).press('ArrowRight');
    await page.getByRole('menuitemcheckbox', { name: 'Dark' }).click();
    await expect
      .poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches))
      .toBe(true);
    await showcase.picture('window-windows-dark');
    expect(showcase.complaints).toEqual([]);
  });
});

describe('without a project', () => {
  beforeAll(async () => {
    showcase = await openShowcase({ view: 'start' });
  });
  afterAll(() => showcase.close());

  it('has the top bar and an empty area', async () => {
    expect(await box(zone('top-bar'))).toMatchObject({ width: 1440, height: topBar });
    expect(await box(zone('workspace'))).toMatchObject({ x: 0, y: topBar, width: 1440 });
    expect(await zone('navigation').count()).toBe(0);
    await showcase.picture('start');
    expect(showcase.complaints).toEqual([]);
  });
});
