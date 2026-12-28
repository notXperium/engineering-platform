// The built application with the real service, worked with as a user does it:
// what the acceptance of the stage needs (acceptance.test.ts). There is no way
// to the model past the window; what has become of it is read from the disk.

import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { readProject, writeProject, type Graph, type ProjectFiles } from '@platform/core/model';
import { loadProjectFiles, referenceSchema } from '@platform/testing';
import type { ElectronApplication, Locator, Page } from 'playwright';
import { expect } from 'vitest';
import { poll } from './poll.ts';
import { launchApp } from './launch.ts';

const pictures = path.resolve(import.meta.dirname, '../dist/pictures');

export interface Place {
  readonly x: number;
  readonly y: number;
}

/** What a page keeps for the message of a step that fails. */
type Noting = typeof globalThis & { keysSeen?: string[] };

/**
 * In the page: which keys arrive, when and where, and what is selected at each
 * moment. Never what is typed into a field.
 */
function noteKeys(): void {
  const page = globalThis as Noting;
  const seen: string[] = [];
  page.keysSeen = seen;
  const start = performance.now();
  const note = (what: string) => {
    seen.push(`${(performance.now() - start).toFixed(0)} ${what}`);
    if (seen.length > 24) seen.shift();
  };
  const selected = () => document.querySelectorAll('.react-flow__node.selected').length;
  const placeOf = (target: EventTarget | null) =>
    target instanceof Element
      ? (target.getAttribute('class')?.split(' ')[0] ?? target.tagName)
      : 'the window';
  for (const kind of ['keydown', 'keyup'] as const) {
    window.addEventListener(
      kind,
      (event) => {
        const { key, target } = event;
        if (target instanceof Element && target.matches('input, [contenteditable]')) return;
        const held = (['metaKey', 'ctrlKey', 'altKey', 'shiftKey'] as const).filter(
          (one) => event[one],
        );
        const name = [...held, key === ' ' ? 'Space' : key].join('+');
        const open = document.querySelectorAll('dialog, [role="dialog"]').length;
        note(
          `${kind} ${name} at ${placeOf(target)} (${String(selected())} selected, ${String(open)} dialogs)`,
        );
        // Only after every listener has seen it.
        setTimeout(() => {
          if (event.defaultPrevented) note(`${kind} ${name} was taken`);
        });
      },
      true,
    );
  }
  window.addEventListener(
    'pointerdown',
    ({ target }) => {
      note(`pointerdown at ${placeOf(target)}`);
    },
    true,
  );
  let before = '';
  let graphBefore: Element | null = null;
  new MutationObserver(() => {
    const now = [
      `${String(selected())} selected`,
      `${String(document.querySelectorAll('.g-name__input').length)} names open`,
    ].join(', ');
    if (now !== before) note(`now ${now}`);
    before = now;
    const graph = document.querySelector('.react-flow');
    if (graph !== graphBefore) note(graph ? 'a new graph' : 'no graph');
    graphBefore = graph;
  }).observe(document.body, { subtree: true, childList: true, attributeFilter: ['class'] });
}

/** In the page: short, and nothing of what the project says. */
async function describeWindow(): Promise<string> {
  const { activeElement: focus } = document;
  const text = (selector: string) => document.querySelector(selector)?.textContent ?? 'nothing';
  const zone = focus?.closest('[data-zone]')?.getAttribute('data-zone') ?? 'none';
  const chosen = [...document.querySelectorAll('.react-flow__node.selected')];
  const inSight = chosen.filter((box) => {
    const { left, top, right, bottom } = box.getBoundingClientRect();
    return right > 0 && bottom > 0 && left < innerWidth && top < innerHeight;
  });
  const draws = await Promise.race([
    new Promise<string>((resolve) => {
      requestAnimationFrame(() => {
        resolve('draws');
      });
    }),
    new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve('draws nothing');
      }, 1000);
    }),
  ]);
  return [
    `inspector shows ${text('[data-zone="inspector"] .insp-head .key')}`,
    `focus in zone ${zone} at ${focus?.getAttribute('class')?.split(' ')[0] ?? 'the page'}`,
    `${String(document.querySelectorAll('.react-flow__node').length)} boxes`,
    `${String(chosen.length)} selected, ${String(inSight.length)} of them in sight`,
    `dialogs ${String(document.querySelectorAll('[role="dialog"], .scrim').length)}`,
    `${document.visibilityState}, ${document.hasFocus() ? 'in front' : 'not in front'}, ${draws}`,
    `what happened, in milliseconds: ${(globalThis as Noting).keysSeen?.join('; ') ?? 'not noted'}`,
  ].join('; ');
}

