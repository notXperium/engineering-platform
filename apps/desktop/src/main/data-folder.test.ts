import path from 'node:path';
import { expect, it } from 'vitest';
import { dataFolder } from './data-folder.ts';

const home = path.join('home', 'ada');
const appName = 'Sample';

// 06-speicher.md, section 1
it.each([
  ['darwin', {}, path.join(home, 'Library', 'Application Support', appName)],
  ['win32', { LOCALAPPDATA: path.join('local', 'data') }, path.join('local', 'data', appName)],
  ['win32', {}, path.join(home, 'AppData', 'Local', appName)],
  ['linux', {}, path.join(home, '.local', 'share', appName)],
] as const)('on %s with %j', (platform, environment, folder) => {
  expect(dataFolder({ platform, home, environment, appName })).toBe(folder);
});

it('is the folder that a test has set', () => {
  const instead = path.join('tmp', 'test');
  expect(dataFolder({ platform: 'darwin', home, environment: {}, appName, instead })).toBe(instead);
});
