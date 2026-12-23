import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { appName } from '@platform/texts';
import { windowColors } from '@platform/ui/tokens';
import type { ElectronApplication, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import desktop from '../package.json' with { type: 'json' };
import { bridgeName, type AppBridge } from '../src/shared/bridge.ts';
import { launchApp, takeMistakes } from './launch.ts';

const pictures = path.resolve(import.meta.dirname, '../dist/pictures');
const userData = mkdtempSync(path.join(tmpdir(), 'app-test-'));
let app: ElectronApplication;
let page: Page;
/** What the window has complained about, in the console or by an error nobody caught. */
let complaints: string[];

async function start(folder = userData): Promise<void> {
  app = await launchApp({
    userData: folder,
    // Otherwise the page would be told "light", whatever the window says.
    colorScheme: null,
  });
  page = await app.firstWindow();
  complaints = [];
  page.on('console', (message) => complaints.push(message.text()));
  page.on('pageerror', (error) => complaints.push(error.stack ?? error.message));
  await page.locator('[data-state="ready"]').waitFor();
}

beforeAll(() => start());

afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

describe('the built application', () => {
  it('shows the window once the service has answered through the real message channel', async () => {
    expect(await page.title()).toBe(appName);
    const topBar = page.locator('[data-zone="top-bar"]');
    expect(await topBar.boundingBox()).toMatchObject({ x: 0, y: 0, height: 40 });
    await page.getByRole('button', { name: 'Search or run a command' }).waitFor();
    // Without a project there is nothing else yet; the list of projects comes with AP7b.
    expect(await page.getByRole('navigation').count()).toBe(0);
    expect(await page.getByRole('button', { name: /undo|inspector/i }).count()).toBe(0);
    mkdirSync(pictures, { recursive: true });
    await page.screenshot({ path: path.join(pictures, 'app-without-project.png') });
    expect(complaints).toEqual([]);
  });

  it('has the menu bar of a Mac there, and none of the system elsewhere', async () => {
    const menus = await app.evaluate(({ Menu }) =>
      (Menu.getApplicationMenu()?.items ?? []).map(({ label }) => label),
    );
    const onMac = [appName, 'File', 'Edit', 'View', 'Go', 'Window', 'Help'];
    expect(menus).toEqual(process.platform === 'darwin' ? onMac : []);
  });

  it('names its version in the panel of the system', async () => {
    const version = await app.evaluate(({ app: electron }) => electron.getVersion());
    expect(version).toBe(desktop.version);
  });

  it('runs the service in a process of its own', async () => {
    const types = await app.evaluate(({ app: electron }) =>
      electron.getAppMetrics().map(({ type, name }) => `${type}:${name ?? ''}`),
    );
    expect(types).toContain('Utility:service');
  });

  it('gets a new channel after a reload', async () => {
    await page.reload();
    await page.locator('[data-state="ready"]').waitFor();
  });
});

describe('security of the window (04-code-aufbau.md, section 4)', () => {
  it('has the settings in the running window', async () => {
    const preferences = await app.evaluate(({ BrowserWindow }) => {
      const contents = BrowserWindow.getAllWindows()[0]?.webContents as unknown as {
        getLastWebPreferences(): Record<string, unknown>;
      };
      return contents.getLastWebPreferences();
    });
    expect(preferences).toMatchObject({
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
    });
  });

  it('gives the window no Node and exactly three functions', async () => {
    const found = await page.evaluate(
      (bridge) => ({
        node: ['require', 'process', 'module', 'Buffer'].filter((name) => name in globalThis),
        bridge: Object.keys((globalThis as unknown as Record<string, object>)[bridge] ?? {}),
      }),
      bridgeName,
    );
    expect(found).toEqual({
      node: [],
      bridge: ['requestServicePort', 'sendToShell', 'onShellMessage'],
    });
  });

  it('checks the answers of the service without a violation of the content policy', async () => {
    // The page collects from its first line of code on.
    await page.addInitScript(() => {
      const blocked: string[] = [];
      (globalThis as { blocked?: string[] }).blocked = blocked;
      document.addEventListener('securitypolicyviolation', ({ effectiveDirective, sourceFile }) => {
        blocked.push(`${effectiveDirective} ${sourceFile}`);
      });
    });
    await page.reload();
    // The page is ready once the rule of "app.info" has accepted the answer.
    await page.locator('[data-state="ready"]').waitFor();
    const blocked = await page.evaluate(() => (globalThis as { blocked?: string[] }).blocked);
    expect(blocked).toEqual([]);
    expect(complaints).toEqual([]);
  });

  it('runs no inline script, loads nothing foreign and connects to nothing', async () => {
    const result = await page.evaluate(async () => {
      const blocked: string[] = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        blocked.push(event.effectiveDirective);
      });
      const inline = document.createElement('script');
      inline.textContent = 'globalThis.inlineRan = true';
      document.head.append(inline);
      const image = document.createElement('img');
      image.src = 'https://example.com/image.png';
      document.body.append(image);
      const fetched = await fetch('https://example.com/').then(
        () => true,
        () => false,
      );
      await new Promise((resolve) => setTimeout(resolve, 200));
      inline.remove();
      image.remove();
      return { blocked: blocked.toSorted(), fetched, inlineRan: 'inlineRan' in globalThis };
    });
    expect(result).toEqual({
      blocked: ['connect-src', 'img-src', 'script-src-elem'],
      fetched: false,
      inlineRan: false,
    });
    // The test has caused these itself.
    const others = takeMistakes().filter((one) => !one.startsWith('Blocked by the content policy'));
    expect(others).toEqual([]);
  });

  it('never leaves its page and opens no second window', async () => {
    const address = page.url();
    await app.evaluate(({ shell }) => {
      // Records the call instead of opening the browser of this computer.
      shell.openExternal = async (url) => {
        (globalThis as { opened?: string }).opened = url;
        return Promise.resolve();
      };
    });
    await page.evaluate(() => {
      window.open('https://example.com/outside');
      window.open('file:///etc/hosts');
      window.location.href = 'https://example.com/navigation';
    });
    await page.waitForTimeout(500);
    expect(page.url()).toBe(address);
    expect(app.windows()).toHaveLength(1);
    const opened = await app.evaluate(() => (globalThis as { opened?: string }).opened);
    expect(opened).toBe('https://example.com/outside');
    // The test has asked for the local file itself, and Chromium says that it is refused.
    const others = takeMistakes().filter(
      (one) => !one.includes('load local resource: file:///etc'),
    );
    expect(others).toEqual([]);
  });

  it('grants no permission', async () => {
    const state = await page.evaluate(
      async () => (await navigator.permissions.query({ name: 'geolocation' })).state,
    );
    expect(state).toBe('denied');
  });
});

