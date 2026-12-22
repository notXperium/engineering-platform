// Projects and settings at the showcase (AP7b: P9, P13, point 7): pictures in
// light and dark next to the sketches docs/skizzen/v0.1a/02a to 02c, sizes
// against the design tokens, and real keys. With the stand-in service.

import type { ProjectFiles } from '@platform/core/model';
import { loadBrokenProject, loadSampleProject, type StandInProject } from '@platform/testing';
import { tokens } from '@platform/ui/tokens';
import { afterEach, describe, expect, it } from 'vitest';
import { GraphBench } from './graph-bench.ts';
import { openShowcase, type Showcase, type ShowcaseOptions } from './showcase/open-showcase.ts';

/** Waits like the other steps do. By itself, `expect.poll` gives up after one second. */
const poll = <T>(read: () => T, options?: { readonly timeout: number }) =>
  expect.poll(read, { timeout: 20_000, ...options });

/** The sample project under another name, as another project with this many elements. */
function another(title: string, end: string, elements: number): ProjectFiles {
  const files = loadSampleProject();
  const text = files['project.json'] ?? '';
  const { id } = JSON.parse(text) as { readonly id: string };
  const lines = (files['data/elements.jsonl'] ?? '').split('\n').slice(0, elements);
  return {
    'project.json': text
      .replace(id, id.slice(0, id.length - end.length) + end)
      .replace('"title": "Tangara"', `"title": "${title}"`),
    'schema.json': files['schema.json'] ?? '',
    'data/elements.jsonl': `${lines.join('\n')}\n`,
  };
}
const backup = (time: string, reason: 'daily' | 'migration' | 'restore', files: ProjectFiles) => ({
  id: `${time}-${reason}`,
  time,
  reason,
  files,
});
const tangara: StandInProject = {
  files: loadSampleProject(),
  lastOpened: '2026-12-21T14:05:00Z',
  backups: [
    backup('2026-12-21T09:12:00Z', 'daily', loadSampleProject()),
    backup('2026-12-20T08:47:00Z', 'daily', another('Tangara', '', 30)),
    backup('2026-12-18T16:30:00Z', 'migration', another('Tangara', '', 21)),
  ],
};
const cyberdeck: StandInProject = {
  files: another('Cyberdeck', 'ZZ1', 23),
  lastOpened: '2026-12-12T20:31:00Z',
};
const weather: StandInProject = {
  files: loadBrokenProject('project-not-json'),
  folder: 'weather-station-000000',
  lastOpened: '2026-11-30T18:02:00Z',
  backups: [backup('2026-11-30T18:02:00Z', 'daily', loadBrokenProject('unknown-field'))],
};
const projects = [cyberdeck, weather, tangara];

let showcase: Showcase;
const open = async (options: ShowcaseOptions) => {
  showcase = await openShowcase(options);
  return showcase.page;
};
afterEach(async () => {
  expect(showcase.complaints).toEqual([]);
  await showcase.close();
});

const both = async (name: string) => {
  await showcase.setTheme('light');
  await showcase.picture(`${name}-light`);
  await showcase.setTheme('dark');
  await showcase.picture(`${name}-dark`);
  await showcase.setTheme('light');
};
const button = (name: string) => showcase.page.getByRole('button', { name, exact: true });
const row = (name: string) => showcase.page.getByRole('row').filter({ hasText: name });
const dialog = (name: string) => showcase.page.getByRole('dialog', { name });
/** Has the window do something that a menu would. */
const run = (action: string) =>
  showcase.page.evaluate((id) => {
    const { app } = globalThis as unknown as { app: { actions: { run(id: string): boolean } } };
    return app.actions.run(id);
  }, action);
const box = async (selector: string) => {
  const found = await showcase.page.locator(selector).first().boundingBox();
  if (!found) throw new Error(`Nothing to see: ${selector}`);
  return found;
};
const focused = () =>
  showcase.page.evaluate(() => {
    const element = document.activeElement;
    return element?.getAttribute('aria-label') ?? element?.textContent ?? '';
  });

