import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ownText,
  renderNotices,
  shippedPackages,
  textsFromElsewhere,
} from './third-party-notices.ts';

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

describe('the texts from elsewhere', { timeout: 60_000 }, () => {
  const packages = shippedPackages();
  /** What the list says about one package. */
  const section = (name: string) =>
    renderNotices(packages)
      .split('='.repeat(72))
      .find((part) => part.trimStart().startsWith(`${name} `));

  it('stand in the list, as do the source and the licence of ELK', () => {
    expect(section('react-compiler-runtime')).toContain('MIT License');
    expect(section('react-compiler-runtime')).toContain(
      'Copyright (c) Meta Platforms, Inc. and affiliates.',
    );
    expect(section('elkjs')).toContain('Source: https://github.com/kieler/elkjs');
    expect(section('elkjs')).toContain('Eclipse Public License - v 2.0');
  });

  it('are the only thing that keeps the build from failing', () => {
    expect(() => renderNotices(packages, {})).toThrow('react-compiler-runtime has no licence text');
  });

  it('are needed, every one of them', () => {
    const needed = packages.filter((shipped) => ownText(shipped) === undefined);
    expect(Object.keys(textsFromElsewhere)).toEqual(needed.map(({ name }) => name));
  });
});
