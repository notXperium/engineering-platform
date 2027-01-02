// How long the service takes with the files of a large project: three lines of
// 05-teststrategie.md, section 6, on the disk of this computer, and what it costs
// to enter a change of a file when every step for undo holds that file. The disk
// alone is measured in files-speed.test.ts, comparing alone in reconcile-speed.test.ts.

import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createWorkFiles } from '@platform/artifacts';
import { createEngine, createModelState, type ModelState } from '@platform/core/engine';
import { propsOf, writeProject, type Graph, type ModelObject } from '@platform/core/model';
import { createHost } from '@platform/host';
import { architectureEngine } from '@platform/module-architecture/engine';
import { kernelEngine } from '@platform/module-kernel/engine';
import { requirementsEngine } from '@platform/module-requirements/engine';
import { resourcesEngine } from '@platform/module-resources/engine';
import {
  createFixedClock,
  createFixedIds,
  createLargeProject,
  FilesComputer,
  fixedId,
  ProtocolClient,
  TestComputer,
} from '@platform/testing';
import { handsOn } from '@platform/testing/files-on-disk';
import { temporaryFolders } from '@platform/testing/temporary-folder';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { speedOf, startComparison, type Comparison } from './computer-speed.ts';
import { holdAgainstLimits, limitOfCommand, limits, type Measured } from './time-limits.ts';

const FILES = 2000;
const FOLDERS = 40;
/** From 20 to 180 KB each, 200 MB in all. */
const SMALLEST = 20_000;
const STEP = 80;
const RUNS = 9;
const LIMIT = 1000;
const LONG = { timeout: 600_000 };

const newFolder = temporaryFolders();
let comparison: Comparison;
beforeAll(async () => {
  comparison = await startComparison();
});
afterAll(() => comparison.stop());

const pathOf = (index: number): string =>
  `files/folder-${String(index % FOLDERS)}/part-${String(index)}.step`;

/** Always the same bytes, and no two files alike. */
function contentOf(index: number): Buffer {
  const block = createHash('shake256', { outputLength: 4096 }).update(String(index)).digest();
  return Buffer.alloc(SMALLEST + ((index * 7919) % FILES) * STEP, block);
}

const large = createLargeProject({ objects: 5000, links: 15_000 });

function artifactOf(index: number): ModelObject {
  const content = contentOf(index);
  const hash = `sha256:${createHash('sha256').update(content).digest('hex')}`;
  const file = pathOf(index);
  return {
    id: fixedId(2_000_000 + index),
    type: 'artifact',
    key: `FILE-${String(index + 1).padStart(3, '0')}`,
    title: path.posix.basename(file),
    props: { hash, kind: 'file', path: file, size: content.length },
  };
}

