import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import {
  createFixedClock,
  createMemoryStore,
  fixedProcesses,
  loadEdgeCases,
  MemoryDisk,
  memoryFolder,
  referenceSchema,
  systemError,
} from '@platform/testing';
import { problemOf, valueOf } from '@platform/testing/store-contract';
import { describeOn } from '@platform/testing/systems';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProjectStore, currentFormat } from './index.ts';
import { createSystemProcesses, systemProcesses, type Processes } from './processes.ts';

/** Other processes are started here, and on Windows PowerShell is asked about them. */
const LONG = { timeout: 180_000 };
const id = '01MB0000000000000000000000';
const files = loadEdgeCases();
const newFolder = temporaryFolders();

const children: ChildProcess[] = [];
afterEach(() => {
  for (const child of children.splice(0)) child.kill('SIGKILL');
});

/** Another application that opens the project and keeps it open. */
async function openElsewhere(folder: string): Promise<ChildProcess> {
  const code = `
    import { createProjectStore, currentFormat } from '@platform/store';
    import { createFixedClock, referenceSchema } from '@platform/testing';
    const format = currentFormat(referenceSchema);
    const folder = ${JSON.stringify(folder)};
    const store = createProjectStore({ folder, format, clock: createFixedClock() });
    const result = await store.open('${id}');
    console.log(result.ok ? 'open' : result.problem.code);
    setInterval(() => undefined, 1000);
  `;
  const child = spawn(process.execPath, ['--input-type=module', '--eval', code], {
    cwd: path.join(import.meta.dirname, '..'),
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  children.push(child);
  const [output] = (await once(child.stdout, 'data')) as [Buffer];
  expect(output.toString().trim()).toBe('open');
  return child;
}

async function end(child: ChildProcess): Promise<void> {
  const ended = once(child, 'exit');
  child.kill('SIGKILL');
  await ended;
}

/**
 * PowerShell once took 14 of the 20 seconds it is given, right after the
 * computer was started. Then the answer is "unknown", and one asks again.
 */
async function startOf(number: number): Promise<number> {
  const answers: unknown[] = [];
  while (answers.length < 5) {
    const answer = await systemProcesses.startOf(number);
    if (typeof answer === 'number') return answer;
    answers.push(answer);
  }
  throw new Error(`No start of process ${number}: ${answers.join(', ')}`);
}

describe('the processes of the system', LONG, () => {
  it('tell when they started, and that they have ended', async () => {
    const child = spawn(process.execPath, ['--eval', 'setInterval(() => undefined, 1000)'], {
      stdio: 'ignore',
    });
    children.push(child);
    await once(child, 'spawn');
    const number = child.pid ?? 0;
    const start = await startOf(number);
    // The child is younger than this process, and it is not from the future.
    expect(start).toBeGreaterThan(systemProcesses.ownStart - 5_000);
    expect(start).toBeLessThan(Date.now() + 5_000);
    await end(child);
    expect(await systemProcesses.startOf(number)).toBeUndefined();
  });

  it('tell the start of this process like the process itself', async () => {
    const start = await startOf(systemProcesses.own);
    expect(Math.abs(start - systemProcesses.ownStart)).toBeLessThan(10_000);
  });
});

describeOn(['linux', 'darwin'], 'a process that nobody has taken notice of', () => {
  it('counts as ended', LONG, async () => {
    // The shell starts a process and then becomes Node, which knows nothing of it. Before
    // Node is there, the shell itself could take notice.
    const command = `/bin/sleep 60 & echo $!; exec "$0" --eval 'console.log("ready"); setInterval(() => undefined, 1000)'`;
    const shell = spawn('/bin/sh', ['-c', command, process.execPath], {
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    children.push(shell);
    let output = '';
    while (!output.includes('ready')) {
      const [part] = (await once(shell.stdout, 'data')) as [Buffer];
      output += part.toString();
    }
    const number = Number.parseInt(output, 10);
    expect(await startOf(number)).toBeTypeOf('number');
    process.kill(number, 'SIGKILL');
    await expect.poll(() => systemProcesses.startOf(number), { timeout: 30_000 }).toBeUndefined();
    // It still has its number, so asking for that alone would not do.
    expect(process.kill(number, 0)).toBe(true);
  });
});

describe('the lock of a project, with real processes', LONG, () => {
  it('is respected while the other application runs, and taken over when it was killed', async () => {
    const folder = await newFolder();
    const format = currentFormat(referenceSchema);
    const store = createProjectStore({ folder, format, clock: createFixedClock() });
    await store.close(valueOf(await store.create({ files })));

    const other = await openElsewhere(folder);
    expect(problemOf(await store.open(id))).toBe('project-in-use');
    expect(problemOf(await store.setListed(id, false))).toBe('project-in-use');
    await end(other);
    const { handle } = valueOf(await store.open(id));
    expect(valueOf(await store.checkForChanges(handle))).toBe(false);
  });
});

// Windows and macOS keep the time a process started; Linux counts from the start of the computer.
describeOn(['linux'], 'the lock of a project whose computer is set to another time', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['forward', 86_400_000],
    ['back', -86_400_000],
  ])('is respected, also after the clock was set %s', LONG, async (_, distance) => {
    const folder = await newFolder();
    const format = currentFormat(referenceSchema);
    const store = createProjectStore({ folder, format, clock: createFixedClock() });
    await store.close(valueOf(await store.create({ files })));
    const other = await openElsewhere(folder);
    vi.useFakeTimers({ now: Date.now() + distance, toFake: ['Date'] });
    expect(problemOf(await store.open(id))).toBe('project-in-use');
    await end(other);
    valueOf(await store.open(id));
  });

  it('is taken over after the computer was started again, whoever has the number now', async () => {
    const folder = await newFolder();
    const format = currentFormat(referenceSchema);
    const start = (processes: Processes) =>
      createProjectStore({ folder, format, clock: createFixedClock(), processes });
    const earlier = { ...fixedProcesses(process.pid), ownStart: 5_000_000, boot: 'earlier' };
    valueOf(await start(earlier).create({ files }));
    // Soon after the start of the computer, so by the time alone it could be the same process.
    const now = { ...fixedProcesses(1, { [process.pid]: 20_000 }), boot: 'now' };
    valueOf(await start(now).open(id));
  });
});

// An application in a container or with fewer rights can see less than another one.
describeOn(['linux'], 'a Linux that hides the table of processes', () => {
  const hidden = createSystemProcesses(() => {
    throw systemError('ENOENT');
  });

  it('tells no start, but still whether a process runs', LONG, async () => {
    expect(hidden).not.toHaveProperty('boot');
    expect(hidden.ownStart).toBe(performance.timeOrigin);
    expect(await hidden.startOf(process.pid)).toBe('unknown');
    const child = spawn(process.execPath, ['--eval', ''], { stdio: 'ignore' });
    const number = child.pid ?? 0;
    await once(child, 'exit');
    expect(await hidden.startOf(number)).toBeUndefined();
  });

  it('respects the lock of an application that sees it', LONG, async () => {
    const folder = await newFolder();
    const format = currentFormat(referenceSchema);
    const clock = createFixedClock();
    const store = createProjectStore({ folder, format, clock, processes: hidden });
    await store.close(valueOf(await store.create({ files })));
    const other = await openElsewhere(folder);
    expect(problemOf(await store.open(id))).toBe('project-in-use');
    await end(other);
    valueOf(await store.open(id));
  });
});

describe('the lock of a project, with every kind of process', () => {
  const lockFile = path.join(
    memoryFolder,
    'projects',
    'grenzfalle-000000',
    '.platform',
    'local',
    'lock',
  );

  interface World {
    readonly disk: MemoryDisk;
    readonly openAs: (processes: Processes) => Promise<string>;
    readonly putLock: (content: unknown) => Promise<void>;
  }

  /** Each test has its own, so none can notice what another one does. */
  async function begin(): Promise<World> {
    const disk = new MemoryDisk();
    const store = createMemoryStore({ disk });
    await store.close(valueOf(await store.create({ files })));
    return {
      disk,
      openAs: async (processes) =>
        problemOf(await createMemoryStore({ disk, processes }).open(id)) ?? 'open',
      putLock: async (content) => {
        const text = typeof content === 'string' ? content : JSON.stringify(content);
        await disk.makeFolder(path.dirname(lockFile));
        await disk.write(lockFile, Buffer.from(text));
      },
    };
  }

  const HOUR = 3_600_000;

  it.each([
    ['does not run any more', undefined, 'open'],
    ['is the one that holds it', 5 * HOUR, 'project-in-use'],
    // Two sources tell the time a little differently.
    ['started a moment later', 5 * HOUR + 2_000, 'project-in-use'],
    ['started later, so it only has the same number', 6 * HOUR, 'open'],
    ['started at a time the system does not tell', 'unknown', 'project-in-use'],
  ] as const)('whose process %s', async (_, start, expected) => {
    const { openAs, putLock } = await begin();
    await putLock({ process: 77, started: 5 * HOUR, number: 1 });
    const others = start === undefined ? {} : { 77: start };
    expect(await openAs(fixedProcesses(78, others))).toBe(expected);
  });

  it.each([
    ['the lock', 'one', undefined, 'project-in-use'],
    ['the application', undefined, 'one', 'project-in-use'],
    ['both, and it is the same', 'one', 'one', 'project-in-use'],
    ['both, and it is another one', 'one', 'two', 'open'],
    ['neither', undefined, undefined, 'project-in-use'],
  ])('whose start of the computer is named by %s', async (_, inLock, own, expected) => {
    const { openAs, putLock } = await begin();
    await putLock({ process: 77, started: 5 * HOUR, boot: inLock, number: 1 });
    const running = fixedProcesses(78, { 77: 5 * HOUR });
    expect(await openAs({ ...running, ...(own !== undefined && { boot: own }) })).toBe(expected);
  });

  it('is taken over if this process has the number of the one that ended', async () => {
    const { openAs, putLock } = await begin();
    await putLock({ process: 77, started: 5 * HOUR, number: 1 });
    expect(await openAs(fixedProcesses(77))).toBe('open');
  });

  it.each(['', '{"process":', '[]', '{"process":77}'])(
    'is taken over if it says: %s',
    async (text) => {
      const { openAs, putLock } = await begin();
      await putLock(text);
      expect(await openAs(fixedProcesses(78, { 77: 0 }))).toBe('open');
    },
  );

  it('goes to one of two applications that find it abandoned at the same time', async () => {
    const { disk, openAs, putLock } = await begin();
    await putLock({ process: 77, started: 0, number: 1 });
    let quicker: string | undefined;
    const slow: Processes = {
      ...fixedProcesses(78),
      // While this one is still asking, the other one takes the lock.
      startOf: async (number) => {
        if (number === 77) quicker ??= await openAs(fixedProcesses(79));
        return number === 79 ? 0 : undefined;
      },
    };
    expect(await openAs(slow)).toBe('project-in-use');
    expect(quicker).toBe('open');
    const held = JSON.parse(Buffer.from((await disk.read(lockFile)) ?? []).toString()) as object;
    expect(held).toMatchObject({ process: 79 });
    const beside = await disk.list(path.dirname(lockFile));
    expect(beside.map(({ name }) => name).sort()).toEqual(['lock', 'state.json']);
  });

  it('is taken if somebody else has just cleared the abandoned one away', async () => {
    const { disk, openAs, putLock } = await begin();
    await putLock({ process: 77, started: 0, number: 1 });
    const slow: Processes = {
      ...fixedProcesses(78),
      startOf: async () => {
        await disk.remove(lockFile);
        return undefined;
      },
    };
    expect(await openAs(slow)).toBe('open');
  });

  it('never waits for ever, whatever stands in its place', async () => {
    const { disk, openAs } = await begin();
    await disk.makeFolder(lockFile);
    expect(await openAs(fixedProcesses(78))).toBe('disk-failed');

    // A disk on which the lock is always there, and gone as soon as somebody looks.
    await disk.remove(lockFile);
    disk.create = () => Promise.resolve(false);
    expect(await openAs(fixedProcesses(78))).toBe('project-in-use');
  });

  it('leaves the lock of somebody else alone when a project is closed', async () => {
    const { disk } = await begin();
    const store = createMemoryStore({ disk });
    const { handle } = valueOf(await store.open(id));
    await disk.remove(path.dirname(lockFile));
    const other = createMemoryStore({ disk, processes: fixedProcesses(80, { 1: 0 }) });
    valueOf(await other.open(id));
    await store.close(handle);
    expect(await disk.read(lockFile)).toBeDefined();
  });
});
