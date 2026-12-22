import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { appInfoTexts, appName } from '@platform/texts';
import { _electron } from 'playwright';
import type { ElectronApplication, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import desktop from '../package.json' with { type: 'json' };
import { bridgeName } from '../src/shared/bridge.ts';
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';

const pictures = path.resolve(import.meta.dirname, '../dist/pictures');
const userData = mkdtempSync(path.join(tmpdir(), 'app-test-'));
let app: ElectronApplication;
let page: Page;
let violations: string[];

beforeAll(async () => {
  app = await _electron.launch({
    executablePath: packagedApp(),
    args: [...launchArguments, `--user-data-dir=${userData}`],
  });
  page = await app.firstWindow();
  violations = [];
  page.on('console', (message) => violations.push(message.text()));
  await page.locator('[data-state="ready"]').waitFor();
});

afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

describe('the built application', () => {
  it('shows app.info, which came through the real message channel', async () => {
    const values = await page.locator('dd').allInnerTexts();
    expect(values.slice(0, 3)).toEqual([desktop.version, '1', '1']);
    expect(values[3]).toMatch(new RegExp(`^${process.platform} .+ \\(${process.arch}\\)$`));
    expect(await page.locator('dt').allInnerTexts()).toContain(appInfoTexts.operatingSystem);
    expect(await page.title()).toBe(appName);
    mkdirSync(pictures, { recursive: true });
    await page.screenshot({ path: path.join(pictures, 'app-info.png') });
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

  it('gives the window no Node and exactly one function', async () => {
    const found = await page.evaluate(
      (bridge) => ({
        node: ['require', 'process', 'module', 'Buffer'].filter((name) => name in globalThis),
        bridge: Object.keys((globalThis as unknown as Record<string, object>)[bridge] ?? {}),
      }),
      bridgeName,
    );
    expect(found).toEqual({ node: [], bridge: ['requestServicePort'] });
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
    expect(violations).toEqual([]);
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
  });

  it('grants no permission', async () => {
    const state = await page.evaluate(
      async () => (await navigator.permissions.query({ name: 'geolocation' })).state,
    );
    expect(state).toBe('denied');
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
});
