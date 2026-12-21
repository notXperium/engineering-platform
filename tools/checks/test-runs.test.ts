import { spawnSync } from 'node:child_process';
import { cpSync, globSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copyRepository } from './repository-copy.ts';
import type { RepositoryCopy } from './repository-copy.ts';

const skippedTests = path.join(import.meta.dirname, 'fixtures/skipped-tests');

/** The two runs: "pnpm test" and "pnpm test:app". */
const runs = [
  { name: 'pnpm test', config: 'vitest.config.ts', place: 'packages/core/src/model' },
  { name: 'pnpm test:app', config: 'tools/checks/app-tests.config.ts', place: 'apps/desktop/e2e' },
];

/** Places where nobody has put a test yet, but might. */
const unusualPlaces = [
  'packages/ui/x.test.ts',
  'packages/modules/kernel/src/ui/pages/x.test.tsx',
  'apps/desktop/x.test.ts',
  'apps/desktop/src/renderer/x.test.tsx',
  'apps/desktop/scripts/x.test.tsx',
  'apps/desktop/e2e/flows/x.test.ts',
  'apps/desktop/e2e/x.test.tsx',
  'tools/checks/x.test.tsx',
  'tools/handmodell-check/x.test.ts',
];

let copy: RepositoryCopy;

beforeAll(() => {
  copy = copyRepository();
});
afterAll(() => {
  copy.remove();
});

function start(...args: string[]): { status: number | null; output: string } {
  const { status, stdout, stderr } = spawnSync(process.execPath, args, {
    cwd: copy.folder,
    encoding: 'utf8',
  });
  return { status, output: stdout + stderr };
}

const vitest = 'node_modules/vitest/vitest.mjs';

/** All files a command names, as paths in the copy. */
function testFilesIn(output: string): string[] {
  return output
    .split(/\r?\n/)
    .filter((line) => /\.test\.tsx?$/.test(line))
    .map((line) => path.relative(copy.folder, path.resolve(copy.folder, line)))
    .map((file) => file.replaceAll(path.sep, '/'))
    .filter((file) => !file.includes('node_modules/'))
    .sort();
}

it('every test file is checked and belongs to exactly one run', { timeout: 60_000 }, () => {
  for (const file of unusualPlaces) {
    mkdirSync(path.dirname(path.join(copy.folder, file)), { recursive: true });
    writeFileSync(
      path.join(copy.folder, file),
      "import { it } from 'vitest';\nit('x', () => {});\n",
    );
  }
  const files = globSync('**/*.test.{ts,tsx}', {
    cwd: copy.folder,
    exclude: ['**/node_modules', 'tools/checks/fixtures'],
  });
  const expected = testFilesIn(files.join('\n'));
  expect(expected).toEqual(expect.arrayContaining(unusualPlaces));

  const run = runs.flatMap(({ config }) =>
    testFilesIn(start(vitest, 'list', '--filesOnly', `--config=${config}`).output),
  );
  expect(run.sort()).toEqual(expected);

  const { output } = start(
    'node_modules/typescript/bin/tsc',
    '--project',
    'tsconfig/test.json',
    '--listFilesOnly',
  );
  expect(testFilesIn(output)).toEqual(expected);
});

describe.each(runs)('$name', { timeout: 60_000 }, ({ config, place }) => {
  it.each(readdirSync(skippedTests))('fails because of a test that did not run: %s', (file) => {
    cpSync(path.join(skippedTests, file), path.join(copy.folder, place, file));
    const { status, output } = start(vitest, 'run', `--config=${config}`, file);
    expect(output).toContain('did not run');
    expect(status).toBe(1);
  });

  it('passes if every test runs', () => {
    writeFileSync(
      path.join(copy.folder, place, 'complete.test.ts'),
      "import { it } from 'vitest';\nit('runs', () => {});\n",
    );
    expect(start(vitest, 'run', `--config=${config}`, 'complete.test.ts').status).toBe(0);
  });
});
