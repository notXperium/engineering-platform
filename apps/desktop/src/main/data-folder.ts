import { homedir } from 'node:os';
import { appName } from '@platform/texts';
import { dataFolder } from '@platform/store';
import type { App } from 'electron';

/**
 * Where this start of the application keeps its data. Tests and the self-test
 * give it a folder of their own; otherwise they would write into the data of
 * the user. The main process and the service ask here.
 */
export function currentDataFolder(
  app: Pick<App, 'getPath' | 'commandLine'>,
  isSelfTest: boolean,
): string {
  if (isSelfTest || app.commandLine.hasSwitch('user-data-dir')) return app.getPath('userData');
  return dataFolder({ platform: process.platform, env: process.env, home: homedir() }, appName);
}