describe('font and icons', () => {
  it('come from the application and never from the network', async () => {
    // The tests above have provoked some on purpose.
    complaints.length = 0;
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.reload();
    await page.locator('[data-state="ready"]').waitFor();
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      const loaded = [...document.fonts].filter(({ status }) => status === 'loaded');
      return { loaded: loaded.map(({ family }) => family), all: document.fonts.size };
    });
    expect(fonts.all).toBe(6);
    expect(fonts.loaded).toContain('IBM Plex Sans');
    expect(requests.filter((url) => url.endsWith('.woff2'))).not.toEqual([]);
    expect(requests.filter((url) => !url.startsWith('app://window/'))).toEqual([]);
    // Drawings in the document, not files.
    expect(await page.locator('[data-icon="search"] path').count()).toBeGreaterThan(0);
    expect(complaints).toEqual([]);
  });
});

describe('appearance of the window', () => {
  const look = () =>
    page.evaluate(() => ({
      background: getComputedStyle(document.body).backgroundColor,
      isDark: matchMedia('(prefers-color-scheme: dark)').matches,
      zoom: window.outerWidth / window.innerWidth,
    }));
  const rgb = (hex: string) =>
    `rgb(${[1, 3, 5].map((at) => String(parseInt(hex.slice(at, at + 2), 16))).join(', ')})`;
  const saved = () =>
    JSON.parse(readFileSync(path.join(userData, 'window.json'), 'utf8')) as Record<string, unknown>;
  /** What the window sends when the user picks it in its menu. */
  const choose = (theme: string, interfaceSize: number) =>
    page.evaluate(
      ({ bridge, message }) => {
        const all = globalThis as unknown as Record<string, AppBridge>;
        all[bridge]?.sendToShell(message);
      },
      { bridge: bridgeName, message: { kind: 'appearance', appearance: { theme, interfaceSize } } },
    );

  it('changes at once', async () => {
    await choose('dark', 125);
    await page.waitForFunction(() => matchMedia('(prefers-color-scheme: dark)').matches);
    await page.waitForFunction(() => Math.abs(window.devicePixelRatio - 1.25) < 0.01);
    expect((await look()).background).toBe(rgb(windowColors.dark.background));
    expect(saved()).toMatchObject({ theme: 'dark', interfaceSize: 125 });
  });

  it('is there with the first picture after a restart, and so are size and place', async () => {
    // Small enough for the screen of every test computer
    await choose('dark', 90);
    const bounds = { x: 40, y: 45, width: 960, height: 620 };
    await app.evaluate(({ BrowserWindow }, next) => {
      BrowserWindow.getAllWindows()[0]?.setBounds(next);
    }, bounds);
    await app.close();
    expect(saved()).toMatchObject({ theme: 'dark', interfaceSize: 90 });
    const { bounds: kept } = saved();
    await start();
    // Before anything in the page has run, the window has the color of the dark look.
    const first = await app.evaluate(({ BrowserWindow, nativeTheme }) => {
      const [window] = BrowserWindow.getAllWindows();
      return {
        background: window?.getBackgroundColor().toLowerCase(),
        source: nativeTheme.themeSource,
        bounds: window?.getNormalBounds(),
        zoom: window?.webContents.getZoomFactor(),
      };
    });
    expect(first.background).toBe(windowColors.dark.background);
    expect(first).toMatchObject({ source: 'dark', bounds: kept });
    expect(first.bounds).toMatchObject({ width: bounds.width, height: bounds.height });
    expect(first.zoom).toBeCloseTo(0.9);
    expect((await look()).background).toBe(rgb(windowColors.dark.background));
  });

  it('falls back to the defaults if the file is damaged', async () => {
    await app.close();
    writeFileSync(path.join(userData, 'window.json'), '{"theme": "da');
    await start();
    const source = await app.evaluate(({ nativeTheme }) => nativeTheme.themeSource);
    expect(source).toBe('system');
    expect(await page.evaluate(() => window.devicePixelRatio)).toBeCloseTo(1);
    expect(complaints).toEqual([]);
  });

  it('ignores what is no message of the shell', async () => {
    const before = await app.evaluate(({ nativeTheme }) => nativeTheme.themeSource);
    await choose('pink', 1000);
    await page.waitForTimeout(200);
    expect(await app.evaluate(({ nativeTheme }) => nativeTheme.themeSource)).toBe(before);
  });
});

it('tells the window when the service is gone', async () => {
  await app.evaluate(async ({ app: electron }) => {
    const find = () => electron.getAppMetrics().find(({ name }) => name === 'service');
    const service = find();
    if (service) process.kill(service.pid);
    while (find()) await new Promise((resolve) => setTimeout(resolve, 20));
  });
  await page.reload();
  await page.locator('[data-state="failed"]').waitFor();
  await page.getByText('The background service has stopped.').waitFor();
});
