import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { contentPolicy, isExternalAddress, resolvePage } from './page-address.ts';

const folder = path.resolve('renderer');

describe('resolvePage', () => {
  it('finds files inside the folder', () => {
    expect(resolvePage(folder, 'app://window/assets/a%20b.js')).toBe(
      path.join(folder, 'assets', 'a b.js'),
    );
  });

  it.each([
    'app://window/../secret',
    'app://window/%2e%2e/secret',
    'app://window/..%2fsecret',
    'app://window/%2e%2e%2f%2e%2e%2fsecret',
    'app://window/a%00b',
    'app://window/%zz',
    'app://window/',
    'no address',
  ])('never leaves the folder: %s', (address) => {
    const file = resolvePage(folder, address);
    expect(file === undefined || file.startsWith(folder + path.sep)).toBe(true);
  });

  it('refuses encoded steps out of the folder', () => {
    expect(resolvePage(folder, 'app://window/..%2f..%2fsecret')).toBeUndefined();
  });
});

it('hands only web addresses to the browser of the user', () => {
  expect(isExternalAddress('https://example.com')).toBe(true);
  expect(isExternalAddress('file:///etc/passwd')).toBe(false);
  expect(isExternalAddress('smb://server/share')).toBe(false);
  expect(isExternalAddress('nonsense')).toBe(false);
});

it('allows no inline code and no foreign source', () => {
  expect(contentPolicy).toContain("default-src 'none'");
  expect(contentPolicy).not.toMatch(/unsafe|https?:|data:|\*/);
});
