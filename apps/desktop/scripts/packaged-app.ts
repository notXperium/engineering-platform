import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { appName } from '@platform/texts';

const dist = path.resolve(import.meta.dirname, '../dist');
const machineName = appName.toLowerCase();

/** The program that "package:test" has built for this computer. */
export function packagedApp(): string {
  const [folder, name, program] =
    process.platform === 'darwin'
      ? [`mac-${process.arch}`, `${appName}.app`, `Contents/MacOS/${appName}`]
      : process.platform === 'win32'
        ? ['win-unpacked', `${machineName}.exe`]
        : ['linux-unpacked', machineName];
  const place = path.join(dist, folder);
  // Read from the folder: on a Mac "existsSync" ignores upper and lower case.
  if (!existsSync(place) || !readdirSync(place).includes(name)) {
    throw new Error(`No "${name}" in ${place}. Run "pnpm app:build" first.`);
  }
  return path.join(place, name, program ?? '');
}

/**
 * Chromium refuses to run as root with its own process sandbox. That is the
 * case on the computer of a session (Linux) and nowhere else.
 */
export const launchArguments: readonly string[] =
  process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox'] : [];
