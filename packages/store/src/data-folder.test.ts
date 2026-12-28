import { describe, expect, it } from 'vitest';
import { dataFolder } from './index.ts';

describe('the data folder', () => {
  it.each([
    ['darwin', '/Users/jürgen', '/Users/jürgen/Library/Application Support/App'],
    ['linux', '/home/jürgen', '/home/jürgen/.local/share/App'],
    ['win32', 'C:\\Users\\Jürgen', 'D:\\Local\\App'],
  ])('is the usual one on %s', (platform, home, expected) => {
    const env = { LOCALAPPDATA: 'D:\\Local' };
    expect(dataFolder({ platform, env, home }, 'App')).toBe(expected);
  });

  it('is found on Windows without the variable as well', () => {
    const computer = { platform: 'win32', env: {}, home: 'C:\\Users\\Jürgen' };
    expect(dataFolder(computer, 'App')).toBe('C:\\Users\\Jürgen\\AppData\\Local\\App');
  });
});
