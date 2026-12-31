// "pnpm test" and "pnpm test:app" run one at a time (full-run.ts), shown with
// small commands in their place: the real ones would start themselves.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Against hanging only: each program has to start first, on a busy computer as well.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });
const SOON = { timeout: 30_000 };

const root = path.resolve(import.meta.dirname, '../..');
let folder: string;
/** Everything that was started, so that nothing outlives a test that fails. */
let started: Started[] = [];

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'full-run-'));
});
afterEach(async () => {
  letGo();
  for (const { kill, ended } of started) {
    kill();
    await ended;
  }
  started = [];
  rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
});

interface Started {
  readonly ended: Promise<number | null>;
  /** What the script itself and its command have said so far. */
  readonly output: () => string;
  readonly kill: () => void;
}

const atGitHub = { GITHUB_ACTIONS: 'true' };

function start(args: readonly string[], environment: Readonly<Record<string, string>> = {}) {
  const child = spawn(process.execPath, [path.join(root, 'tools/dev/full-run.ts'), ...args], {
    cwd: folder,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      // This test runs at GitHub as well.
      GITHUB_ACTIONS: '',
      npm_lifecycle_event: '',
      PLATFORM_FULL_RUN_LOCK: path.join(folder, 'lock'),
      PLATFORM_FULL_RUN_LOG: path.join(folder, 'log'),
      PLATFORM_FULL_RUN_WAIT: '60',
      ...environment,
    },
  });
  let output = '';
  const collect = (data: Buffer) => {
    output += data.toString();
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  const one: Started = {
    ended: new Promise((resolve, reject) => {
      child.on('error', reject);
      child.on('exit', resolve);
    }),
    output: () => output,
    kill: () => child.kill('SIGKILL'),
  };
  started.push(one);
  return one;
}

const eventsFile = () => path.join(folder, 'events');
const events = () =>
  existsSync(eventsFile()) ? readFileSync(eventsFile(), 'utf8').trimEnd().split('\n') : [];
const letGo = () => {
  writeFileSync(path.join(folder, 'go'), '');
};
const logged = () =>
  readFileSync(path.join(folder, 'log'), 'utf8')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Readonly<Record<string, unknown>>);

/** Notes when it begins and when it ends. In between it waits until `condition` holds. */
const program = (name: string, condition = "existsSync('go')") => {
  const code = `
    const { appendFileSync, existsSync, readFileSync } = require('node:fs');
    appendFileSync('events', 'begin ${name}\\n');
    const wait = () => {
      if (!(${condition})) return setTimeout(wait, 10);
      appendFileSync('events', 'end ${name}\\n');
    };
    wait();`;
  return [process.execPath, '-e', code];
};

/** Both have begun: true only if they run beside each other. */
const BESIDE = "readFileSync('events', 'utf8').split('begin').length > 2";

