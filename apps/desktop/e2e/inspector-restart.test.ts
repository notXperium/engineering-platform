// Every field of every type of the stage, changed in the inspector, after a new
// start of the built application with the real service and real files (AP8,
// point 1). The window is the one of the application; only its page is another
// one, which opens the project itself.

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
const built = path.resolve(import.meta.dirname, '../dist/real-window-inspector');
const userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'inspector-restart-'));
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

/** What the page hands on (real-window.ts), as far as this file needs it. */
interface Window {
  readonly app: {
    readonly client: {
      call(method: string, params: unknown): Promise<{ readonly result: unknown }>;
    };
    readonly openProject: (id: string) => Promise<{ readonly ok: boolean }>;
    readonly store: {
      getState(): {
        readonly session: {
          select(ids: readonly string[]): void;
          readonly execute: (name: string, input: unknown) => Promise<{ readonly ok: boolean }>;
          readonly store: {
            getState(): {
              readonly rev: number;
              readonly graph: { objects(type: string): readonly { readonly id: string }[] };
            };
          };
        };
      };
    };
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
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('app://window/real-window.html');
  await page.locator('[data-ready]').waitFor();
  const isOpen = await page.evaluate(async () => {
    const { client, openProject, store } = (globalThis as unknown as Window).app;
    const list = async () =>
      (await client.call('projects.list', null)).result as readonly { readonly id: string }[];
    const isNew = (await list()).length === 0;
    if (isNew) {
      await client.call('projects.create', {
        title: 'Player',
        viewTitle: 'Overview',
        phases: [
          { id: 'concept', title: 'Concept' },
          { id: 'release', title: 'Release' },
        ],
      });
    }
    const [project] = await list();
    const { ok } = await openProject(project?.id ?? '');
    if (isNew) {
      const { execute } = store.getState().session;
      for (const type of ['function', 'interface', 'requirement', 'note']) {
        await execute('object.create', { type, title: `The ${type}` });
      }
    }
    return ok;
  });
  expect(isOpen).toBe(true);
}

/** The first object of the type; each has only one. */
const select = (type: string) =>
  page.evaluate((wanted) => {
    const { session } = (globalThis as unknown as Window).app.store.getState();
    session.select(
      session.store
        .getState()
        .graph.objects(wanted)
        .map(({ id }) => id),
    );
  }, type);
const revision = () =>
  page.evaluate(
    () => (globalThis as unknown as Window).app.store.getState().session.store.getState().rev,
  );
const rows = () => page.locator('.insp .prop');
const names = () => page.locator('.insp .prop__label').allTextContents();
const value = (name: string) =>
  rows()
    .filter({ has: page.locator('.prop__label', { hasText: new RegExp(`^${name}$`) }) })
    .locator('.prop__value');
/** Head and fields, as they are on the screen. */
const look = async () => ({
  title: await page.locator('.insp-head').getByRole('heading').textContent(),
  names: await names(),
  values: await page.locator('.insp .prop__value').allTextContents(),
});

const texts = ['Rationale', 'Description', 'Text'];
const lists: Readonly<Record<string, string>> = {
  Disciplines: 'Mechanical',
  Phase: 'Release',
  Status: 'Approved',
  Kind: '',
  Priority: 'Should',
  Verification: 'Analysis',
};
const typed: Readonly<Record<string, string>> = {
  Quantity: '3',
  Mass: '1.5 kg',
  Power: '20 mW',
  Cost: '4.2',
  Date: '2026-01-02 03:04',
};

async function change(name: string): Promise<void> {
  await value(name).click();
  if (texts.includes(name)) {
    await page.keyboard.type(`**${name}** of it\n\n- one`);
    await page.keyboard.press('ControlOrMeta+Enter');
  } else if (name in lists) {
    const option = page.getByRole('option').filter({ hasText: lists[name] ?? '' });
    await option.last().click();
    if (name === 'Disciplines') await page.keyboard.press('Enter');
  } else {
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type(typed[name] ?? `New ${name}`);
    await page.keyboard.press('Enter');
  }
}

it('every field of every type is the same after a new start', async () => {
  await start();
  const types = ['element', 'function', 'interface', 'requirement', 'note'];
  const before: Record<string, Awaited<ReturnType<typeof look>>> = {};
  for (const type of types) {
    await select(type);
    await page.locator('.insp-head').getByRole('button').last().click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type(`Changed ${type}`);
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: `Changed ${type}` }).waitFor();
    for (const name of await names()) {
      const rev = await revision();
      await change(name);
      await expect.poll(revision, { message: name }).toBe(rev + 1);
    }
    // The revision comes before the answer, and only the answer closes the editor.
    await expect.poll(() => page.locator('.insp .prop__value--editing').count()).toBe(0);
    await expect.poll(() => page.locator('.insp .prop__value--empty').count()).toBe(0);
    before[type] = await look();
  }
  expect(before['element']).toMatchObject({
    names: [
      ...['Label', 'Disciplines', 'Phase', 'Quantity', 'Manufacturer', 'Model', 'Part number'],
      ...['Mass', 'Power', 'Cost', 'Description'],
    ],
    values: [
      ...['New Label', 'Mechanical', 'Release', '3', 'New Manufacturer', 'New Model'],
      ...['New Part number', '1.5 kg', '20 mW', '4.2 EUR', 'Description of itone'],
    ],
  });
  expect(before['note']?.values).toEqual(['2026-01-02 03:04', 'Text of itone']);
  await app.close();

  await start();
  for (const type of types) {
    await select(type);
    await expect.poll(look, { message: type }).toEqual(before[type]);
  }
});
