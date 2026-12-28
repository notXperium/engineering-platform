import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { launchArguments, packagedApp } from './packaged-app.ts';

// Starts the built application, waits until its window shows "app.info", and
// prints what it showed. Leaves self-test.txt and window.png in dist/self-test.
// Usage: node scripts/self-test.ts [path of another program to test]
const program = process.argv[2] ?? packagedApp();
const folder = path.resolve(import.meta.dirname, '../dist/self-test');
rmSync(folder, { recursive: true, force: true });

const { status, error } = spawnSync(program, [...launchArguments, `--self-test=${folder}`], {
  stdio: 'inherit',
  timeout: 90_000,
});
if (error) throw error;

console.log(readFileSync(path.join(folder, 'self-test.txt'), 'utf8').trim());
console.log(`Picture of the window: ${path.join(folder, 'window.png')}`);
process.exitCode = status ?? 1;
