// Projects through the window of the built application, with the real service
// and real files (AP7b: P10, P12, points 5, 6 and 8). Everything is done as the
// user does it; only the dialogs of the system are answered by the test. The
// data folder is one of the test.

import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { RETRY_AFTER_MS } from '@platform/host';
import { defaultPhaseIds } from '@platform/module-kernel/model';
import { describeOn } from '@platform/testing/systems';
import { phaseTexts } from '@platform/texts';
import { unzipSync } from 'fflate';
import type { ElectronApplication, Page } from 'playwright';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { launchApp } from './launch.ts';

/** So long a step may take at most. */
const LONGEST_STEP_MS = 20_000;
/** Waits like the other steps do. By itself, `expect.poll` gives up after one second. */
const poll = <T>(read: () => T, options?: { readonly timeout: number }) =>
  expect.poll(read, { timeout: LONGEST_STEP_MS, ...options });

let userData: string;
let app: ElectronApplication | undefined;
let page: Page;

/** Starts the application with the same data as before. */
async function start(): Promise<void> {
  app = await launchApp({ userData });
  page = await app.firstWindow();
  page.setDefaultTimeout(20_000);
  await page.locator('[data-state="ready"]').waitFor();
  // The screen of a test computer can be smaller than the window.
  await page.setViewportSize({ width: 1440, height: 900 });
}
const running = () => {
  if (!app) throw new Error('The application is not running');
  return app;
};
/** The way of the menu and of the shortcut of the system; it does not wait. */
const quit = () =>
  running().evaluate(({ app: electron }) => {
    // After the answer to this call.
    setTimeout(() => {
      electron.quit();
    });
  });
const ended = async () => {
  const child = running().process();
  await poll(() => child.exitCode ?? child.signalCode, { timeout: 30_000 }).not.toBeNull();
  app = undefined;
};

beforeEach(() => {
  userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'projects-test-'));
});
afterEach(async () => {
  // What a failed test leaves behind may not let itself be ended.
  await app
    ?.evaluate(({ app: electron }) => {
      electron.exit(0);
    })
    .catch(() => undefined);
  await app?.close().catch(() => undefined);
  app = undefined;
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true });
const row = (name: string) => page.getByRole('row').filter({ hasText: name });
const dialog = (name: string) => page.getByRole('dialog', { name });
/** The text is there a second time for screen readers. */
const toast = (text: string | RegExp) => page.locator('.toast').filter({ hasText: text });
const projectMenu = async (name: string, entry: string) => {
  await button(name).click();
  await page.getByRole('menuitem', { name: entry }).click();
};
const fromRow = async (name: string, entry: string) => {
  await row(name).click();
  await row(name).getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('menuitem', { name: entry }).click();
};
async function create(name: string): Promise<void> {
  await button('Create project').click();
  const form = dialog('Create project');
  await form.getByRole('textbox', { name: 'Name' }).fill(name);
  await form.getByRole('button', { name: 'Create project' }).click();
  await button(name).waitFor();
}
const projectFolder = () => {
  const projects = path.join(userData, 'projects');
  const [folder = ''] = readdirSync(projects);
  return path.join(projects, folder, '.platform');
};
const projectFile = () => path.join(projectFolder(), 'project.json');
const readProject = () =>
  JSON.parse(readFileSync(projectFile(), 'utf8')) as {
    readonly title: string;
    readonly phases: readonly { readonly id: string; readonly title: string }[];
    readonly modules?: { readonly hidden?: readonly string[] };
  };

/** So many tries in a row have to fail until the service waits longest before its next own one. */
const FAILURES_TO_LONGEST_PAUSE = RETRY_AFTER_MS.length;
const LONGEST_PAUSE_MS = Math.max(...RETRY_AFTER_MS);
/**
 * What the log of the service says about the way to the disk: how often the
 * damaged file could not be read, whoever wanted it, and how each request of the
 * window to save has ended.
 */