if (process.platform === 'linux') {
  describe('the lock', () => {
    it('makes two runs that start at the same time run one after the other', async () => {
      letGo();
      const both = [start(program('a')), start(program('b'))];
      expect(await Promise.all(both.map(({ ended }) => ended))).toEqual([0, 0]);
      const [first = '', ...others] = events();
      const [one, other] = first === 'begin a' ? ['a', 'b'] : ['b', 'a'];
      expect([first, ...others]).toEqual([
        `begin ${one}`,
        `end ${one}`,
        `begin ${other}`,
        `end ${other}`,
      ]);
    });

    it('lets the second one say for whom it waits, and since when that one runs', async () => {
      const first = start(program('first'), { npm_lifecycle_event: 'test:app' });
      await expect.poll(events, SOON).toEqual(['begin first']);
      const second = start(program('second'));
      await expect.poll(second.output, SOON).toContain('waiting for "pnpm test:app" in ');
      expect(second.output()).toContain(root);
      expect(second.output()).toMatch(/\(process \d+, called at 20\d\d-\d\d-\d\dT[\d:.]+Z\)/);
      expect(events()).toEqual(['begin first']);
      letGo();
      expect(await first.ended).toBe(0);
      expect(await second.ended).toBe(0);
      expect(events()).toEqual(['begin first', 'end first', 'begin second', 'end second']);
      expect(logged()[1]?.['waitedSeconds']).toBeGreaterThan(0);
    });

    it('gives up after the longest time, says so and does not run', async () => {
      const first = start(program('first'));
      await expect.poll(events, SOON).toEqual(['begin first']);
      const second = start(program('second'), { PLATFORM_FULL_RUN_WAIT: '1' });
      expect(await second.ended).toBe(75);
      expect(second.output()).toContain('NOT RUN');
      letGo();
      await first.ended;
      expect(events()).toEqual(['begin first', 'end first']);
      expect(logged().map(({ exit }) => exit)).toEqual([75, 0]);
    });

    it('is taken over from a run that was killed, but only when its command has ended', async () => {
      const first = start(program('first'));
      await expect.poll(events, SOON).toEqual(['begin first']);
      first.kill();
      await first.ended;
      // Its command goes on, and still two of them must not run beside each other.
      const second = start(program('second'));
      await expect.poll(second.output, SOON).toContain('waiting for ');
      expect(events()).toEqual(['begin first']);
      letGo();
      expect(await second.ended).toBe(0);
      expect(second.output()).toContain('taking over the lock of ');
      expect(events()).toEqual(['begin first', 'end first', 'begin second', 'end second']);
      expect(logged().map(({ exit }) => exit)).toEqual(['broken off', 0]);
      // The next one finds everything in order.
      const third = start(program('third'));
      expect(await third.ended).toBe(0);
      expect(third.output()).not.toContain('[full run]');
    });
  });
} else {
  it('there is no lock on this system: two runs go on beside each other', async () => {
    const both = [start(program('a', BESIDE)), start(program('b', BESIDE))];
    expect(await Promise.all(both.map(({ ended }) => ended))).toEqual([0, 0]);
  });
}

it('nothing waits in the runs at GitHub', async () => {
  const both = [
    start(program('a', BESIDE), atGitHub),
    start(program('b', BESIDE), { ...atGitHub, PLATFORM_FULL_RUN_WAIT: '0' }),
  ];
  expect(await Promise.all(both.map(({ ended }) => ended))).toEqual([0, 0]);
  expect(logged()).toHaveLength(2);
});

describe.each([
  ['with the lock where there is one', {}],
  ['at GitHub', atGitHub],
])('a run, %s', (_, environment) => {
  it('ends as its command ends', async () => {
    expect(await start([process.execPath, '-e', 'process.exit(7)'], environment).ended).toBe(7);
    expect(await start(['--shell', 'exit 3'], environment).ended).toBe(3);
    expect(await start(['--shell', 'exit 0 && exit 4'], environment).ended).toBe(0);
    expect(await start(['no-such-program'], environment).ended).toBe(127);
    expect(logged().map(({ exit }) => exit)).toEqual([7, 3, 0, 127]);
  });

  it('hands on what the command says and every argument as it is', async () => {
    const run = start([process.execPath, '-p', 'process.argv[1]', 'two words'], environment);
    expect(await run.ended).toBe(0);
    expect(run.output().trimEnd()).toBe('two words');
  });

  it('leaves one line in the log', async () => {
    const run = start(['--shell', 'exit 5'], { ...environment, npm_lifecycle_event: 'test' });
    await run.ended;
    expect(logged()).toEqual([
      {
        start: expect.stringMatching(/^20\d\d-\d\d-\d\dT[\d:.]+Z$/) as string,
        waitedSeconds: expect.any(Number) as number,
        ranSeconds: expect.any(Number) as number,
        name: 'pnpm test',
        command: 'exit 5',
        folder: root,
        exit: 5,
      },
    ]);
  });
});

it('both full runs of the repository start through it', () => {
  const scriptsOf = (manifest: string) =>
    (
      JSON.parse(readFileSync(path.join(root, manifest), 'utf8')) as {
        readonly scripts: Readonly<Record<string, string>>;
      }
    ).scripts;
  expect(scriptsOf('package.json')['test']).toMatch(/^node tools\/dev\/full-run\.ts --shell "/);
  expect(scriptsOf('package.json')['test:app']).toBe('pnpm --filter @platform/desktop test:app');
  expect(scriptsOf('apps/desktop/package.json')['test:app']).toMatch(
    /^node \.\.\/\.\.\/tools\/dev\/full-run\.ts node /,
  );
});