it(
  '2,000 files: opening does not wait for them, they are compared, and a renamed one is found',
  LONG,
  async () => {
    const withFiles: Graph = large.with({
      putObjects: Array.from({ length: FILES }, (_, index) => artifactOf(index)),
    });
    const { id: projectId } = large.project;
    const files = new FilesComputer({
      computer: new TestComputer({ folder: await newFolder(), disk: 'real' }),
      place: {
        // The real clock, and the real watch.
        files: createWorkFiles(),
        outside: handsOn(await newFolder()),
        handsIn: handsOn,
        settle: () => Promise.resolve(),
      },
    });
    await files.addProject({ files: writeProject(withFiles), folder: 'measured' });
    const root = files.handsInProject('measured').locate('');
    for (let index = 0; index < FOLDERS; index++) {
      await mkdir(path.join(root, path.dirname(pathOf(index))), { recursive: true });
    }
    for (let index = 0; index < FILES; index++) {
      await writeFile(path.join(root, pathOf(index)), contentOf(index));
    }
    await new Promise((resolve) => setTimeout(resolve, 600));

    const times = { open: [] as number[], alone: [] as number[], known: [] as number[] };
    const calculating: number[] = [];
    const writing: number[] = [];
    const openOnce = async (process: number, hasFiles: boolean) => {
      const { workFiles, ...rest } = files.application(process);
      const host = createHost(hasFiles ? { ...rest, workFiles } : rest);
      const client = ProtocolClient.of(host);
      const start = performance.now();
      await client.open(projectId);
      const opened = performance.now() - start;
      // The model is there before anything is known about the files.
      expect(client.eventsAbout('files.changed')).toEqual([]);
      return { client, start, opened };
    };
    // The first opening of a day makes a backup, and everything is hashed once.
    const first = await openOnce(1, true);
    const { status } = await first.client.event('files.changed');
    console.log(
      `[files] ${process.platform} ${process.arch} | 2,000 files compared for the first time, ` +
        `all of them hashed: ${(performance.now() - first.start).toFixed(0)} ms`,
    );
    expect(status).toMatchObject({ scanning: false, missing: [], unclear: [], unregistered: [] });
    expect(first.client.rev).toBe(0);
    await first.client.event('files.changed', 2);
    await first.client.close();

    for (let run = 0; run < RUNS; run++) {
      calculating.push(await comparison.calculate());
      writing.push(await comparison.write());
      const alone = await openOnce(run * 2 + 2, false);
      times.alone.push(alone.opened);
      await alone.client.close();
      const { client, start, opened } = await openOnce(run * 2 + 3, true);
      times.open.push(opened);
      const event = await client.event('files.changed');
      times.known.push(performance.now() - start);
      expect(event.status).toMatchObject({ scanning: false, missing: [], unregistered: [] });
      // As the user finds it: the next one begins when this one is done.
      await client.event('files.changed', 2);
      await client.close();
    }

    const { client } = await openOnce(1000, true);
    await client.until(() => client.eventsAbout('files.changed').at(-1)?.status.watching === true);
    const renamed: number[] = [];
    const id = fixedId(2_000_000);
    let place = pathOf(0);
    const pathNow = () => {
      const artifact = client.copy?.object(id);
      return artifact && propsOf(artifact)['path'];
    };
    for (let run = 0; run < RUNS; run++) {
      writing.push(await comparison.write());
      const to = `files/folder-${String(run + 1)}/renamed-${String(run)}.step`;
      const start = performance.now();
      // Its content and its time stay, so it is finished from the first moment.
      await rename(path.join(root, place), path.join(root, to));
      await client.until(() => pathNow() === to);
      renamed.push(performance.now() - start);
      await client.until(
        () => client.eventsAbout('files.changed').at(-1)?.status.missing.length === 0,
      );
      place = to;
    }
    await client.close();

    const line = (
      what: string,
      all: number[],
      limit: number | undefined,
      work: 'writing' | 'calculating',
    ): Measured => ({
      what: `2,000 files, ${what}`,
      times: all,
      limit,
      speed: speedOf(work, work === 'writing' ? writing : calculating),
    });
    holdAgainstLimits([
      line('opening the project', times.open, limits.open, 'calculating'),
      line('opening it without a service for files', times.alone, limits.open, 'calculating'),
      line(
        'from opening until the status is known, nothing has changed',
        times.known,
        LIMIT,
        'writing',
      ),
      line('one renamed outside, until the model has the new path', renamed, LIMIT, 'writing'),
    ]);
  },
);

it('entering a change of a file when all 200 steps hold it', LONG, async () => {
  const engines = [kernelEngine, architectureEngine, requirementsEngine, resourcesEngine];
  const engine = createEngine({
    commands: engines.flatMap(({ commands = [] }) => commands),
    modules: [],
    clock: createFixedClock(),
    ids: createFixedIds(3_000_000),
  });
  const artifact = artifactOf(0);
  const { id } = artifact;
  let state: ModelState = createModelState(large.with({ putObjects: [artifact] }));
  for (let count = 0; count < 200; count++) {
    const input = { id, patch: { description: `Step ${String(count)}` } };
    const done = engine.execute(state, { name: 'object.update', input });
    if (!done.ok) throw new Error(JSON.stringify(done.error));
    ({ state } = done);
  }
  expect(state.undoStack).toHaveLength(200);
  const calls = [
    [
      'moved',
      (run: number) => ({
        name: 'artifact.relink',
        input: { id, path: `files/${String(run)}.step` },
      }),
    ],
    [
      'changed',
      (run: number) => ({
        name: 'artifact.updateFromDisk',
        input: { id, size: run, hash: `sha256:${String(run).padStart(64, '0')}` },
      }),
    ],
  ] as const;
  const calculating: number[] = [];
  const lines: { readonly what: string; readonly times: number[] }[] = [];
  for (const [what, callFor] of calls) {
    const times: number[] = [];
    for (let run = 0; run < 25; run++) {
      calculating.push(await comparison.calculate());
      const call = callFor(run);
      const start = performance.now();
      const done = engine.execute(state, call, 'external', { internal: true });
      times.push(performance.now() - start);
      if (!done.ok) throw new Error(JSON.stringify(done.error));
      // All steps are still there, with the new state of the file in each.
      expect(done.state.undoStack).toHaveLength(200);
      ({ state } = done);
    }
    lines.push({ what, times });
  }
  const speed = speedOf('calculating', calculating);
  holdAgainstLimits(
    lines.map(({ what, times }) => ({
      what: `a file was ${what} outside, 200 steps for undo hold it`,
      times,
      limit: limitOfCommand(),
      speed,
    })),
  );
});