const attempts = () => {
  const lines = readFileSync(path.join(userData, 'logs', 'service.log'), 'utf8')
    .split('\n')
    // The last line may still be on its way.
    .slice(0, -1)
    .map(
      (line) =>
        JSON.parse(line) as {
          readonly event: string;
          readonly method?: string;
          readonly outcome?: string;
        },
    );
  return {
    failed: lines.filter(({ event, outcome }) => event === 'reload' && outcome !== 'ok').length,
    asked: lines.flatMap(({ method, outcome }) =>
      method === 'session.save' && outcome !== undefined ? [outcome] : [],
    ),
  };
};

it('a project is created, closed, found again after a new start, renamed, and a module hidden', async () => {
  await start();
  await page.getByText('No projects yet').waitFor();
  await create('Player');
  await page.getByRole('navigation').getByRole('button', { name: 'Engineering' }).waitFor();
  const { phases } = readProject();
  expect(phases.map(({ id }) => id)).toEqual(defaultPhaseIds);
  expect(phases.map(({ title }) => title)).toEqual(Object.values(phaseTexts));

  await projectMenu('Player', 'Close project');
  await row('Player').waitFor();
  expect(await row('Player').textContent()).toMatch(/^Player\d{4}-\d\d-\d\d \d\d:\d\d2/);
  await quit();
  await ended();

  await start();
  await row('Player').dblclick();
  await projectMenu('Player', 'Project settings');
  await page.getByRole('textbox', { name: 'Name' }).fill('Music player');
  await page.keyboard.press('Enter');
  await button('Music player').waitFor();
  await page.getByRole('switch', { name: 'Requirements' }).click();
  await poll(() =>
    page.getByRole('navigation').getByRole('button', { name: 'Engineering' }).count(),
  ).toBe(0);
  await quit();
  await ended();
  expect(readProject()).toMatchObject({
    title: 'Music player',
    modules: { hidden: ['requirements'] },
  });

  // And back again: nothing was deleted.
  await start();
  await row('Music player').dblclick();
  await page.getByRole('tab', { name: 'Project settings' }).click();
  await page.getByRole('switch', { name: 'Requirements' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'Engineering' }).waitFor();
});

it('a project that does not open gets its backup back, and can go to the trash', async () => {
  await start();
  await create('Player');
  await quit();
  await ended();
  writeFileSync(projectFile(), '{ damaged');

  await start();
  await page.getByText('The project file is not valid JSON.').waitFor();
  await button('Restore backup').click();
  await dialog('Restore a backup').getByRole('button', { name: 'Restore backup' }).click();
  await toast(/Backup from \d{4}-\d\d-\d\d restored\./).waitFor();
  await row('Player').dblclick();
  await button('Player').waitFor();
  expect(readProject().title).toBe('Player');

  // Refused while it is open; and it stays where it is.
  await projectMenu('Player', 'Switch project');
  await fromRow('Player', 'Remove project');
  const question = dialog('Remove “Player” from the list?');
  await question.getByRole('button', { name: 'Remove project' }).click();
  await toast('Can’t remove “Player”: the project is open.').waitFor();

  await running().evaluate(({ shell }) => {
    const places: string[] = [];
    (globalThis as { places?: string[] }).places = places;
    // Records the calls instead of touching the desktop of this computer.
    shell.trashItem = (item) => {
      places.push(item);
      return Promise.resolve();
    };
    shell.showItemInFolder = (item) => {
      places.push(item);
    };
  });
  await projectMenu('Player', 'Close project');
  // The list in the tab of the project has the same row, and goes away with it.
  await page.getByRole('navigation').waitFor({ state: 'detached' });
  await fromRow(
    'Player',
    process.platform === 'darwin' ? 'Show in Finder' : 'Show in File Explorer',
  );
  await fromRow('Player', 'Remove project');
  await question.getByRole('radio', { name: /^Move the project files to the/ }).click();
  await question.getByRole('button', { name: 'Remove project' }).click();
  await question.waitFor({ state: 'hidden' });
  const folder = path.dirname(projectFolder());
  await poll(() => running().evaluate(() => (globalThis as { places?: string[] }).places)).toEqual([
    folder,
    folder,
  ]);

  // Only taken off the list, the files stay.
  await fromRow('Player', 'Remove project');
  await question.getByRole('button', { name: 'Remove project' }).click();
  await page.getByText('No projects yet').waitFor();
  expect(existsSync(projectFile())).toBe(true);
});

