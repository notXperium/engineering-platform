import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { shippedPackages } from '../../apps/desktop/scripts/third-party-notices.ts';
import { copyRepository } from './repository-copy.ts';

it('the list of licences contains what apps/desktop itself depends on', { timeout: 60_000 }, () => {
  const copy = copyRepository();
  try {
    // Any package will do that the lockfile already knows.
    const name = 'picomatch';
    const lockfile = path.join(copy.folder, 'pnpm-lock.yaml');
    const locked = readFileSync(lockfile, 'utf8');
    const version = new RegExp(`^ {2}${name}@([\\d.]+):$`, 'm').exec(locked)?.[1] ?? '';
    const desktop = path.join(copy.folder, 'apps/desktop');
    const manifest = path.join(desktop, 'package.json');
    const content = JSON.parse(readFileSync(manifest, 'utf8')) as object;
    writeFileSync(manifest, JSON.stringify({ ...content, dependencies: { [name]: version } }));
    writeFileSync(
      lockfile,
      locked.replace(
        /^ {2}apps\/desktop:$/m,
        `$&\n    dependencies:\n      ${name}:\n        specifier: ${version}\n        version: ${version}`,
      ),
    );
    expect(shippedPackages(desktop).map((shipped) => shipped.name)).toContain(name);
  } finally {
    copy.remove();
  }
});