describe('the list of projects (sketch 2a)', () => {
  it('looks like the sketch, and keeps to the sizes of the design', async () => {
    const page = await open({ view: 'start', projects });
    await row('Tangara').waitFor();
    await row('Cyberdeck').hover();
    await both('projects');

    const space = tokens['space.6'];
    const table = await box('[role="grid"]');
    expect([table.x, table.width]).toEqual([space, 1440 - 2 * space]);
    const title = await box('.page__title');
    expect(title.x).toBe(space);
    const [first, ...others] = await page.getByRole('row').all();
    expect((await first?.boundingBox())?.height).toBe(tokens['size.table.header-height']);
    for (const one of others) {
      expect((await one.boundingBox())?.height).toBe(tokens['size.table.row-height']);
    }
    // In the row of a project that does not open: sign and word in the place of
    // the number, and the offer at the right end, as in the sketch.
    const objects = await page.getByRole('columnheader').nth(2).boundingBox();
    const status = await box('.project-problem .status');
    expect(status.x).toBe((objects?.x ?? 0) + tokens['space.4']);
    const offer = await row('weather-station').getByRole('button').last().boundingBox();
    expect((offer?.x ?? 0) + (offer?.width ?? 0)).toBe(table.x + table.width - tokens['space.4']);
    // The head stands where it stood, whichever row is under the pointer.
    expect(await page.getByRole('grid').evaluate((one) => one.scrollWidth - one.clientWidth)).toBe(
      0,
    );
  });

  it('fits into the smallest window', async () => {
    const page = await open({ view: 'start', projects, size: { width: 1024, height: 640 } });
    await row('weather-station').hover();
    await showcase.picture('projects-smallest');
    expect(await page.getByRole('grid').evaluate((one) => one.scrollWidth - one.clientWidth)).toBe(
      0,
    );
    const offer = await row('weather-station').getByRole('button').last().boundingBox();
    expect((offer?.x ?? 0) + (offer?.width ?? 0)).toBeLessThanOrEqual(1024 - tokens['space.6']);
  });

  it('is an empty state while there is none', async () => {
    const page = await open({ view: 'start', projects: [] });
    await page.getByText('No projects yet').waitFor();
    await both('projects-empty');
    expect(await button('Create project').count()).toBe(1);
  });

  it('is a tab like every view while a project is open', async () => {
    const page = await open({ projects: [tangara, cyberdeck] });
    await page.getByRole('navigation').getByRole('button', { name: 'Projects' }).click();
    await row('Cyberdeck').waitFor();
    await showcase.picture('projects-in-tab');
    expect(await page.getByRole('tab', { selected: true }).textContent()).toBe('Projects');
  });
});

describe('dialogs about projects', () => {
  it('look like the sketch 2b and the pattern', async () => {
    const page = await open({ view: 'start', projects });
    await button('Create project').click();
    const create = dialog('Create project');
    await create.getByRole('textbox', { name: 'Name' }).fill('Tangara 2');
    await both('projects-create');
    expect((await create.boundingBox())?.width).toBe(tokens['size.dialog.width-md']);
    await page.keyboard.press('Escape');
    await create.waitFor({ state: 'hidden' });

    const pick = async (entry: string) => {
      await row('Tangara').click();
      await row('Tangara').getByRole('button', { name: 'More actions' }).click();
      await page.getByRole('menuitem', { name: entry }).click();
    };
    await pick('Restore backup');
    await dialog('Restore a backup').waitFor();
    await both('projects-restore');
    expect((await dialog('Restore a backup').boundingBox())?.width).toBe(
      tokens['size.dialog.width-sm'],
    );
    await page.keyboard.press('Escape');
    await dialog('Restore a backup').waitFor({ state: 'hidden' });
    await pick('Remove project');
    await dialog('Remove “Tangara” from the list?').waitFor();
    await both('projects-remove');
  });

  it('ask and tell while a project is open', async () => {
    const page = await open({ projects: [tangara] });
    await run('help.save-diagnostics');
    await dialog('Save diagnostics file').waitFor();
    await both('projects-diagnostics');
    await page.keyboard.press('Escape');
    await dialog('Save diagnostics file').waitFor({ state: 'hidden' });

    const { service } = showcase;
    const sessionId = await page.evaluate(() => {
      const { app } = globalThis as unknown as {
        app: { store: { getState(): { session: { sessionId: string } } } };
      };
      return app.store.getState().session.sessionId;
    });
    const error = { code: 'internal', message: { key: 'error.store.disk-failed' } } as const;
    service.send('session.saveFailed', { sessionId, error });
    await page.locator('.banner').waitFor();
    service.failNext('projects.close', {
      code: 'conflict',
      message: { key: 'error.conflict.unsaved-changes' },
    });
    await run('project.close');
    await dialog('Close without saving?').waitFor();
    await both('projects-unsaved');
    // As long as it is asked, the window does not let the application end.
    await page.keyboard.press('Enter');
    await dialog('Close without saving?').waitFor({ state: 'hidden' });
  });

  it('tell that a project needs a newer version', async () => {
    const page = await open({
      view: 'start',
      projects: [{ files: loadBrokenProject('newer-format') }],
    });
    await row('Broken sample').dblclick();
    await dialog('This project needs a newer version').waitFor();
    await both('projects-newer');
    await page.keyboard.press('Enter');
    await dialog('This project needs a newer version').waitFor({ state: 'hidden' });
  });
});

