import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';
import { renderNotices, shippedPackages } from './third-party-notices.ts';

it('lists everything that ships, with font, icons and their texts', { timeout: 60_000 }, () => {
  const packages = shippedPackages();
  expect(packages.map((shipped) => shipped.name)).toEqual(
    expect.arrayContaining([
      '@carbon/icons',
      '@ibm/plex-mono',
      '@ibm/plex-sans',
      'electron',
      'react',
      'react-dom',
      'zod',
    ]),
  );
  const text = renderNotices(packages);
  expect(text).toContain('Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"');
  expect(text).toContain('SIL OPEN FONT LICENSE Version 1.1');
  expect(text).toContain('Carbon Icons, Copyright IBM Corp., Apache-2.0');
});

it('fails for a package without a licence text', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'notices-'));
  try {
    const shipped = { name: 'x', version: '1.0.0', license: 'MIT', folder };
    expect(() => renderNotices([shipped])).toThrow('x has no licence text');
  } finally {
    rmSync(folder, { recursive: true });
  }
});
