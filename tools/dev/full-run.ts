import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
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
// gives it free as soon as both have ended, however they did. The file says who
// has the lock, or who had it last. "flock" exists on Linux only, and only there
// do agents work. On other systems, and in the runs at GitHub, where every run
// has a computer of its own, nothing is locked and nothing ever waits. A run that
// is started inside of the run with the lock belongs to it and does not wait.
//
// A signal that ends this script, as when an agent has no more time, ends
// everything that the command has started; the script goes last.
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
  /** When it ended. What it has left running can still have the lock. */
  readonly ended?: string;
}

const { env } = process;
/** Not "tmpdir()" on Linux: each session could have its own. */
const shared = process.platform === 'linux' ? '/tmp' : tmpdir();
const lockFile = env['PLATFORM_FULL_RUN_LOCK'] ?? path.join(shared, 'platform-full-run.lock');
const logFile = env['PLATFORM_FULL_RUN_LOG'] ?? path.join(shared, 'platform-full-runs.jsonl');
/** Longer than three full runs of "pnpm test:app" in a row. */
const longestWait = Number(env['PLATFORM_FULL_RUN_WAIT'] ?? 3600);
/** So many seconds has the command to end after a signal, before it is made to. */
const grace = Number(env['PLATFORM_FULL_RUN_GRACE'] ?? 5);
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
const describe = ({ name, folder, start, process: id, ended }: Run) => {
  const run = `(process ${String(id)}, called at ${start}`;
  return ended === undefined
    ? `"${name}" in ${folder} ${run})`
    : `what "${name}" has left running in ${folder} ${run}, ended at ${ended})`;
};

/** Says to every run below this one that it is inside of it. */
const INSIDE = 'PLATFORM_FULL_RUN_INSIDE';
const markOf = ({ process: id, start }: Run) => `${String(id)} ${start}`;

let isInside = false;

function log(run: Run, waited: number | null, ran: number | null, exit: number | string): void {
  const { start, name, folder } = run;
  const line = { start, waitedSeconds: waited, ranSeconds: ran, name, command: run.command };
  const place = isInside ? { folder, inside: true } : { folder };
  appendFileSync(logFile, `${JSON.stringify({ ...line, ...place, exit })}\n`);
}

function writeHolder(file: number, run: Run): void {
  ftruncateSync(file);
  writeSync(file, JSON.stringify(run));
}

/** Who has the lock, or had it last. */
function readHolder(): Run | undefined {
  try {
    return JSON.parse(readFileSync(lockFile, 'utf8')) as Run;
  } catch {
    // Empty: nobody so far, or somebody who has it only since this moment.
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

let waiting: ChildProcess | undefined;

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
    const flock = spawn('flock', ['--timeout', String(longestWait), '3'], {
      stdio: ['ignore', 'inherit', 'inherit', file],
    });
    waiting = flock;
    flock.on('error', reject);
    flock.on('exit', (status) => {
      waiting = undefined;
      clearInterval(watching);
      if (status === 0 || status === 1) resolve(status === 0);
      else reject(new Error(`"flock" ended with ${String(status)}`));
    });
  });
}

/** Nothing for a run inside of the one that has the lock. */
async function takeLock(): Promise<number | undefined> {
  const file = openSync(lockFile, 'a+');
  const isFree = lockNow(file);
  const holder = readHolder();
  isInside =
    !isFree && holder && holder.ended === undefined ? env[INSIDE] === markOf(holder) : false;
  if (isInside) {
    closeSync(file);
    return undefined;
  }
  if (!isFree && !(await waitForLock(file))) {
    const other = readHolder();
    say(
      `NOT RUN: ${own.name} has waited for ${String(longestWait)} seconds, and ` +
        `${other ? describe(other) : 'another full run'} is still going on.`,
    );
    log(own, seconds(called), 0, NO_LOCK);
    process.exit(NO_LOCK);
  }
  const before = readHolder();
  if (before && before.ended === undefined) {
    say(`taking over the lock of ${describe(before)}, which has ended without giving it back.`);
    log(before, null, null, 'broken off');
  }
  writeHolder(file, own);
  return file;
}

