import { spawnSync } from 'node:child_process';
import path from 'node:path';

// Part of "pnpm test". The guards run on the computer of a session, which is
// Linux; they use "flock", which macOS and Windows do not have.
if (process.platform === 'linux') {
  const { status, error } = spawnSync('bash', [path.join(import.meta.dirname, 'guards.test.sh')], {
    stdio: 'inherit',
  });
  if (error) throw error;
  process.exitCode = status ?? 1;
} else {
  console.log('guards.test.sh: not run here, the guards exist for Linux only');
}
