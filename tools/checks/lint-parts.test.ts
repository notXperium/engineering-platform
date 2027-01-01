import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { expect, it } from 'vitest';
import { filesToLint, inParts, largestPart } from './lint-parts.ts';
import { root } from './repository-copy.ts';

// A guard against a run that hangs; on a quiet computer this takes 2 s.
const timeout = 120_000;

it(
  'checks every file that the settings of ESLint apply to, each in one part',
  { timeout },
  async () => {
    const files = execFileSync(
      'git',
      ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 ** 2 },
    )
      .split('\0')
      .filter(Boolean)
      .map((file) => path.join(root, file))
      .filter((file) => existsSync(file));
    // Asks about every single file, without the search that lint.ts relies on.
    const eslint = new ESLint({ cwd: root });
    const expected: string[] = [];
    for (const file of files) {
      if (await eslint.calculateConfigForFile(file)) expected.push(file);
    }

    const parts = inParts(await filesToLint(root));
    expect(parts.flat().sort()).toEqual(expected.sort());
    expect(expected).toContain(path.join(root, 'eslint.config.mjs'));
    expect(expected).toContain(path.join(root, 'tools/checks/lint.ts'));
  },
);

it('keeps every part small enough for one process', { timeout }, async () => {
  for (const part of inParts(await filesToLint(root))) {
    const size = part.reduce((sum, file) => sum + statSync(file).size, 0);
    expect(part.length === 1 || size <= largestPart, part[0]).toBe(true);
  }
});
