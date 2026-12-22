// Starts the built application for a test, and sees to it that nothing goes
// wrong in its window unnoticed: an error that nobody has caught, or something
// that the content policy has blocked, makes the test fail during which it
// happened. Every test of the built application starts it here
// (window-errors.test.ts).

import { _electron, type ConsoleMessage, type ElectronApplication, type Page } from 'playwright';
import { afterAll, afterEach, expect } from 'vitest';
import { launchArguments, packagedApp } from '../scripts/packaged-app.ts';

export interface LaunchOptions {
  /** The data folder of the application. Never the one of this computer. */
  readonly userData: string;
  /** null: the page is told what the window says. */
  readonly colorScheme?: null;
}

/** What went wrong in a window since the last look. */
const mistakes: string[] = [];

export async function launchApp({
  userData,
  ...options
}: LaunchOptions): Promise<ElectronApplication> {
  const app = await _electron.launch({
    executablePath: packagedApp(),
    args: [...launchArguments, `--user-data-dir=${userData}`],
    ...options,
  });
  for (const page of app.windows()) watch(page);
  app.on('window', watch);
  return app;
}

const watched = new WeakSet<Page>();

function watch(page: Page): void {
  if (watched.has(page)) return;
  watched.add(page);
  page.on('pageerror', noteError);
  page.on('console', noteViolation);
  // What happened before anybody could listen.
  const early = async () => {
    for (const error of await page.pageErrors()) noteError(error);
    for (const message of await page.consoleMessages()) noteViolation(message);
  };
  // The window can be gone again.
  early().catch(() => undefined);
}

const noted = new WeakSet<Error | ConsoleMessage>();

function noteError(error: Error): void {
  if (noted.has(error)) return;
  noted.add(error);
  mistakes.push(`An error that nobody has caught: ${error.stack ?? error.message}`);
}

/** Chromium writes every violation into the console, whatever has caused it. */
function noteViolation(message: ConsoleMessage): void {
  if (noted.has(message) || !message.text().includes('Content Security Policy')) return;
  noted.add(message);
  mistakes.push(`Blocked by the content policy: ${message.text()}`);
}

/** For a test that causes them itself. After this they are no longer there. */
export const takeMistakes = (): readonly string[] => mistakes.splice(0);

const nothingWentWrong = () => {
  expect(takeMistakes(), 'What went wrong in the window').toEqual([]);
};
// For every file with tests that brings this module in.
afterEach(nothingWentWrong);
afterAll(nothingWentWrong);
