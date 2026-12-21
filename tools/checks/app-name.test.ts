import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { appName } from '../../packages/texts/src/index.ts';

it('the name of the application stands in one place of the code', () => {
  const root = path.resolve(import.meta.dirname, '../..');
  const files = execFileSync('git', ['ls-files', 'packages', 'apps', '.github'], {
    cwd: root,
    encoding: 'utf8',
  })
    .split('\n')
    .filter((file) => /\.(tsx?|mjs|json|html|yml)$/.test(file));
  const named = files.filter((file) =>
    new RegExp(`\\b${appName}\\b`).test(readFileSync(path.join(root, file), 'utf8')),
  );
  expect(named).toEqual(['packages/texts/src/app-name.ts']);
});