describe('the settings (sketch 2c)', () => {
  it('of the project look like the sketch, and keep to the sizes of the design', async () => {
    const page = await open({ projects: [tangara] });
    // With the pointer, as the first thing at all: no ring shows (docs/design.md, 14.1).
    await button('Tangara').click();
    await page.getByRole('menuitem', { name: 'Project settings' }).click();
    await page.getByRole('switch', { name: 'Requirements' }).waitFor();
    const focus = await page
      .locator('.workspace__view')
      .evaluate((one) => [one === document.activeElement, one.matches(':focus-visible')]);
    expect(focus).toEqual([true, false]);
    await both('project-settings');

    const view = await box('.workspace__view');
    const space = tokens['space.6'];
    const sections = await page.locator('.settings__section').all();
    for (const section of sections) {
      const place = await section.boundingBox();
      expect([place?.x, place?.width]).toEqual([view.x + space, tokens['size.form.max-width']]);
    }
    const first = await box('.settings__section');
    expect(first.y).toBe(view.y + space);
    const [name, description] = await page.locator('.settings__row .field').all();
    expect((await name?.boundingBox())?.height).toBe(tokens['size.control.md']);
    expect((await description?.boundingBox())?.height).toBeGreaterThanOrEqual(
      tokens['size.field.min-height-multiline'],
    );
    // The controls stand in one line below each other.
    const places = await page
      .locator('.settings__control')
      .evaluateAll((all) => all.map((one) => one.getBoundingClientRect().x));
    expect(new Set(places).size).toBe(1);
    const label = await box('.settings__label');
    expect(label.height).toBe(tokens['size.row.md']);
    const track = await box('.switch__track');
    expect([track.width, track.height]).toEqual([
      tokens['size.switch.width'],
      tokens['size.switch.height'],
    ]);
    // The name of a switch is there for screen readers only.
    expect(await page.locator('.settings__switch label').first().boundingBox()).toMatchObject({
      width: 1,
      height: 1,
    });
  });

  it('of the application change the look at once', async () => {
    const page = await open({ view: 'start', projects });
    await row('Tangara').click();
    await run('app.settings');
    await page.getByRole('combobox', { name: 'Theme' }).waitFor();
    await both('settings');
    await page.getByRole('combobox', { name: 'Theme' }).click();
    await page.getByRole('option', { name: 'Dark' }).click();
    await poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(
      true,
    );
  });

  it('hide a module everywhere and bring it back (point 7)', async () => {
    const page = await open({ projects: [tangara] });
    const area = page.getByRole('navigation').getByRole('button', { name: 'Engineering' });
    await area.click();
    await page.getByRole('row').nth(3).waitFor();
    const count = await page.getByRole('row').count();
    await run('project.settings');
    await page.getByRole('switch', { name: 'Requirements' }).click();
    await area.waitFor({ state: 'detached' });
    expect(await page.getByRole('tab', { name: 'Requirements' }).count()).toBe(0);
    await page.getByRole('switch', { name: 'Requirements' }).click();
    await area.click();
    await poll(() => page.getByRole('row').count()).toBe(count);
  });
});

describe('the system graph (AP10) and a project that is changed or left', () => {
  const start = async () => {
    await open({ projects: [tangara] });
    const bench = new GraphBench(showcase);
    await bench.box('EL-001').waitFor();
    await bench.settled();
    return bench;
  };
  const closeWithMenu = async () => {
    await button('Tangara').click();
    await showcase.page.getByRole('menuitem', { name: 'Close project' }).click();
  };

  it('has neither the layer nor the objects of a hidden module, until it is back (point 7)', async () => {
    const bench = await start();
    const { page } = bench;
    const layer = page.locator('.g-header').getByRole('button', { name: 'Requirements' });
    const requirements = page.locator('.react-flow__node[aria-label^="REQ-"]');
    await layer.click();
    await requirements.first().waitFor();
    await bench.settled();
    const count = await requirements.count();
    const all = await page.locator('.react-flow__node').count();
    const turn = async () => {
      await run('project.settings');
      await page.getByRole('switch', { name: 'Requirements' }).click();
      await page.getByRole('tab', { name: 'System graph' }).click();
      await bench.box('EL-001').waitFor();
      await bench.settled();
    };
    await turn();
    expect([await layer.count(), await requirements.count()]).toEqual([0, 0]);
    // Only they are gone.
    expect(await page.locator('.react-flow__node').count()).toBe(all - count);
    await turn();
    await poll(() => requirements.count()).toBe(count);
    expect(await page.locator('.react-flow__node').count()).toBe(all);
  });

  it('keeps the project open if the title of a box is refused, and saves one that fits', async () => {
    const bench = await start();
    const { page } = bench;
    const edit = async (title: string) => {
      await bench.box('EL-002').focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('F2');
      await page.locator('.g-name__input').fill(title);
    };
    await edit('x'.repeat(201));
    await closeWithMenu();
    await page.locator('.g-name__error').waitFor();
    const input = page.locator('.g-name__input');
    await poll(() => input.evaluate((one) => one === document.activeElement)).toBe(true);
    expect(await input.getAttribute('data-refused-input')).toBe('');
    await page.keyboard.press('Escape');
    await edit('Main circuit board');
    await run('project.close');
    await row('Tangara').dblclick();
    await page.locator('.react-flow__node[aria-label="EL-002 Main circuit board"]').waitFor();
  });

  it('does the same for the name of a view', async () => {
    const { page } = await start();
    await page.locator('button.g-header__view').click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    const input = page.locator('.g-header__view input');
    await input.fill('x'.repeat(201));
    await run('project.close');
    await poll(() => input.getAttribute('data-refused-input')).toBe('');
    await poll(() => input.evaluate((one) => one === document.activeElement)).toBe(true);
    await page.keyboard.press('Escape');
    await closeWithMenu();
    await row('Tangara').waitFor();
  });
});

