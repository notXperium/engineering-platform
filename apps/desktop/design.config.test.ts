import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { designFiles } from './design.config.ts';

const files = [...designFiles()].map(([file, content]) => ({
  name: path.basename(file),
  file,
  content,
}));

// Differs? Run "pnpm --filter @platform/desktop design".
it.each(files)('$name in packages/ui is what docs/design gives', ({ file, content }) => {
  expect(readFileSync(file, 'utf8')).toBe(content);
});

it('writes all roles for light and dark under the same names', () => {
  const css = files.find(({ name }) => name === 'tokens.css')?.content ?? '';
  const [, light = '', ...dark] = css.split(/color-scheme: (?:light|dark);/);
  const roles = (block: string) =>
    [...block.matchAll(/--color-(?!palette)[a-z-]+(?=:)/g)].map(([name]) => name);
  expect(roles(light)).toHaveLength(58);
  expect(dark.map(roles)).toEqual([roles(light), roles(light)]);
});
