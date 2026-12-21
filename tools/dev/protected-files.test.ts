import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { changedFiles, judge, protectedAmong } from './protected-files.ts';

describe('the protected files', () => {
  it.each([
    '.github/workflows/checks.yml',
    '.claude/settings.json',
    'CLAUDE.md',
    'docs/architecture/04-code-aufbau.md',
    'eslint.config.mjs',
    '.dependency-cruiser.mjs',
    'tsconfig/base.json',
    'tsconfig.json',
    'packages/core/tsconfig.json',
    'packages/core/eslint.config.js',
    '.prettierrc.json',
    '.prettierignore',
    'package.json',
    'pnpm-workspace.yaml',
    'vitest.config.ts',
    'apps/desktop/e2e/vitest.config.ts',
    'tools/checks/check.ts',
    'tools/dev/protected-files.ts',
    'tools/dev/git-remote.sh',
    'tools/handmodell-check/src/check.ts',
    'apps/desktop/scripts/self-test.ts',
    'packages/core/CLAUDE.md',
    '.mcp.json',
  ])('contain %s', (file) => {
    expect(protectedAmong([file])).toEqual([file]);
  });

  it.each([
    'packages/core/src/model/index.ts',
    'packages/core/package.json',
    'pnpm-lock.yaml',
    'docs/plan/v0.1a/ap02-bericht.md',
    'docs/STATUS.md',
    'apps/desktop/src/main/index.ts',
  ])('do not contain %s', (file) => {
    expect(protectedAmong([file])).toEqual([]);
  });

  it('contain every setting of a tool that lies in the root folder', () => {
    const root = path.resolve(import.meta.dirname, '../..');
    const files = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
      .split('\n')
      .filter((file) => file !== '' && !file.includes('/'));
    const free = files.filter((file) => protectedAmong([file]).length === 0);
    expect(free).toEqual(['.gitignore', 'README.md', 'pnpm-lock.yaml']);
  });
});

describe('the changed files of a pull request', () => {
  /** Answers like GitHub: at most 100 entries a page, the rest on further pages. */
  function gitHubWith(entries: readonly object[]): (address: string) => unknown {
    return (address) => {
      const { pathname, searchParams } = new URL(address, 'https://api.github.test');
      expect(pathname).toBe('/repos/owner/name/pulls/7/files');
      const size = Math.min(Number(searchParams.get('per_page') ?? 30), 100);
      const page = Number(searchParams.get('page') ?? 1);
      return entries.slice((page - 1) * size, page * size);
    };
  }
  const plain = Array.from({ length: 100 }, (_, index) => ({ filename: `docs/${String(index)}` }));

  it('include those on the second page', () => {
    const files = changedFiles(
      gitHubWith([...plain, { filename: 'CLAUDE.md' }]),
      'owner/name',
      '7',
    );
    expect(files).toHaveLength(101);
    expect(judge(files, []).passed).toBe(false);
  });

  it('include the old name of a renamed file', () => {
    const renamed = { filename: 'docs/old-rules.md', previous_filename: 'CLAUDE.md' };
    const files = changedFiles(gitHubWith([renamed]), 'owner/name', '7');
    expect(files).toEqual(['docs/old-rules.md', 'CLAUDE.md']);
    expect(judge(files, []).passed).toBe(false);
  });
});

describe('a pull request', () => {
  const files = ['packages/core/src/x.ts', 'eslint.config.mjs'];

  it('fails if it changes a protected file without the label', () => {
    const { passed, text } = judge(files, ['voll']);
    expect(passed).toBe(false);
    expect(text).toContain('eslint.config.mjs');
    expect(text).not.toContain('packages/core/src/x.ts');
  });

  it('passes with the label "regeln"', () => {
    expect(judge(files, ['regeln']).passed).toBe(true);
  });

  it('passes without the label if no protected file is changed', () => {
    expect(judge(['packages/core/src/x.ts'], []).passed).toBe(true);
  });
});