describe('with the keyboard alone (P13)', () => {
  it('a project is created, left, found and opened again', async () => {
    const page = await open({ view: 'start', projects: [tangara] });
    await row('Tangara').waitFor();
    const { keyboard } = page;
    // Top bar, then the list.
    await keyboard.press('F6');
    await keyboard.press('F6');
    expect(await focused()).toContain('Create project');
    await keyboard.press('Enter');
    const form = dialog('Create project');
    await form.waitFor();
    await keyboard.type('Keys only');
    // The focus stays inside, all the way round.
    for (let count = 0; count < 8; count++) {
      await keyboard.press('Tab');
      expect(await form.evaluate((one) => one.contains(document.activeElement))).toBe(true);
    }
    // The tooltip of the cross fades out; until then, Escape would mean it.
    await poll(() => page.locator('.tooltip').count()).toBe(0);
    await keyboard.press('Escape');
    await form.waitFor({ state: 'hidden' });
    expect(await focused()).toContain('Create project');
    await keyboard.press('Enter');
    await keyboard.type('Keys only');
    await keyboard.press('ControlOrMeta+Enter');
    await button('Keys only').waitFor();
    // The keys work in the view at once.
    await poll(() =>
      page.evaluate(() =>
        document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'),
      ),
    ).toBe('workspace');

    await button('Keys only').focus();
    await keyboard.press('Enter');
    await page.getByRole('menuitem', { name: 'Close project' }).waitFor();
    await keyboard.press('End');
    await poll(focused).toBe('Close project');
    await keyboard.press('Enter');
    await row('Keys only').waitFor();
    await page.getByRole('grid').focus();
    // The clock of the stand-in service stands still, so the new one is the last.
    await keyboard.press('ArrowDown');
    await keyboard.press('ArrowDown');
    // From the row to its actions.
    await keyboard.press('Tab');
    expect(await focused()).toBe('Open');
    await keyboard.press('Tab');
    await keyboard.press('Enter');
    await page.getByRole('menuitem', { name: 'Remove project' }).waitFor();
    await keyboard.press('Escape');
    await poll(focused).toBe('More actions');
    await page.getByRole('grid').focus();
    await keyboard.press('Enter');
    await button('Keys only').waitFor();
  });
});

describe('what is typed in a table while the project is closed (point 12)', () => {
  /** Opens the first requirement in its cell and types. */
  const type = async (text: string) => {
    const { page } = showcase;
    await page.getByRole('navigation').getByRole('button', { name: 'Engineering' }).click();
    const cell = page.locator('[data-row]').first().getByRole('gridcell').nth(1);
    await cell.dblclick();
    await page.getByRole('textbox', { name: 'Title' }).fill(text);
  };
  const close = async () => {
    await button('Tangara').click();
    await showcase.page.getByRole('menuitem', { name: 'Close project' }).click();
  };

  it('is saved, with the menu and with the keys', async () => {
    const page = await open({ projects: [tangara] });
    await type('Typed before closing');
    await close();
    await row('Tangara').dblclick();
    await page.locator('[data-row]').filter({ hasText: 'Typed before closing' }).waitFor();
    // Without leaving the field at all: the action comes from the menu of the system.
    await type('Typed at the last moment');
    await run('project.close');
    await row('Tangara').dblclick();
    await page.locator('[data-row]').filter({ hasText: 'Typed at the last moment' }).waitFor();
  });

  it('keeps the project open if it is refused, and says why at the field', async () => {
    const page = await open({ projects: [tangara] });
    await type('x'.repeat(201));
    await close();
    await page.getByText('Use 200 characters or fewer.').first().waitFor();
    const field = page.getByRole('textbox', { name: 'Title' });
    await poll(() => field.evaluate((one) => one === document.activeElement)).toBe(true);
    await showcase.picture('projects-refused-on-closing');
    await page.keyboard.press('Escape');
    await close();
    await row('Tangara').waitFor();
  });
});
