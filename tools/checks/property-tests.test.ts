import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '../..');

it('a violated property makes the test run fail', { timeout: 60_000 }, () => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [
      'node_modules/vitest/vitest.mjs',
      'run',
      '--config=tools/checks/fixtures/vitest.config.ts',
      '--no-color',
    ],
    { cwd: root, encoding: 'utf8' },
  );
  const output = stdout + stderr;
  expect(output).toContain('Property failed after');
  expect(output).toContain('seed: 20261221');
  expect(output).toMatch(/Tests +1 failed \(1\)/);
  expect(status).toBe(1);
});
