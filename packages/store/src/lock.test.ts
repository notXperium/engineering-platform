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
} from '@platform/testing';
import { problemOf, valueOf } from '@platform/testing/store-contract';
import { describeOn } from '@platform/testing/systems';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { afterEach, describe, expect, it } from 'vitest';
import { createProjectStore, currentFormat } from './index.ts';
import { systemProcesses, type Processes } from './processes.ts';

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
  it('counts as ended', async () => {
    // The shell starts a process that ends at once, and becomes a program that never asks for it.
    const shell = spawn('/bin/sh', ['-c', '/bin/sleep 0 & echo $!; exec /bin/sleep 60'], {
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    children.push(shell);
    const [output] = (await once(shell.stdout, 'data')) as [Buffer];
    const ended = Number(output.toString());
    await expect.poll(() => systemProcesses.startOf(ended)).toBeUndefined();
    // It still has its number, so asking for that alone would not do.
    expect(process.kill(ended, 0)).toBe(true);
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
