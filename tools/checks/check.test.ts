import { spawnSync } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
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
  ['skip-in-shared-suite.ts', 'packages/testing/src', 'Tests are not switched off'],
  ['other-ending.mts', 'packages/ui/src', 'Source files end in .ts or .tsx'],
  ['other-ending.cts', 'packages/ui/src', 'Source files end in .ts or .tsx'],
  ['plain-javascript.js', 'packages/core/src/model', 'Source files end in .ts or .tsx'],
  ['settings-over-lines.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['disable-for-whole-file.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['settings-with-allowed-words.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['disable-file-with-allowed-words.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['disable-without-rule-name.ts', 'packages/ui/src', 'settings for ESLint in a file'],
  ['text-in-braces.tsx', 'packages/ui/src', 'Texts come from packages/texts'],
  ['text-in-backticks.tsx', 'packages/ui/src', 'Texts come from packages/texts'],
  ['label-in-braces.tsx', 'packages/ui/src', 'Texts come from packages/texts'],
  ['text-in-component.tsx', 'packages/ui/src', 'Texts come from packages/texts'],
  ['clock.ts', 'packages/core/src/engine', 'Clock and chance come through a port'],
  ['clock-by-global-object.ts', 'packages/core/src/engine', 'Clock and chance come through a port'],
  ['host-uses-node.ts', 'packages/host/src', 'The service reaches Node through "store"'],
  [
    'relative-import-leaves-package.ts',
    'packages/modules/kernel/src/ui',
    'packages-import-each-other-by-name',
  ],
  ['core-imports-node.ts', 'packages/core/src/model', 'core-imports-only-what-it-may'],
  [
    'module-imports-module.ts',
    'packages/modules/requirements/src/model',
    'module/model-imports-only-what-it-may',
  ],
] as const;

/** What the rules must let through: [file in "allowed", its path in the repository]. */
const allowed = [
  ['disable-with-reason.ts', 'packages/ui/src/disable-with-reason.ts'],
  ['comment-about-eslint.ts', 'packages/ui/src/comment-about-eslint.ts'],
  // A folder "tools" of a package is not the folder "tools" of the repository.
  ['tool-of-the-package.ts', 'packages/ui/src/tools/select.ts'],
  ['uses-tool-of-the-package.ts', 'packages/ui/src/uses-tool-of-the-package.ts'],
  // The service uses "store", and "store" uses Node.
  ['store-uses-node.ts', 'packages/store/src/uses-node.ts'],
  ['host-uses-store.ts', 'packages/host/src/uses-store.ts'],
  ['testing-uses-reference-schema.ts', 'packages/testing/src/reference-schema.ts'],
] as const;

let copy: RepositoryCopy;

/** Never in place of a file the repository has: the others would miss what it exports. */
function addToCopy(fixture: string, place: string): void {
  const target = path.join(copy.folder, place);
  if (existsSync(target)) {
    throw new Error(`${place} exists in the repository. Give the sample another name in the copy.`);
  }
  cpSync(path.join(fixtures, fixture), target);
}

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

/**
 * A guard against a run that hangs, not a limit of the application. Each test runs
 * "pnpm check" once, in full. The measure is the slower test on the slowest
 * computer, macOS at GitHub: 88 to 207 s in 13 runs up to 2027-01-01, growing with
 * the repository. The guard stays at twice the longest run or more.
 * It cannot interrupt: the tests block their process, so a slow one fails only
 * when its check has ended. What never ends is stopped by "timeout-minutes" of
 * the job at GitHub.
 */
const longestCheck = 600_000;

describe('pnpm check', { timeout: longestCheck }, () => {
  it('passes on the repository, also with everything that is allowed', () => {
    for (const [file, place] of allowed) {
      addToCopy(path.join('allowed', file), place);
    }
    const { status, output } = check();
    expect(output).not.toContain('FAILED');
    expect(status).toBe(0);
  });

  it('fails for every single broken rule', () => {
    for (const [file, place] of violations) {
      addToCopy(path.join('violations', file), path.join(place, file));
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
