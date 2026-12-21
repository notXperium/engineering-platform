import { existsSync } from 'node:fs';
import path from 'node:path';
import { appName } from '@platform/texts';

const dist = path.resolve(import.meta.dirname, '../dist');
const machineName = appName.toLowerCase();

/** The program that "package:test" has built for this computer. */
export function packagedApp(): string {
  const candidates = {
    darwin: [`mac-${process.arch}/${appName}.app/Contents/MacOS/${machineName}`],
    win32: [`win-unpacked/${machineName}.exe`],
  }[process.platform as string] ?? [`linux-unpacked/${machineName}`];
  const file = candidates.map((name) => path.join(dist, name)).find(existsSync);
  if (!file) throw new Error(`No built application in ${dist}. Run "pnpm app:build" first.`);
  return file;
}

/**
 * Chromium refuses to run as root with its own process sandbox. That is the
 * case on the computer of a session (Linux) and nowhere else.
 */
export const launchArguments: readonly string[] =
  process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox'] : [];
