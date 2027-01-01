import { describe, expect, it } from 'vitest';
import { checkPath, folded, withNumber } from './paths.ts';

const isRefused = (path: string, system: typeof process.platform): boolean => {
  try {
    checkPath(path, system);
    return false;
  } catch {
    return true;
  }
};

describe('a path', () => {
  // Windows would write into another file, to a device, or under another name.
  it.each(['a:b', 'a\\..\\..\\b', 'nul', 'COM1.txt', 'a.', 'a ', 'a?', 'a|b'])(
    'is refused on Windows, and only there: %s',
    (name) => {
      expect(isRefused(`files/${name}`, 'win32')).toBe(true);
      expect(isRefused(`files/${name}/inside`, 'win32')).toBe(true);
      expect(isRefused(`files/${name}`, 'darwin')).toBe(false);
    },
  );

  it.each(['files', 'files/', 'other/a', 'files/..', 'files/a/../../b', 'files/a\0b'])(
    'is refused everywhere: %j',
    (path) => {
      for (const system of ['linux', 'darwin', 'win32'] as const) {
        expect(isRefused(path, system)).toBe(true);
      }
    },
  );

  it('has names of 255 bytes at most', () => {
    expect(isRefused(`files/${'\u00e4'.repeat(127)}a`, 'linux')).toBe(false);
    expect(isRefused(`files/${'\u00e4'.repeat(128)}`, 'linux')).toBe(true);
  });
});

it('a number comes before the ending, and a name that begins with a period has none', () => {
  expect(withNumber('files/a.b/case.v1.step', 2)).toBe('files/a.b/case.v1-2.step');
  expect(withNumber('files/a.b/README', 3)).toBe('files/a.b/README-3');
  expect(withNumber('files/.hidden', 2)).toBe('files/.hidden-2');
});

it('capital letters and the normal form make no difference', () => {
  expect(folded('GERA\u0308T.Step')).toBe(folded('ger\u00e4t.STEP'));
});
