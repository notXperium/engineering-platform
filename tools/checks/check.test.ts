import { spawnSync } from 'node:child_process';
import { cpSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copyRepository } from './repository-copy.ts';
import type { RepositoryCopy } from './repository-copy.ts';

const fixtures = path.join(import.meta.dirname, 'fixtures');

/** Broken rule: [file in "violations", place in the repository, expected in the output]. */
const violations = [
  ['any.ts', 'packages/ui/src', '@typescript-eslint/no-explicit-any'],
  ['ts-ignore.ts', 'packages/ui/src', '@typescript-eslint/ban-ts-comment'],
  ['disable-without-reason.ts', 'packages/ui/src', 'is disabled without a reason'],
  ['settings-in-file.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['promise-without-await.test.ts', 'packages/core/src/model', 'no-floating-promises'],
  ['void-promise.ts', 'packages/ui/src', 'no-floating-promises'],
  ['skip.test.ts', 'packages/core/src/model', 'Tests are not switched off'],
  ['only.test.ts', 'packages/core/src/model', 'Tests are not switched off'],
  ['skip-option.test.ts', 'packages/core/src/model', 'Tests are not switched off'],
  ['text-in-component.tsx', 'packages/ui/src', 'Texts come from packages/texts'],
  ['clock.ts', 'packages/core/src/engine', 'Clock and chance come through a port'],
  ['core-imports-node.ts', 'packages/core/src/model', 'core-imports-only-what-it-may'],
  [
    'module-imports-module.ts',
    'packages/modules/requirements/src/model',
    'module/model-imports-only-what-it-may',
  ],
] as const;

let copy: RepositoryCopy;

function check(): { status: number | null; output: string } {
  const { status, stdout } = spawnSync(process.execPath, ['tools/checks/check.ts'], {
    cwd: copy.folder,
    encoding: 'utf8',
  });
  return { status, output: stdout };
}

beforeAll(() => {
  copy = copyRepository();
});
afterAll(() => {
  copy.remove();
});

describe('pnpm check', { timeout: 180_000 }, () => {
  it('passes on the repository, also with an "eslint-disable" that gives a reason', () => {
    cpSync(
      path.join(fixtures, 'allowed-disable.ts'),
      path.join(copy.folder, 'packages/ui/src/allowed-disable.ts'),
    );
    const { status, output } = check();
    expect(output).not.toContain('FAILED');
    expect(status).toBe(0);
  });

  it('fails for every single broken rule', () => {
    for (const [file, place] of violations) {
      cpSync(path.join(fixtures, 'violations', file), path.join(copy.folder, place, file));
    }
    const { status, output } = check();
    expect(status).toBe(1);
    for (const [file, , expected] of violations) {
      expect(complaintsAbout(file, output), file).toContain(expected);
    }
  });
});

/** ESLint names a file once above its complaints, dependency-cruiser in every line. */
function complaintsAbout(file: string, output: string): string {
  const blocks = output.split(/\n\s*\n/);
  return [
    ...blocks.filter((block) => block.trim().split('\n')[0]?.endsWith(file)),
    ...output.split('\n').filter((line) => line.includes(`${file} →`)),
  ].join('\n');
}
