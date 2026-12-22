// The search and "Copy key" at the built application as it is, with the real
// service and the sample project on the disk (AP11: point 1, S8, S9). Everything
// is done as the user does it.

import { cpSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { sampleProjectFolder } from '@platform/testing';
import { _electron, type ElectronApplication, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';
import type { AppBridge } from '../src/shared/bridge.ts';

let userData: string;
let app: ElectronApplication;
let page: Page;
const main = process.platform === 'darwin' ? 'Meta' : 'Control';

/** Starts the application with the sample project, and opens it from the list. */
async function start(): Promise<void> {
  userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'search-real-'));
  cpSync(sampleProjectFolder, path.join(userData, 'projects', 'Tangara'), { recursive: true });
  app = await _electron.launch({
    executablePath: packagedApp(),
    args: [...launchArguments, `--user-data-dir=${userData}`],
  });
  page = await app.firstWindow();
  page.setDefaultTimeout(20_000);
  await page.locator('[data-state="ready"]').waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('row').filter({ hasText: 'Tangara' }).dblclick();
  await box('EL-001').waitFor();
}
const cleanUp = () => {
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
};

const box = (key: string) => page.locator(`.react-flow__node[aria-label^="${key} "]`);
const palette = () => page.getByRole('dialog', { name: 'Search or run a command' });
const groups = () => palette().locator('.palette__group').allInnerTexts();
const marked = () => palette().locator('[role="option"][aria-selected="true"]');
const search = async (text: string) => {
  await page.keyboard.press(`${main}+k`);
  await palette().getByRole('combobox').fill(text);
};
const closePalette = async () => {
  await page.keyboard.press('Escape');
  await palette().waitFor({ state: 'detached' });
};
const activeTab = () => page.getByRole('tab', { selected: true }).innerText();
const zoneOfFocus = () =>
  page.evaluate(() => document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'));

describe('with the sample project', () => {
  beforeAll(start);
  afterAll(async () => {
    await app.close();
    cleanUp();
  });

  it.each([
    ['a key', 'fn-005', 'FN-005', 'Functions'],
    ['a title', 'battery charger', 'EL-005', 'Elements'],
    ['a description', 'temperature sensor of the battery', 'REQ-004', 'Requirements'],
    ['the text of a note', 'part numbers instead', 'Netlist exports are older', 'Notes'],
  ])('finds by %s, and Enter leads to the object', async (_by, text, name, tab) => {
    // From a view that shows none of them.
    await search('Interfaces');
    await page.keyboard.press('Enter');
    await expect.poll(activeTab).toBe('Interfaces');
    await search(text);
    await expect.poll(() => marked().innerText()).toContain(name);
    expect((await marked().locator('.match').innerText()).toLowerCase()).toBe(text);
    await page.keyboard.press('Enter');
    await palette().waitFor({ state: 'detached' });
    await expect.poll(activeTab).toBe(tab);
    const row = page.getByRole('row', { selected: true });
    await expect.poll(() => row.allInnerTexts()).toEqual([expect.stringContaining(name)]);
    await expect.poll(zoneOfFocus).toBe('inspector');
  });

  it('leaves out the objects of a hidden module, and has them back with it', async () => {
    const turn = async () => {
      await search('Project settings');
      await expect.poll(() => marked().innerText()).toContain('Project settings');
      await page.keyboard.press('Enter');
      await page.getByRole('switch', { name: 'Requirements' }).click();
    };
    const engineering = () =>
      page.getByRole('navigation').getByRole('button', { name: 'Engineering' });
    await turn();
    await engineering().waitFor({ state: 'detached' });
    await search('batt');
    await expect.poll(groups).toEqual(['Elements', 'Functions', 'Interfaces']);
    await palette().getByRole('combobox').fill('REQ-002');
    await palette().getByText('No results for “REQ-002”.').waitFor();
    await closePalette();
    await turn();
    await engineering().waitFor();
    await search('REQ-002');
    await expect.poll(groups).toEqual(['Requirements']);
    await closePalette();
  });

  it('"Copy key" puts exactly the key into the clipboard, and nothing else gets there', async () => {
    const clipboard = () => app.evaluate(async ({ clipboard: board }) => board.readText());
    await app.evaluate(async ({ clipboard: board }) => board.writeText('before'));
    await search('System graph');
    await page.keyboard.press('Enter');
    await box('EL-005').focus();
    await page.keyboard.press('Shift+F10');
    await page.getByRole('menuitem', { name: 'Copy key' }).click();
    await page.locator('.toast').filter({ hasText: 'Key copied.' }).waitFor();
    await expect.poll(clipboard).toBe('EL-005');
    // Whatever else the page sends, the main process does not take it.
    await page.evaluate(() => {
      const { appBridge } = globalThis as unknown as { readonly appBridge: AppBridge };
      for (const key of ['Battery charger', 'EL-006 ', 'EL-06', '/etc/passwd']) {
        appBridge.sendToShell({ kind: 'copy-key', key });
      }
      appBridge.sendToShell({ kind: 'copy-key', key: 'EL-006', more: 'text' });
    });
    await page.waitForTimeout(300);
    expect(await clipboard()).toBe('EL-005');
  });
});

describe('what is open does not hold anything back', () => {
  const openPalette = () => search('batt');
  const openMenu = async () => {
    await box('EL-005').focus();
    await page.keyboard.press('Shift+F10');
    await page.getByRole('menuitem', { name: 'Copy key' }).waitFor();
  };

  it.each([
    ['the palette', openPalette],
    ['the context menu', openMenu],
  ])('%s, when the application ends', async (_what, open) => {
    await start();
    await open();
    const child = app.process();
    await app.evaluate(({ app: electron }) => {
      // After the answer to this call.
      setTimeout(() => {
        electron.quit();
      });
    });
    await expect.poll(() => child.exitCode ?? child.signalCode, { timeout: 30_000 }).not.toBeNull();
    cleanUp();
  });

  it('the palette, when it closes the project itself', async () => {
    await start();
    await search('Close project');
    await expect.poll(() => marked().innerText()).toContain('Close project');
    await page.keyboard.press('Enter');
    await page.getByRole('row').filter({ hasText: 'Tangara' }).waitFor();
    expect(await palette().count()).toBe(0);
    // It works without a project as well, for what needs none.
    await search('Switch project');
    await expect.poll(() => marked().innerText()).toContain('Switch project');
    await closePalette();
    await app.close();
    cleanUp();
  });
});
