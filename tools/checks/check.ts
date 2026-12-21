import { spawn } from 'node:child_process';
import path from 'node:path';

// "pnpm check": types, lint, format and import boundaries of the repository.
// Every step runs, also when another one fails.
const root = path.resolve(import.meta.dirname, '../..');
const environments = ['pure', 'node', 'web', 'preload', 'test'];

interface Step {
  readonly name: string;
  readonly script: string;
  readonly args: readonly string[];
}

const steps: readonly Step[] = [
  ...environments.map((name) => ({
    name: `types (${name})`,
    script: 'node_modules/typescript/bin/tsc',
    args: ['--project', `tsconfig/${name}.json`],
  })),
  { name: 'lint', script: 'tools/checks/lint.ts', args: [] },
  {
    name: 'format',
    script: 'node_modules/prettier/bin/prettier.cjs',
    args: ['--check', '--log-level', 'warn', '.'],
  },
  {
    name: 'imports',
    script: 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs',
    args: ['--config', '.dependency-cruiser.mjs', 'packages', 'apps'],
  },
];

function run({ name, script, args }: Step): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn(process.execPath, [script, ...args], { cwd: root });
    let output = '';
    const collect = (data: Buffer) => {
      output += data.toString();
    };
    child.stdout.on('data', collect);
    child.stderr.on('data', collect);
    child.on('error', reject);
    child.on('close', (code) => {
      const passed = code === 0;
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`${passed ? 'ok    ' : 'FAILED'} ${name} (${seconds} s)`);
      if (!passed) console.log(output);
      resolve(passed);
    });
  });
}

const passed = await Promise.all(steps.map(run));
if (passed.includes(false)) process.exitCode = 1;
