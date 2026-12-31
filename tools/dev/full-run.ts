import { spawn, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  closeSync,
  ftruncateSync,
  openSync,
  readFileSync,
  writeSync,
} from 'node:fs';
import { constants, tmpdir } from 'node:os';
import path from 'node:path';

// Runs a full run of the tests, one at a time for the whole computer.
//
// Why: several agents work at the same time in separate working directories on
// the same computer. Two full runs beside each other make tests fail at time
// limits, although nothing is wrong. "pnpm test" and "pnpm test:app" start
// through this script; the second one waits and says for whom.
//
// Usage:
//   node tools/dev/full-run.ts <program> [arguments]
//   node tools/dev/full-run.ts --shell "<command> && <command>" [arguments]
//
// The lock is one of the kernel, as in git-remote.sh, on a file that all working
// directories share. The command holds it together with this script: the kernel
// gives it free as soon as both have ended, however they did. "flock" exists on
// Linux only, and only there do agents work. On other systems, and in the runs at
// GitHub, where every run has a computer of its own, nothing is locked and
// nothing ever waits.
//
// Every run leaves one line of JSON in a log beside the lock.

interface Run {
  /** When it was called; it began to run `waitedSeconds` later. */
  readonly start: string;
  /** "pnpm test" */
  readonly name: string;
  readonly command: string;
  /** The working directory of the repository. */
  readonly folder: string;
  readonly process: number;
}

const { env } = process;
/** Not "tmpdir()" on Linux: each session could have its own. */
const shared = process.platform === 'linux' ? '/tmp' : tmpdir();
const lockFile = env['PLATFORM_FULL_RUN_LOCK'] ?? path.join(shared, 'platform-full-run.lock');
const logFile = env['PLATFORM_FULL_RUN_LOG'] ?? path.join(shared, 'platform-full-runs.jsonl');
/** Longer than three full runs of "pnpm test:app" in a row. */
const longestWait = Number(env['PLATFORM_FULL_RUN_WAIT'] ?? 3600);
const isLocked = process.platform === 'linux' && env['GITHUB_ACTIONS'] !== 'true';

/** As in git-remote.sh: nothing was run, because the lock did not come. */
const NO_LOCK = 75;

const [first = '', ...rest] = process.argv.slice(2);
const inShell = first === '--shell';
const [program = '', ...args] = inShell ? [rest.join(' ')] : [first, ...rest];
if (program === '') {
  console.error('usage: node tools/dev/full-run.ts [--shell] <command> [arguments]');
  process.exit(64);
}

const called = performance.now();
const command = [program, ...args].join(' ');
const script = env['npm_lifecycle_event'];
const own: Run = {
  start: new Date().toISOString(),
  name: script === undefined || script === '' ? command : `pnpm ${script}`,
  command,
  folder: path.resolve(import.meta.dirname, '../..'),
  process: process.pid,
};
const say = (text: string) => {
  console.error(`[full run] ${text}`);
};
const seconds = (from: number) => Math.round(performance.now() - from) / 1000;
const describe = ({ name, folder, start, process: id }: Run) =>
  `"${name}" in ${folder} (process ${String(id)}, called at ${start})`;

function log(run: Run, waited: number | null, ran: number | null, exit: number | string): void {
  const { start, name, folder } = run;
  const line = { start, waitedSeconds: waited, ranSeconds: ran, name, command: run.command };
  appendFileSync(logFile, `${JSON.stringify({ ...line, folder, exit })}\n`);
}

/** Who has the lock, or had it last and did not live to clear the file. */
function readHolder(): Run | undefined {
  try {
    return JSON.parse(readFileSync(lockFile, 'utf8')) as Run;
  } catch {
    // Empty: nobody, or somebody who has it only since this moment.
    return undefined;
  }
}

/** "flock" with an open file locks it for everyone who has that same opening of it. */
function lockNow(file: number): boolean {
  const { status, error } = spawnSync('flock', ['--nonblock', '3'], {
    stdio: ['ignore', 'inherit', 'inherit', file],
  });
  if (error) throw error;
  if (status !== 0 && status !== 1) throw new Error(`"flock" ended with ${String(status)}`);
  return status === 0;
}

/** False if it did not come in time. */
function waitForLock(file: number): Promise<boolean> {
  let told: string | undefined;
  const tell = () => {
    const holder = readHolder();
    const who = holder ? describe(holder) : 'another full run';
    if (who === told) return;
    told = who;
    say(`waiting for ${who}. At most ${String(longestWait)} seconds in all.`);
  };
  tell();
  const watching = setInterval(tell, 1000);
  return new Promise((resolve, reject) => {
    const waiting = spawn('flock', ['--timeout', String(longestWait), '3'], {
      stdio: ['ignore', 'inherit', 'inherit', file],
    });
    waiting.on('error', reject);
    waiting.on('exit', (status) => {
      clearInterval(watching);
      if (status === 0 || status === 1) resolve(status === 0);
      else reject(new Error(`"flock" ended with ${String(status)}`));
    });
  });
}

async function takeLock(): Promise<number> {
  const file = openSync(lockFile, 'a+');
  if (!lockNow(file) && !(await waitForLock(file))) {
    const holder = readHolder();
    say(
      `NOT RUN: ${own.name} has waited for ${String(longestWait)} seconds, and ` +
        `${holder ? describe(holder) : 'another full run'} is still going on.`,
    );
    log(own, seconds(called), 0, NO_LOCK);
    process.exit(NO_LOCK);
  }
  const before = readHolder();
  if (before) {
    say(`taking over the lock of ${describe(before)}, which has ended without giving it back.`);
    log(before, null, null, 'broken off');
  }
  ftruncateSync(file);
  writeSync(file, JSON.stringify(own));
  return file;
}

const lock = isLocked ? await takeLock() : undefined;
const waited = isLocked ? seconds(called) : 0;
if (waited >= 1) say(`going on after ${waited.toFixed(0)} seconds.`);

const began = performance.now();
const child = spawn(program, args, {
  stdio: ['inherit', 'inherit', 'inherit', ...(lock === undefined ? [] : [lock])],
  shell: inShell,
});
// Ctrl+C reaches the command by itself, and this script stays until it has ended.
process.on('SIGINT', () => undefined);
for (const signal of ['SIGTERM', 'SIGHUP'] as const) {
  process.on(signal, () => {
    child.kill(signal);
  });
}

const end = (exit: number) => {
  log(own, waited, seconds(began), exit);
  if (lock !== undefined) {
    ftruncateSync(lock);
    closeSync(lock);
  }
  process.exitCode = exit;
};
child.on('error', (error) => {
  say(`${program}: ${error.message}`);
  end(127);
});
child.on('exit', (code, signal) => {
  // As a shell says it: 128 and the number of the signal.
  end(code ?? 128 + (signal ? constants.signals[signal] : 0));
});