it('the diagnostics file has no content of the project unless the box is ticked', async () => {
  await start();
  await create('Secret player');
  const place = path.join(userData, 'diagnostics.zip');
  await running().evaluate(({ dialog: system }, filePath) => {
    system.showSaveDialog = () => Promise.resolve({ canceled: false, filePath });
  }, place);
  const save = async (isTicked: boolean) => {
    rmSync(place, { force: true });
    // No key reaches the window while a dialog lies over it, also while it fades out.
    await page.locator('.scrim').waitFor({ state: 'detached' });
    // The menu of the system on a Mac, the one behind the button elsewhere: the same action.
    if (process.platform === 'darwin') {
      await running().evaluate(({ Menu }) => {
        Menu.getApplicationMenu()
          ?.items.flatMap((menu) => menu.submenu?.items ?? [])
          .find(({ label }) => label === 'Save diagnostics file')
          ?.click();
      });
    } else {
      await page.keyboard.press('F10');
      await page.getByRole('menuitem', { name: 'Help' }).click();
      await page.getByRole('menuitem', { name: 'Save diagnostics file' }).click();
    }
    const form = dialog('Save diagnostics file');
    if (isTicked) await form.getByRole('checkbox', { name: 'Include the project content' }).click();
    await form.getByRole('button', { name: 'Save diagnostics file' }).click();
    const saved = toast('Diagnostics file saved.');
    await saved.waitFor();
    await poll(() => existsSync(place)).toBe(true);
    await saved.getByRole('button').click();
    await saved.waitFor({ state: 'hidden' });
    const files = unzipSync(readFileSync(place));
    const text = Object.values(files).map((file) => new TextDecoder().decode(file));
    return { names: Object.keys(files), text: text.join('\n') };
  };
  const without = await save(false);
  expect(without.names.filter((name) => name.startsWith('project/'))).toEqual([]);
  expect(without.names).toContain('versions.json');
  for (const secret of ['Secret player', userData, homedir()]) {
    expect(without.text).not.toContain(JSON.stringify(secret).slice(1, -1));
  }
  const withContent = await save(true);
  expect(withContent.names).toContain('project/.platform/project.json');
  expect(withContent.names.filter((name) => name.includes('local/'))).toEqual([]);
  expect(withContent.text).toContain('Secret player');
});