export class RealWindow {
  readonly userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'acceptance-'));
  readonly main = process.platform === 'darwin' ? 'Meta' : 'Control';
  /** How long each step took, for the log of the run. */
  readonly times: string[] = [];
  #app: ElectronApplication | undefined;
  #page: Page | undefined;

  get page(): Page {
    if (!this.#page) throw new Error('The application is not running');
    return this.#page;
  }

  // ------------------------------------------------------------ beginning and end

  /** Starts the application with the same data as before. */
  async start(): Promise<void> {
    this.#app = await launchApp({ userData: this.userData });
    this.#page = await this.#app.firstWindow();
    this.page.setDefaultTimeout(20_000);
    await this.page.locator('[data-state="ready"]').waitFor();
    // The screen of a test computer can be smaller than the window.
    await this.page.setViewportSize({ width: 1440, height: 900 });
    await this.page.evaluate(noteKeys);
  }

  /** The way of the menu and of the shortcut of the system. */
  async quit(): Promise<void> {
    const child = this.#app?.process();
    await this.#app?.evaluate(({ app }) => {
      // After the answer to this call.
      setTimeout(() => {
        app.quit();
      });
    });
    await poll(() => child?.exitCode ?? child?.signalCode, { timeout: 30_000 }).not.toBeNull();
    this.#app = undefined;
    this.#page = undefined;
  }

  /** Whatever a failed step has left behind. */
  async cleanUp(): Promise<void> {
    await this.#app
      ?.evaluate(({ app }) => {
        app.exit(0);
      })
      .catch(() => undefined);
    await this.#app?.close().catch(() => undefined);
    rmSync(this.userData, { recursive: true, force: true, maxRetries: 5 });
  }

  /** If it fails, the message says in which step, and there is a picture of it. */
  async step(name: string, work: () => Promise<void>): Promise<void> {
    const start = performance.now();
    try {
      await work();
    } catch (cause) {
      await this.picture('acceptance-failed').catch(() => undefined);
      const reason = cause instanceof Error ? cause.message : String(cause);
      const seen = await this.page.evaluate(describeWindow).catch(() => 'the window is gone');
      throw new Error(`The step "${name}" failed: ${reason}\nIn the window: ${seen}`, { cause });
    }
    this.times.push(`${name}: ${((performance.now() - start) / 1000).toFixed(1)} s`);
  }

  async picture(name: string): Promise<void> {
    mkdirSync(pictures, { recursive: true });
    await this.page.screenshot({
      path: path.join(pictures, `${name}.png`),
      animations: 'disabled',
    });
  }

  // -------------------------------------------------------------------- the disk

  files(): ProjectFiles {
    const projects = path.join(this.userData, 'projects');
    const [folder = ''] = readdirSync(projects);
    const all = loadProjectFiles(path.join(projects, folder));
    // What belongs to this computer only is no part of the project.
    return Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith('local/')));
  }

  graph(): Graph {
    const read = readProject(this.files(), referenceSchema);
    if (!read.ok) throw new Error(read.problem.code);
    expect(read.findings).toEqual([]);
    return read.graph;
  }

  rewritten(): ProjectFiles {
    return writeProject(this.graph());
  }

  // ------------------------------------------------------------------ the window

  button(name: string | RegExp, within: Page | Locator = this.page): Locator {
    return within.getByRole('button', { name, exact: true });
  }
  /**
   * A dialog that is all there, as for everybody who reads it first. Closed
   * while it still appears it would be gone at once, and would not fade.
   */
  async dialog(name: string): Promise<Locator> {
    const dialog = this.page.getByRole('dialog', { name });
    await dialog.waitFor();
    await dialog.evaluate((element) =>
      Promise.all(element.getAnimations().map((animation) => animation.finished)),
    );
    return dialog;
  }
  press(keys: string): Promise<void> {
    return this.page.keyboard.press(keys.replace('Main', this.main));
  }
  /**
   * Presses Escape until this is there, or is gone. As for a user: what fades
   * away or a tooltip can take one press for itself, and then it needs another.
   */
  async escape(sign: Locator, state: 'visible' | 'detached'): Promise<void> {
    const isSo = async () => (await sign.count()) > 0 === (state === 'visible');
    await poll(async () => {
      if (await isSo()) return true;
      await this.press('Escape');
      // Time for its effect, so that a second one does nothing else.
      return sign
        .first()
        .waitFor({ state, timeout: 500 })
        .then(
          () => true,
          () => false,
        );
    }).toBe(true);
  }
  /** Leads to a view from the navigation. */
  async go(area: string, view: string): Promise<void> {
    const navigation = this.page.getByRole('navigation');
    const entry = navigation.getByRole('button', { name: view, exact: true });
    if ((await entry.count()) === 0) {
      await navigation.getByRole('button', { name: area, exact: true }).click();
    }
    await entry.click();
    await this.page.getByRole('tab', { name: view, selected: true }).waitFor();
  }
  async choose(option: string): Promise<void> {
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }
  /** Searches for a command or an object, and takes the first hit. */
  async runFromPalette(text: string): Promise<void> {
    await this.press('Main+k');
    const palette = this.page.getByRole('dialog', { name: 'Search or run a command' });
    await palette.getByRole('combobox').fill(text);
    await palette
      .locator('[role="option"][aria-selected="true"]')
      .filter({ hasText: text })
      .waitFor();
    await this.press('Enter');
    await palette.waitFor({ state: 'detached' });
  }
  async fromMenu(entry: string): Promise<void> {
    // Entries with a tick have a role of their own.
    const entries = this.page.locator('[role^="menuitem"]');
    await entries.filter({ hasText: new RegExp(`^${entry}`) }).click();
  }
  /** Picks this object in the list that has opened, by its key. */
  async pick(key: string): Promise<void> {
    await this.page.getByRole('combobox', { name: 'Search' }).fill(key);
    const first = this.page.locator('.picker').getByRole('option').first();
    await first.filter({ hasText: key }).waitFor();
    await this.press('Enter');
    await this.page.locator('.picker').waitFor({ state: 'detached' });
  }

  // ------------------------------------------------------------------- the table

  row(name: string): Locator {
    return this.page.locator('[role="row"][data-row]').filter({ hasText: name });
  }
  cell(name: string, field: string): Locator {
    return this.row(name).locator(`[data-field="${field}"]`);
  }
  /** New rows, one after the other, as they are typed. */
  async typeRows(type: string, titles: readonly string[]): Promise<void> {
    await this.button(`New ${type}`).click();
    for (const title of titles) {
      const field = this.page.locator('[data-row="new"] input');
      await poll(() => field.inputValue()).toBe('');
      await field.fill(title);
      await field.press('Enter');
      await this.row(title).waitFor();
    }
    await this.endNewRow();
  }
  async endNewRow(): Promise<void> {
    await this.escape(this.page.locator('[data-row="new"] input'), 'detached');
  }
  /** Adds columns to the view that is shown. */
  async showColumns(...names: readonly string[]): Promise<void> {
    await this.button('Columns').click();
    for (const name of names) await this.page.getByRole('checkbox', { name, exact: true }).click();
    await this.escape(this.page.locator('.popover'), 'detached');
    for (const name of names) {
      await this.page
        .getByRole('columnheader', { name, exact: true })
        .waitFor({ state: 'attached' });
    }
  }
  /** Writes into a cell with the keys. An option of a list is given by its name. */
  async write(name: string, field: string, value: string, kind: 'text' | 'option' | 'markdown') {
    const cell = this.cell(name, field);
    await cell.click();
    await this.press('Enter');
    if (kind === 'option') await this.choose(value);
    else if (kind === 'text') {
      await cell.locator('input').fill(value);
      await this.press('Enter');
    } else {
      await cell.getByRole('textbox').click();
      await this.typeText(value);
      await this.press('Main+Enter');
    }
    await this.page.locator('.table__cell--editing').waitFor({ state: 'detached' });
  }
  /** Into the editor that has the focus. */
  async typeText(text: string): Promise<void> {
    for (const [index, line] of text.split('\n').entries()) {
      if (index > 0) await this.press('Enter');
      await this.page.keyboard.insertText(line);
    }
  }

  // --------------------------------------------------------------- the inspector

  get inspector(): Locator {
    return this.page.locator('[data-zone="inspector"]');
  }
  /** Waits until the inspector shows it. */
  async shows(key: string): Promise<void> {
    await this.inspector.locator('.insp-head .key').getByText(key, { exact: true }).waitFor();
  }
  async selectRow(key: string): Promise<void> {
    await this.cell(key, 'key').click();
    await this.shows(key);
  }
  /** With the main key held, as many as wanted. */
  async selectRows(keys: readonly string[]): Promise<void> {
    for (const [index, key] of keys.entries()) {
      await this.cell(key, 'key').click(index === 0 ? {} : { modifiers: [this.main] });
    }
    if (keys.length > 1) {
      await this.inspector.getByText(`${String(keys.length)} elements selected`).waitFor();
    }
  }
  property(field: string, within: Locator = this.inspector): Locator {
    return within.locator(`.prop[data-field="${field}"]`);
  }
  async fill(row: Locator, value: string): Promise<void> {
    await row.locator('.prop__value').click();
    await row.locator('input').fill(value);
    await this.press('Enter');
    await row.locator('.prop__value--editing').waitFor({ state: 'detached' });
  }
  async choosesIn(row: Locator, ...options: readonly string[]): Promise<void> {
    await row.locator('.prop__value').click();
    for (const option of options) await this.choose(option);
    // A list of which only one can be chosen closes by itself.
    const several = this.page.locator('[role="listbox"][aria-multiselectable="true"]');
    if ((await several.count()) > 0) await this.press('Enter');
    await row.locator('.prop__value--editing').waitFor({ state: 'detached' });
  }
  /** One without any entry is closed at first. */
  async openSection(title: string): Promise<void> {
    const head = this.inspector.getByRole('button', { name: new RegExp(`^${title}`) }).first();
    if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click();
    await poll(() => head.getAttribute('aria-expanded')).toBe('true');
  }
  /** The links with this reading, in the section "Links". */
  group(reading: string): Locator {
    return this.inspector.getByRole('group', { name: reading, exact: true });
  }
  /** With the plus of the group. Gives the row of the link. */
  async addLink(reading: string, key: string): Promise<Locator> {
    await this.openSection('Links');
    const row = this.group(reading).locator('.link-row').filter({ hasText: key });
    if ((await row.count()) === 0) {
      await this.button('Add link', this.group(reading)).click();
      await this.pick(key);
      await row.waitFor();
    }
    return row;
  }
  /** "Link to" for what is selected: first the relation, then the object. */
  async linkTo(relation: string, key: string): Promise<void> {
    await this.press('Main+l');
    await this.fromMenu(relation);
    await this.pick(key);
  }

  // ------------------------------------------------------------------- the graph

  box(key: string): Locator {
    return this.page.locator(`.react-flow__node[aria-label^="${key} "]`);
  }
  /**
   * With the keys. The space bar adds to what is selected, or takes away from
   * it, so it is only pressed when nothing is selected.
   */
  async selectBox(key: string): Promise<void> {
    if (await this.#isOnlySelected(key)) return;
    await this.box(key).focus();
    // It tells of what the graph does not show as well, such as a requirement.
    await this.escape(this.inspector.getByText('Nothing selected', { exact: true }), 'visible');
    await poll(() => this.page.locator('.react-flow__node.selected').count()).toBe(0);
    await this.box(key).focus();
    await this.press('Space');
    try {
      await poll(() => this.#isOnlySelected(key)).toBe(true);
    } catch (cause) {
      throw new Error(`${String(cause)}\n${await this.#onceMore(key)}`, { cause });
    }
  }
  async #isOnlySelected(key: string): Promise<boolean> {
    const boxes = await this.page.locator('.react-flow__node.selected').count();
    const heads = await this.inspector.locator('.insp-head .key').allInnerTexts();
    return boxes === 1 && heads.length === 1 && heads[0] === key;
  }
  /** For the message: whether only this one press was lost. It is a failure all the same. */
  async #onceMore(key: string): Promise<string> {
    const seen = await this.page.evaluate(describeWindow);
    await this.press('Escape');
    await this.box(key).focus();
    await this.press('Space');
    const head = this.inspector.locator('.insp-head .key').getByText(key, { exact: true });
    const isSelected = await head.waitFor({ timeout: 2000 }).then(
      () => true,
      () => false,
    );
    return `At that moment: ${seen}\nOnce more, the space bar ${isSelected ? 'selects' : 'does not select'} it.`;
  }
  async zoomToFit(): Promise<void> {
    await this.button('Zoom to fit').click();
    // Its tooltip would take the next Escape for itself.
    await this.page.mouse.move(0, 0);
    await this.still(this.box('EL-001'));
  }
  /** The title of a new box or line, right where it stands. */
  async nameIt(title: string): Promise<void> {
    const field = this.page.locator('.g-name__input');
    await field.fill(title);
    await field.press('Enter');
    await field.waitFor({ state: 'detached' });
  }
  /** Waits until it no longer moves: the canvas glides to where it is told to be. */
  async still(place: Locator): Promise<void> {
    await place.evaluate(async (element) => {
      const where = () => {
        const { x, y, width } = element.getBoundingClientRect();
        return [x, y, width].join(' ');
      };
      let [before, same] = [where(), 0];
      while (same < 10) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const now = where();
        same = now === before ? same + 1 : 0;
        before = now;
      }
    });
  }
  async middle(place: Locator): Promise<Place> {
    const found = await place.boundingBox();
    if (!found) throw new Error('Nothing to measure');
    return { x: found.x + found.width / 2, y: found.y + found.height / 2 };
  }
  /** As a hand does it: a pull begins only with the second small step, so big ones would fall short. */
  async pull(from: Place, to: Place): Promise<void> {
    const { mouse } = this.page;
    await mouse.move(from.x, from.y);
    await mouse.down();
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 4);
    await mouse.move(to.x, to.y, { steps });
    await mouse.up();
  }
}
