// A view of a table after a new start of the built application, with the real
// service and real files (AP9, point 1). The window is the one of the
// application; only its page is another one, which opens the project itself.

import { mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { _electron, type ElectronApplication, type Page } from 'playwright';
import { build } from 'vite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';
import { contentPolicy } from '../src/main/page-address.ts';

const pages = path.join(import.meta.dirname, 'showcase/pages');
const built = path.resolve(import.meta.dirname, '../dist/real-window');
const userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'table-restart-'));
let app: ElectronApplication;
let page: Page;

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
});
afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

/** What the page hands on (real-window.ts). */
interface Window {
  readonly app: {
    readonly client: {
      call(method: string, params: unknown): Promise<{ readonly result: unknown }>;
    };
    readonly openProject: (id: string) => Promise<{ readonly ok: boolean }>;
  };
}

/** Starts the application with the same data as before, and opens its one project. */
async function start(): Promise<void> {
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
  // The screen of a test computer can be so small that tools move into "More".
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('app://window/real-window.html');
  await page.locator('[data-ready]').waitFor();
  const isOpen = await page.evaluate(async () => {
    const { client, openProject } = (globalThis as unknown as Window).app;
    const list = async () =>
      (await client.call('projects.list', null)).result as readonly { readonly id: string }[];
    if ((await list()).length === 0) {
      await client.call('projects.create', {
        title: 'Player',
        viewTitle: 'Overview',
        phases: [{ id: 'concept', title: 'Concept' }],
      });
    }
    const [project] = await list();
    return (await openProject(project?.id ?? '')).ok;
  });
  expect(isOpen).toBe(true);
  await page.getByRole('button', { name: 'Engineering' }).click();
  await page.getByRole('grid').waitFor();
}

const button = (name: string) => page.getByRole('button', { name, exact: true });
const pick = async (from: string, name: string) => {
  await button(from).click();
  await page.locator('[role^="menuitem"]').filter({ hasText: name }).first().click();
};
/** Everything that belongs to the view, as it is on the screen. */
const look = async () => ({
  name: await page.locator('.view-bar__name').first().textContent(),
  heads: await page.getByRole('columnheader').allTextContents(),
  widths: await page
    .getByRole('columnheader')
    .evaluateAll((all) => all.map((head) => head.getBoundingClientRect().width)),
  order: await page
    .locator('[aria-sort]')
    .evaluateAll((all) =>
      all.map((head) => `${head.textContent} ${String(head.getAttribute('aria-sort'))}`),
    ),
  chips: await page.locator('.view-bar > .chip').allTextContents(),
  rows: await page.locator('[data-row]').allTextContents(),
});

it('columns, order, filter and groups are the same after a new start', async () => {
  await start();
  await button('New requirement').click();
  for (const title of ['Long playback', 'Small case', 'Big display']) {
    await page.keyboard.type(title);
    await page.keyboard.press('Enter');
    await page.locator('[data-row]').filter({ hasText: title }).waitFor();
  }
  await page.keyboard.press('Escape');

  await page.getByRole('columnheader', { name: 'Title' }).click();
  await page.keyboard.press('Shift+ArrowRight');
  await button('Columns').click();
  await page.getByRole('checkbox', { name: 'Verification' }).click();
  await page.keyboard.press('Escape');
  await pick('Group', 'Status');
  await button('Add filter').click();
  await page.getByRole('combobox', { name: 'Field' }).click();
  await page.getByRole('option', { name: 'Title' }).click();
  await page.getByRole('combobox', { name: 'Condition' }).click();
  await page.getByRole('option', { name: 'contains' }).click();
  await page.getByRole('textbox', { name: 'Value' }).fill('la');
  await page.getByRole('dialog').getByRole('button', { name: 'Add filter' }).click();
  await page.locator('.view-bar > .chip').waitFor();
  await page.mouse.move(0, 0);

  const before = await look();
  expect(before).toMatchObject({
    name: 'All requirements',
    heads: ['Key', 'Title', 'Status', 'Kind', 'Priority'],
    order: ['Title ascending'],
    chips: ['Titlecontainsla'],
  });
  expect(before.widths[1]).toBe(168);
  expect(before.rows.slice(0, 3)).toEqual([
    'Status: Draft2',
    expect.stringContaining('Big display'),
    expect.stringContaining('Long playback'),
  ]);
  await app.close();

  await start();
  await expect.poll(look).toEqual(before);
});