describe('the end of the application', () => {
  it('takes along what is still being typed (point 12)', async () => {
    await start();
    await create('Player');
    await projectMenu('Player', 'Project settings');
    await page.getByRole('textbox', { name: 'Name' }).fill('Typed at the end');
    await quit();
    await ended();
    expect(readProject().title).toBe('Typed at the end');

    // From a cell of a table as well, and when the last window is closed.
    await start();
    await row('Typed at the end').dblclick();
    await page.getByRole('navigation').getByRole('button', { name: 'Engineering' }).click();
    await button('New requirement').click();
    await page.keyboard.type('Plays for ten hours');
    if (process.platform === 'darwin') await quit();
    else {
      await running().evaluate(({ BrowserWindow }) => {
        setTimeout(() => {
          BrowserWindow.getAllWindows()[0]?.close();
        });
      });
    }
    await ended();
    const requirements = readFileSync(
      path.join(projectFolder(), 'data', 'requirements.jsonl'),
      'utf8',
    );
    expect(requirements).toContain('Plays for ten hours');
  });

  it('is not held back by an open palette, and takes along what was typed before', async () => {
    await start();
    await create('Player');
    await projectMenu('Player', 'Project settings');
    await page.getByRole('textbox', { name: 'Name' }).fill('Typed before the palette');
    // The field in the top bar opens it on every system.
    await page.locator('.command-field').click();
    await dialog('Search or run a command').getByRole('combobox').fill('Elements');
    await quit();
    await ended();
    expect(readProject().title).toBe('Typed before the palette');
  });

  it('an element begun with its shortcut is kept by a new window and at the end', async () => {
    await start();
    await create('Player');
    const elements = () =>
      readFileSync(path.join(projectFolder(), 'data', 'elements.jsonl'), 'utf8');
    /** From a view that has no table; the shortcut opens the one of the elements. */
    const begin = async (title: string) => {
      await projectMenu('Player', 'Project settings');
      await page.getByRole('switch', { name: 'Requirements' }).waitFor();
      await page.keyboard.press('ControlOrMeta+n');
      await page.locator('[data-row] input:focus').waitFor();
      await page.keyboard.type(title);
    };
    await begin('Begun before the window');
    // What the red button of a Mac asks before it closes the window, on every system.
    await running().evaluate(({ BrowserWindow }) => {
      const [window] = BrowserWindow.getAllWindows();
      window?.webContents.send('shell', { kind: 'end', target: 'window' });
    });
    await poll(elements).toContain('Begun before the window');
    await page.reload();
    await page.locator('[data-row]').getByText('Begun before the window').waitFor();
    await begin('Begun before the end');
    await quit();
    await ended();
    expect(elements()).toContain('Begun before the end');
  });

  it('does not wait for a window that hangs, and has everything written', async () => {
    await start();
    await create('Player');
    await projectMenu('Player', 'Project settings');
    await page.getByRole('textbox', { name: 'Name' }).fill('Before it hung');
    await page.keyboard.press('Enter');
    await button('Before it hung').waitFor();
    await page.evaluate(() => {
      setTimeout(() => {
        for (;;);
      });
    });
    await quit();
    await ended();
    expect(readProject().title).toBe('Before it hung');
  });

  it('a new window goes on with the project that is still open', async () => {
    await start();
    await create('Player');
    await projectMenu('Player', 'Project settings');
    await page.getByRole('switch', { name: 'Requirements' }).waitFor();
    // On a Mac this is what a window does that is opened again; elsewhere the
    // application ends with its window, and a page that is loaded anew has to do.
    await page.reload();
    await button('Player').waitFor();
    expect(await page.getByRole('tab', { selected: true }).textContent()).toBe('Project settings');
    await quit();
    await ended();
    // After a new start nothing is open, and the list stands there.
    await start();
    await row('Player').waitFor();
    expect(await button('Player').count()).toBe(0);
  });

  it('a note that was only begun is there again in a new window', async () => {
    await start();
    await create('Player');
    const navigation = page.getByRole('navigation');
    const chooseDevice = async () => {
      // Opens the area, whichever view was used last in it.
      await navigation.getByRole('button', { name: 'System', exact: true }).click();
      await navigation.getByRole('button', { name: 'Elements' }).click();
      await page.locator('[data-row]').getByText('EL-001').click();
    };
    const note = page.getByRole('textbox', { name: 'Write a note' });
    await chooseDevice();
    await page.getByRole('button', { name: /^Notes/ }).click();
    await button('Write a note').click();
    await note.click();
    await page.keyboard.type('Begun and not added');
    // What the red button of a Mac asks before it closes the window, on every system.
    await running().evaluate(({ BrowserWindow }) => {
      const [window] = BrowserWindow.getAllWindows();
      window?.webContents.send('shell', { kind: 'end', target: 'window' });
    });
    await poll(() => existsSync(path.join(projectFolder(), 'local', 'inspector-drafts.json'))).toBe(
      true,
    );
    await page.reload();
    await button('Player').waitFor();
    await chooseDevice();
    // A section without any entry always starts closed. The text stands in the field.
    await page.getByRole('button', { name: /^Notes/ }).click();
    await button('Begun and not added').click();
    expect(await note.textContent()).toContain('Begun and not added');
  });

  describeOn(['darwin'], 'on a Mac, where the application goes on without a window', () => {
    it('the red button asks nothing, and a new window has the project with everything', async () => {
      await start();
      await create('Player');
      await projectMenu('Player', 'Project settings');
      const whole = readFileSync(projectFile(), 'utf8');
      // Nothing can be written until the file is whole again.
      writeFileSync(projectFile(), '{ damaged');
      const name = () => page.getByRole('textbox', { name: 'Name' });
      await name().fill('Not on the disk');
      await page.keyboard.press('Enter');
      await page.locator('.banner').filter({ hasText: 'JSON' }).waitFor();
      await name().fill('Typed at the end');
      const closed = page.waitForEvent('close');
      await running().evaluate(({ BrowserWindow }) => {
        setTimeout(() => {
          BrowserWindow.getAllWindows()[0]?.close();
        });
      });
      await closed;
      const next = running().waitForEvent('window');
      await running().evaluate(({ app: electron }) => {
        electron.emit('activate', {}, false);
      });
      page = await next;
      await page.setViewportSize({ width: 1440, height: 900 });
      await button('Typed at the end').waitFor();
      await page.locator('.banner').filter({ hasText: 'JSON' }).waitFor();
      writeFileSync(projectFile(), whole);
      await quit();
      await ended();
      expect(readProject().title).toBe('Typed at the end');
    });
  });

  it('asks before changes are lost that cannot be written (P12)', async () => {
    await start();
    await create('Player');
    await projectMenu('Player', 'Project settings');
    // Another program damages the file: nothing can be written until it is whole again.
    const whole = readFileSync(projectFile(), 'utf8');
    writeFileSync(projectFile(), '{ damaged');
    const name = page.getByRole('textbox', { name: 'Name' });
    await name.fill('Not on the disk');
    await page.keyboard.press('Enter');
    const banner = page.locator('.banner');
    await banner.filter({ hasText: 'The project file is not valid JSON.' }).waitFor();

    const question = dialog('Close without saving?');
    const cancel = question.getByRole('button', { name: 'Cancel' }).last();
    await quit();
    await question.waitFor();
    expect(await question.textContent()).toContain('The last changes to “Not on the disk” could');
    await cancel.click();
    await question.waitFor({ state: 'hidden' });
    expect(await name.inputValue()).toBe('Not on the disk');

    // The same when only the project is closed.
    await projectMenu('Not on the disk', 'Close project');
    await question.waitFor();
    await cancel.click();
    await question.waitFor({ state: 'hidden' });

    // "Try again" while the file is damaged: it is tried, and stays as it was.
    const again = banner.getByRole('button', { name: 'Try again' });
    const { asked: before } = attempts();
    for (let count = 1; count <= FAILURES_TO_LONGEST_PAUSE; count++) {
      await again.click();
      await poll(() => attempts().asked.length).toBe(before.length + count);
      expect(attempts().asked.at(-1)).not.toBe('ok');
    }
    // The service tries by itself as well, after so many failures only after the longest
    // pause. Right after such a try, there is no other one for longer than anything waits
    // in here; otherwise this test would say nothing about the button.
    expect(LONGEST_PAUSE_MS).toBeGreaterThan(LONGEST_STEP_MS);
    const { failed } = attempts();
    await poll(() => attempts().failed, {
      timeout: LONGEST_PAUSE_MS + LONGEST_STEP_MS / 2,
    }).toBeGreaterThan(failed);
    // Once the file is whole, the button writes at once.
    writeFileSync(projectFile(), whole);
    await again.click();
    await poll(() => banner.filter({ hasText: 'JSON' }).count()).toBe(0);
    await poll(() => attempts().asked.at(-1)).toBe('ok');
    expect(attempts().asked).toHaveLength(before.length + FAILURES_TO_LONGEST_PAUSE + 1);
    expect(readProject().title).toBe('Not on the disk');

    // Given up: the application ends, and the file is as the other program left it.
    writeFileSync(projectFile(), '{ damaged once more');
    await name.fill('Given up');
    await page.keyboard.press('Enter');
    await banner.filter({ hasText: 'JSON' }).waitFor();
    await quit();
    await question.getByRole('button', { name: 'Close without saving' }).click();
    await ended();
    expect(readFileSync(projectFile(), 'utf8')).toBe('{ damaged once more');
  }, 120_000);
});
