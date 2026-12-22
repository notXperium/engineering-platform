import { homedir } from 'node:os';
import path from 'node:path';
import { dataFolder as usualFolder } from '@platform/store';
import { appName } from '@platform/texts';
import { app } from 'electron';

/**
 * Where the projects of this computer are (06-speicher.md, section 1). A test
 * starts the application with a folder of its own for the data of the user;
 * then they are in there, and never beside the real ones.
 */
export function dataFolder(isTest: boolean): string {
  if (isTest || app.commandLine.hasSwitch('user-data-dir')) {
    return path.join(app.getPath('userData'), 'data');
  }
  const { platform, env } = process;
  return usualFolder({ platform, env, home: homedir() }, appName);
}
