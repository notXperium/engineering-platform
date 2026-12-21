import { spawnSync } from 'node:child_process';

// Runs a command. On a Linux computer without a screen, such as the computer of
// a session, it gets a virtual one.
// Usage: node scripts/with-display.ts <command> [arguments]
const command = process.argv.slice(2);
const needsDisplay = process.platform === 'linux' && !process.env['DISPLAY'];
const [program = '', ...args] = needsDisplay
  ? ['xvfb-run', '--auto-servernum', '--server-args=-screen 0 1920x1080x24', ...command]
  : command;
const { status, error } = spawnSync(program, args, {
  stdio: 'inherit',
  // The programs of the workspace are ".cmd" files on Windows.
  shell: process.platform === 'win32',
});
if (error) throw error;
process.exitCode = status ?? 1;