/** `ids` and everything below them that still runs. Nothing if "ps" cannot say it. */
function runningBelow(ids: ReadonlySet<number>): ReadonlySet<number> | undefined {
  const { status, stdout } = spawnSync('ps', ['-A', '-o', 'pid=,ppid=,stat='], {
    encoding: 'utf8',
  });
  if (status !== 0) return undefined;
  const all = stdout
    .trim()
    .split('\n')
    .map((line) => line.trim().split(/\s+/))
    // One that has ended already, and that nobody has asked about yet
    .filter(([, , state = '']) => !state.startsWith('Z'))
    .map(([id, parent]) => [Number(id), Number(parent)] as const);
  const found = new Set(all.flatMap(([id]) => (ids.has(id) ? [id] : [])));
  // A set also gives what is added while it is gone through.
  for (const one of found) {
    for (const [id, parent] of all) if (parent === one) found.add(id);
  }
  return found;
}

/** Ends the command itself, where nobody can say what it has started. */
async function endAlone(command: ChildProcess, signal: NodeJS.Signals): Promise<void> {
  if (command.exitCode !== null || command.signalCode !== null) return;
  const ended = new Promise((resolve) => command.once('exit', resolve));
  command.kill(signal);
  const late = setTimeout(() => command.kill('SIGKILL'), 1000 * grace);
  await ended;
  clearTimeout(late);
}

/** Ends the command with everything that it has started, and is done when nothing of it runs. */
async function endAll(command: ChildProcess, signal: NodeJS.Signals): Promise<void> {
  if (command.pid === undefined) return;
  const until = performance.now() + 1000 * grace;
  const told = new Set<number>();
  let left = process.platform === 'win32' ? undefined : runningBelow(new Set([command.pid]));
  while (left && left.size > 0) {
    const isLate = performance.now() > until;
    for (const id of left) {
      if (told.has(id) && !isLate) continue;
      told.add(id);
      try {
        process.kill(id, isLate ? 'SIGKILL' : signal);
      } catch {
        // It has ended meanwhile.
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
    left = runningBelow(left);
  }
  if (!left) await endAlone(command, signal);
}

/** As a shell says it: never a success. */
const exitAfter = (signal: NodeJS.Signals) => 128 + constants.signals[signal];

/** As soon as it runs. */
const running: { child?: ChildProcess } = {};
let stopped: { readonly by: NodeJS.Signals; readonly done: Promise<void> } | undefined;

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.on(signal, () => {
    const { child } = running;
    if (child) stopped ??= { by: signal, done: endAll(child, signal) };
    else {
      waiting?.kill('SIGKILL');
      log(own, seconds(called), 0, exitAfter(signal));
      process.exit(exitAfter(signal));
    }
  });
}

const lock = isLocked ? await takeLock() : undefined;
const waited = isLocked ? seconds(called) : 0;
if (waited >= 1) say(`going on after ${waited.toFixed(0)} seconds.`);

const began = performance.now();
const child = spawn(program, args, {
  stdio: ['inherit', 'inherit', 'inherit', ...(lock === undefined ? [] : [lock])],
  shell: inShell,
  env: isInside ? env : { ...env, [INSIDE]: markOf(own) },
});
running.child = child;

const end = (exit: number) => {
  log(own, waited, seconds(began), exit);
  if (lock !== undefined) {
    writeHolder(lock, { ...own, ended: new Date().toISOString() });
    closeSync(lock);
  }
  process.exitCode = exit;
};
child.on('error', (error) => {
  say(`${program}: ${error.message}`);
  end(127);
});
child.on('exit', (code, signal) => {
  if (!stopped) {
    end(code ?? (signal ? exitAfter(signal) : 1));
    return;
  }
  const { by, done } = stopped;
  done.then(
    () => {
      end(exitAfter(by));
    },
    (cause: unknown) => {
      say(String(cause));
      end(exitAfter(by));
    },
  );
});
