// An error in the window makes every test of the built application fail, not
// only those that look for it (AP12). Here all kinds are caused on purpose.

import { mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ElectronApplication } from 'playwright';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { poll } from './poll.ts';
import { launchApp, takeMistakes } from './launch.ts';
import { openShowcase } from './showcase/open-showcase.ts';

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
  await poll(all).toEqual([
    expect.stringMatching(/^An error that nobody has caught: .*Thrown by the test/),
  ]);

  await page.evaluate(() => {
    (globalThis as { kept?: unknown }).kept = Promise.reject(new Error('Rejected by the test'));
    const style = document.createElement('style');
    style.textContent = 'body { color: red }';
    document.head.append(style);
  });
  await poll(() => all().length).toBe(3);
  expect(taken.slice(1).toSorted()).toEqual([
    expect.stringMatching(/^An error that nobody has caught: .*Rejected by the test/),
    expect.stringMatching(/^Blocked by the content policy: .*style/),
  ]);
});

/** What the showcase hands on, as far as it is needed here. */
interface Handed {
  readonly app: { page(id: string): object | undefined };
}

it('a component that throws while it is drawn is noticed, although the window goes on', async () => {
  const { page, close } = await openShowcase();
  try {
    expect(takeMistakes()).toEqual([]);
    await page.evaluate(() => {
      const { app: handed } = globalThis as unknown as Handed;
      const pageOf = handed.page.bind(handed);
      const content = () => {
        throw new Error('Drawn wrongly by the test');
      };
      // Only of the page that is opened next: the window may draw what is open at any time.
      handed.page = (id) => {
        const found = pageOf(id);
        return id === 'architecture.elements' ? { ...found, content } : found;
      };
    });
    await page.getByRole('button', { name: 'Elements', exact: true }).click();
    // What the user sees. No error of the page tells of it, the application has caught it.
    await page.getByRole('dialog', { name: 'Something went wrong' }).waitFor();
    const taken: string[] = [];
    await poll(() => {
      taken.push(...takeMistakes());
      return taken.length;
    }).toBeGreaterThan(0);
    for (const one of taken) {
      expect(one).toMatch(/^An error in the console: [^]*Drawn wrongly by the test/);
    }
  } finally {
    await close();
  }
});

it('no test of the built application starts it past this', () => {
  const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.tsx?$/.test(name))
    .filter((name) =>
      readFileSync(path.join(import.meta.dirname, name), 'utf8').includes('_electron.' + 'launch'),
    );
  expect(files).toEqual(['launch.ts']);
});
