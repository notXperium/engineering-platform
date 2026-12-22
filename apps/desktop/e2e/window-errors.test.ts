// An error in the window makes every test of the built application fail, not
// only those that look for it (AP12). Here both kinds are caused on purpose.

import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ElectronApplication } from 'playwright';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { launchApp, takeMistakes } from './launch.ts';

const userData = mkdtempSync(path.join(realpathSync(tmpdir()), 'window-errors-'));
let app: ElectronApplication;
beforeAll(async () => {
  app = await launchApp({ userData });
});
afterAll(async () => {
  await app.close();
  rmSync(userData, { recursive: true, force: true, maxRetries: 5 });
});

it('an uncaught error and a violation of the content policy are noticed', async () => {
  const page = await app.firstWindow();
  await page.locator('[data-state="ready"]').waitFor();
  expect(takeMistakes()).toEqual([]);

  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('Thrown by the test');
    });
  });
  const taken: string[] = [];
  const all = () => {
    taken.push(...takeMistakes());
    return taken;
  };
  await expect
    .poll(all, { timeout: 20_000 })
    .toEqual([expect.stringMatching(/^An error that nobody has caught: .*Thrown by the test/)]);

  await page.evaluate(() => {
    (globalThis as { kept?: unknown }).kept = Promise.reject(new Error('Rejected by the test'));
    const style = document.createElement('style');
    style.textContent = 'body { color: red }';
    document.head.append(style);
  });
  await expect.poll(() => all().length, { timeout: 20_000 }).toBe(3);
  expect(taken.slice(1).toSorted()).toEqual([
    expect.stringMatching(/^An error that nobody has caught: .*Rejected by the test/),
    expect.stringMatching(/^Blocked by the content policy: .*style/),
  ]);
});

it('no test of the built application starts it past this', () => {
  const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.tsx?$/.test(name))
    .filter((name) =>
      readFileSync(path.join(import.meta.dirname, name), 'utf8').includes('_electron.' + 'launch'),
    );
  expect(files).toEqual(['launch.ts']);
});
