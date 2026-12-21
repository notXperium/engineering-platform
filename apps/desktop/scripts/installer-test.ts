import { spawnSync } from 'node:child_process';
import { globSync } from 'node:fs';
import path from 'node:path';
import { appName } from '@platform/texts';

// Windows only: installs the application silently, as the user would with a
// double click, and starts the installed program with the self-test.
const [installer] = globSync(path.resolve(import.meta.dirname, '../dist/*.exe'));
if (!installer) throw new Error('No installer in dist');
const installed = spawnSync(installer, ['/S'], { stdio: 'inherit', timeout: 120_000 });
if (installed.error) throw installed.error;
if (installed.status !== 0) throw new Error(`Installer ended with ${String(installed.status)}`);

const machineName = appName.toLowerCase();
const program = path.join(
  process.env['LOCALAPPDATA'] ?? '',
  'Programs',
  machineName,
  `${machineName}.exe`,
);
console.log(`Installed: ${program}`);
const test = spawnSync(
  process.execPath,
  [path.join(import.meta.dirname, 'self-test.ts'), program],
  { stdio: 'inherit' },
);
process.exitCode = test.status ?? 1;
