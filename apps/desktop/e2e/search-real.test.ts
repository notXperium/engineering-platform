// The search and "Copy key" at the built application, with the real service and
// the sample project on the disk (AP11: point 1, S8, S9). The window is the one
// of the application; only its page is another one, which hands the window on.

import { cpSync, mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { sampleProjectFolder } from '@platform/testing';
import type { App } from '@platform/ui';
import react from '@vitejs/plugin-react';
import { _electron, type ElectronApplication, type Page } from 'playwright';
import { build } from 'vite';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';
import { contentPolicy } from '../src/main/page-address.ts';
import type { AppBridge } from '../src/shared/bridge.ts';

const pages = path.join(import.meta.dirname, 'showcase/pages');
const built = path.resolve(import.meta.dirname, '../dist/search-window');
const userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'search-real-'));
let app: ElectronApplication;
let page: Page;
type InPage = typeof globalThis & { readonly app: App; readonly appBridge: AppBridge };

beforeAll(async () => {
  await build({
    configFile: false,
    logLevel: 'warn',
    root: pages,
    plugins: [react()],
    build: {
      outDir: built,
      emptyOutDir: true,
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: Infinity,
      rolldownOptions: { input: [path.join(pages, 'real-window.html')] },
    },
  });
  cpSync(sampleProjectFolder, path.join(userData, 'projects', 'Tangara'), { recursive: true });
  app = await _electron.launch({
    executablePath: packagedApp(),
    args: [...launchArguments, `--user-data-dir=${userData}`],
  });
  page = await app.firstWindow();
  page.setDefaultTimeout(20_000);
  await page.locator('[data-state="ready"]').waitFor();
  const files = Object.fromEntries(
    readdirSync(built, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .map((file) => [
        `/${path.relative(built, file).split(path.sep).join('/')}`,
        pathToFileURL(file).href,
      ]),
  );
  await app.evaluate(
    ({ session, net }, { known, policy }) => {
      const { protocol } = session.defaultSession;
      protocol.unhandle('app');
      protocol.handle('app', async (request) => {
        const address = known[decodeURIComponent(new URL(request.url).pathname)];
        if (address === undefined) return new Response(null, { status: 404 });
        const { body, headers } = await net.fetch(address);
        return new Response(body, {
          headers: {
            'content-type': headers.get('content-type') ?? 'application/octet-stream',
            'content-security-policy': policy,
          },
        });
      });
    },
    { known: files, policy: contentPolicy },
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('app://window/real-window.html');
  await page.locator('[data-ready]').waitFor();
  const isOpen = await page.evaluate(async () => {
    const window = (globalThis as InPage).app;
    const list = await window.client.call('projects.list', null);
    return (await window.openProject((list.ok && list.result[0]?.id) || '')).ok;
  });
  expect(isOpen).toBe(true);
  await page.locator('.react-flow__node').first().waitFor();
});
afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

const palette = () => page.getByRole('dialog', { name: 'Search or run a command' });
const groups = () => palette().locator('.palette__group').allInnerTexts();
const marked = () => palette().locator('[role="option"][aria-selected="true"]');
const search = async (text: string) => {
  await page.keyboard.press('Control+k');
  await palette().getByRole('combobox').fill(text);
};
/** Key, or the title of what has none, of what is selected. */
const selected = () =>
  page.evaluate(() => {
    const state = (globalThis as InPage).app.store.getState().session?.store.getState();
    return state?.selection.map((id) => {
      const object = state.graph.object(id);
      return object?.['key'] ?? object?.['title'];
    });
  });
const activeTab = () => page.getByRole('tab', { selected: true }).innerText();
const zoneOfFocus = () =>
  page.evaluate(() => document.activeElement?.closest('[data-zone]')?.getAttribute('data-zone'));

/** Every test begins in the graph, with nothing open above it. */
beforeEach(async () => {
  await page.evaluate(() => {
    const { app: window } = globalThis as InPage;
    window.openPage('architecture.graph');
    window.store.getState().session?.select([]);
  });
  await expect.poll(activeTab).toBe('System graph');
});

it.each([
  ['a key', 'fn-005', 'FN-005', 'Functions'],
  // The graph shows it already.
  ['a title', 'battery charger', 'EL-005', 'System graph'],
  ['a description', 'temperature sensor of the battery', 'REQ-004', 'Requirements'],
  [
    'the text of a note',
    'part numbers instead',
    'Netlist exports are older than the schematics',
    'Notes',
  ],
])('finds by %s, and Enter leads to the object', async (_by, text, name, tab) => {
  await search(text);
  await expect.poll(() => marked().innerText()).toContain(name);
  const match = palette().locator('[role="option"][aria-selected="true"] .match');
  expect((await match.innerText()).toLowerCase()).toBe(text);
  await page.keyboard.press('Enter');
  await palette().waitFor({ state: 'detached' });
  await expect.poll(selected).toEqual([name]);
  await expect.poll(activeTab).toBe(tab);
  await expect.poll(zoneOfFocus).toBe('inspector');
});

it('leaves out the objects of a hidden module, and has them back with it', async () => {
  const hide = (hidden: readonly string[]) =>
    page.evaluate(async (modules) => {
      const { session } = (globalThis as InPage).app.store.getState();
      const outcome = await session?.execute('project.setModules', { hidden: [...modules] });
      if (outcome?.ok !== true) throw new Error('The module cannot be hidden');
    }, hidden);
  await hide(['requirements']);
  await search('batt');
  await expect.poll(groups).toEqual(['Elements', 'Functions', 'Interfaces']);
  await palette().getByRole('combobox').fill('REQ-002');
  await palette().getByText('No results for “REQ-002”.').waitFor();
  await page.keyboard.press('Escape');
  await palette().waitFor({ state: 'detached' });
  await hide([]);
  await search('REQ-002');
  await expect.poll(groups).toEqual(['Requirements']);
  await page.keyboard.press('Escape');
  await palette().waitFor({ state: 'detached' });
});

it('"Copy key" puts exactly the key into the clipboard, and nothing else gets there', async () => {
  const clipboard = () => app.evaluate(async ({ clipboard: board }) => board.readText());
  await app.evaluate(async ({ clipboard: board }) => board.writeText('before'));
  await page.evaluate(() => {
    const { session } = (globalThis as InPage).app.store.getState();
    const [charger] = session?.store.getState().graph.objectsWithKey('EL-005') ?? [];
    session?.select(charger ? [charger.id] : []);
  });
  const box = page.locator('.react-flow__node[aria-label^="EL-005 "]');
  await box.focus();
  await page.keyboard.press('Shift+F10');
  await page.getByRole('menuitem', { name: 'Copy key' }).click();
  await page.getByText('Key copied.').waitFor();
  await expect.poll(clipboard).toBe('EL-005');
  // Whatever else the page sends, the main process does not take it.
  await page.evaluate(() => {
    const { appBridge } = globalThis as InPage;
    for (const key of ['Battery charger', 'EL-006 ', 'EL-06', '/etc/passwd']) {
      appBridge.sendToShell({ kind: 'copy-key', key });
    }
    appBridge.sendToShell({ kind: 'copy-key', key: 'EL-006', more: 'text' });
  });
  await page.waitForTimeout(300);
  expect(await clipboard()).toBe('EL-005');
});
