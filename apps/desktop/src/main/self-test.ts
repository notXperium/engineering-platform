import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import type { BrowserWindow } from 'electron';

const argument = '--self-test=';
const attempts = 100;
const pauseMs = 200;

/** Folder for the result if the application was started with --self-test=<folder>. */
export function selfTestFolder(args: readonly string[]): string | undefined {
  const value = args.find((arg) => arg.startsWith(argument))?.slice(argument.length);
  return value ? path.resolve(value) : undefined;
}

/**
 * Waits until the window shows the result of "app.info", then writes what it
 * shows to "self-test.txt" and a picture to "window.png". A file, because an
 * Electron application on Windows writes nothing to the console.
 */
export async function runSelfTest(window: BrowserWindow, folder: string): Promise<boolean> {
  await mkdir(folder, { recursive: true });
  const shown = await poll(() => textOfAppInfo(window));
  const picture = await poll(() => pictureOf(window));
  if (picture) await writeFile(path.join(folder, 'window.png'), picture);
  const passed = shown !== undefined && picture !== undefined;
  const { platform, arch, versions } = process;
  const line = [
    passed ? 'SELF-TEST-OK' : 'SELF-TEST-FAILED',
    `electron=${versions.electron}`,
    `platform=${platform}`,
    `arch=${arch}`,
    `picture=${picture ? 'yes' : 'no'}`,
    `window=${JSON.stringify(shown ?? '')}`,
  ].join(' ');
  await writeFile(path.join(folder, 'self-test.txt'), `${line}\n`);
  return passed;
}

async function textOfAppInfo(window: BrowserWindow): Promise<string | undefined> {
  const text: unknown = await window.webContents.executeJavaScript(
    `document.querySelector('[data-state="ready"]')?.innerText`,
  );
  return typeof text === 'string' ? text.replaceAll(/\s+/g, ' ') : undefined;
}

/** Fails with "UnknownVizError" as long as the window has not drawn anything. */
async function pictureOf(window: BrowserWindow): Promise<Buffer | undefined> {
  const image = await window.webContents.capturePage().catch(() => undefined);
  return image && !image.isEmpty() ? image.toPNG() : undefined;
}

async function poll<T>(attempt: () => Promise<T | undefined>): Promise<T | undefined> {
  for (let count = 0; count < attempts; count++) {
    const result = await attempt();
    if (result !== undefined) return result;
    await wait(pauseMs);
  }
  return undefined;
}
