import { homedir } from 'node:os';
import { dataFolder } from '@platform/store';
import { appName } from '@platform/texts';
import { expect, it } from 'vitest';
import { currentDataFolder } from './data-folder.ts';

const start = (...switches: string[]) => ({
  getPath: () => 'folder of the test',
  commandLine: { hasSwitch: (name: string) => switches.includes(name) },
});
type App = Parameters<typeof currentDataFolder>[0];
const folderOf = (app: object, isSelfTest = false) => currentDataFolder(app as App, isSelfTest);

// Which folder that is on which system, is tested in packages/store.
it('is the one that the store knows for this computer', () => {
  const computer = { platform: process.platform, env: process.env, home: homedir() };
  expect(folderOf(start())).toBe(dataFolder(computer, appName));
});

it('is a folder of their own for tests and for the self-test', () => {
  expect(folderOf(start('user-data-dir'))).toBe('folder of the test');
  expect(folderOf(start(), true)).toBe('folder of the test');
});
