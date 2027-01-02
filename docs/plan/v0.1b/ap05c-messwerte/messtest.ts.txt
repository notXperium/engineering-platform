// Only measures, and claims nothing. It goes before the work is merged (AP5c).
import { execFileSync } from 'node:child_process';
import { constants } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { dataFilePath, writeDataFile, writeProject } from '@platform/core/model';
import { createFixedClock, createLargeProject, referenceSchema } from '@platform/testing';
import { valueOf } from '@platform/testing/store-contract';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import type { Disk } from './disk.ts';
import { createProjectStore, currentFormat } from './index.ts';
import { nodeDisk, openItself } from './node-disk.ts';

const newFolder = temporaryFolders();
const lines: string[] = [];
const tell = async (what: string, action: () => Promise<unknown>): Promise<void> => {
  const answer = await action().then(
    (value) =>
      JSON.stringify(value, (_, each: unknown) => (typeof each === 'bigint' ? `${each}n` : each)),
    (error: unknown) => `fails: ${String((error as { code?: unknown }).code)}`,
  );
  lines.push(`AP5c ${process.platform} | ${what} | ${answer}`);
};
const kinds = async (place: string) => {
  const stat = await fs.lstat(place, { bigint: true });
  const [entry] = (await fs.readdir(path.dirname(place), { withFileTypes: true })).filter(
    ({ name }) => name === path.basename(place),
  );
  const { ino, dev } = await fs.stat(place, { bigint: true });
  return {
    lstatLink: stat.isSymbolicLink(),
    lstatFolder: stat.isDirectory(),
    entryLink: entry?.isSymbolicLink(),
    entryFolder: entry?.isDirectory(),
    sameNumber: ino === stat.ino && dev === stat.dev,
  };
};

it('measures what the system does with links', ON_REAL_DISK, async () => {
  const folder = await newFolder();
  const at = (...names: string[]): string => path.join(folder, ...names);
  await fs.mkdir(at('out'));
  await fs.writeFile(at('out', 'file'), 'secret');
  await fs.symlink(at('out', 'made'), at('dangling'), 'file');
  await tell('open "wx" at a link to nothing', async () => {
    await (await fs.open(at('dangling'), 'wx')).close();
    return fs.readdir(at('out'));
  });
  await tell('  then outside', () => fs.readdir(at('out')));
  await fs.symlink(at('out', 'file'), at('link'), 'file');
  await tell('open "wx" at a link to a file', async () =>
    (await fs.open(at('link'), 'wx')).close(),
  );
  await fs.symlink(at('out'), at('junction'), 'junction');
  await tell('a junction', () => kinds(at('junction')));
  await tell('  read through the gate', () => nodeDisk.read(at('junction')));
  await tell('  make a folder at it', () => nodeDisk.makeFolder(at('junction')));
  await tell('  open to read', async () => (await fs.open(at('junction'), 'r')).close());

  if (process.platform === 'win32') {
    const letter = path.parse(folder).root.slice(0, 2);
    const volume = execFileSync('mountvol', [letter, '/L'], { encoding: 'utf8' }).trim();
    const rest = at('out').slice(3);
    for (const [name, target] of Object.entries({
      volume: volume + rest,
      dos: `\\\\?\\${at('out')}`,
    })) {
      await tell(`a junction by ${name}`, async () => {
        await fs.symlink(target, at(name), 'junction');
        return kinds(at(name));
      });
      await tell('  lists', () => fs.readdir(at(name)));
      await tell('  isLink', () => nodeDisk.isLink(at(name)));
      await tell('  ends where', async () => path.relative(folder, await fs.realpath(at(name))));
      await tell('  readlink', async () => (await fs.readlink(at(name))).length);
      await tell('  reads a file behind it', () =>
        fs.readFile(path.join(at(name), 'file'), 'utf8'),
      );
      await tell('  unlink', () => fs.unlink(at(name)));
      await tell('  still there', () => fs.readdir(folder));
      await tell('  outside', () => fs.readdir(at('out')));
    }
  }

  const each = async (what: string, action: () => Promise<unknown>): Promise<void> => {
    const begin = performance.now();
    for (let run = 0; run < 500; run++) await action();
    const time = ((performance.now() - begin) * 1000) / 500;
    lines.push(`AP5c ${process.platform} | ${what} | ${time.toFixed(0)} microseconds`);
  };
  const file = at('out', 'file');
  for (let round = 0; round < 2; round++) {
    await each('readFile', () => fs.readFile(file));
    await each('read through the gate', () => nodeDisk.read(file));
    await each('open and close', async () => (await fs.open(file, 'r')).close());
    await each('open itself by number', async () =>
      (await openItself(file, constants.O_RDONLY, 0)).close(),
    );
    await each('lstat', () => fs.lstat(file));
    await each('realpath', () => fs.realpath(at('out')));
    await each('isLink of a folder', () => nodeDisk.isLink(at('out')));
    await each('links', () => nodeDisk.links(at('out')));
  }
  console.log(lines.join('\n'));
  expect(lines.length).toBeGreaterThan(0);
});

/** As the disk was before: it follows every link and asks for none. */
const before: Disk = {
  ...nodeDisk,
  read: async (file) => {
    try {
      return await fs.readFile(file);
    } catch (error) {
      if (['ENOENT', 'ENOTDIR'].includes(String((error as { code?: unknown }).code)))
        return undefined;
      throw error;
    }
  },
  write: (file, content) => fs.writeFile(file, content),
  syncFile: async (file) => {
    const handle = await fs.open(file, 'r+');
    await handle.sync();
    await handle.close();
  },
  links: () => Promise.resolve([]),
  isLink: () => Promise.resolve(false),
};

// Computers at GitHub differ more than the two ways do. So both take turns on the same one.
it('measures the store with and without the look for links', { timeout: 900_000 }, async () => {
  const graph = createLargeProject({ objects: 5000, links: 15_000 });
  const ways = await Promise.all(
    Object.entries({ before, now: nodeDisk }).map(async ([name, disk]) => {
      const format = currentFormat(referenceSchema);
      const store = createProjectStore({
        folder: await newFolder(),
        format,
        clock: createFixedClock(),
        disk,
      });
      const created = valueOf(await store.create({ files: writeProject(graph) }));
      await store.close(created);
      const { projectId } = created;
      const times = new Map<string, number[]>();
      return { name, store, projectId, times };
    }),
  );
  const median = (values: readonly number[]): number =>
    [...values].sort((a, b) => a - b)[values.length >> 1] ?? 0;
  for (let run = 0; run < 24; run++) {
    for (const { store, projectId, times } of run % 2 ? ways : ways.toReversed()) {
      const time = async <T>(what: string, action: () => Promise<T>): Promise<T> => {
        const begin = performance.now();
        const result = await action();
        times.set(what, [...(times.get(what) ?? []), performance.now() - begin]);
        return result;
      };
      await time('list', () => store.list());
      const opened = await time('open', () => store.open(projectId));
      const { handle: own } = valueOf(opened);
      const [element] = graph.objects('element');
      if (!element) throw new Error('No element');
      const next = graph.with({ putObjects: [{ ...element, title: `Changed ${String(run)}` }] });
      const text = writeDataFile(next, 'elements');
      const write = { [dataFilePath('elements')]: text };
      await time('write one file', async () => valueOf(await store.write(own, write)));
      await time('look for changes', () => store.checkForChanges(own));
      await time('close', () => store.close(own));
    }
  }
  for (const what of ['list', 'open', 'write one file', 'look for changes', 'close']) {
    const values = ways.map(({ name, times }) => {
      const all = times.get(what) ?? [];
      return `${name} ${median(all).toFixed(1)} (${all.map((each) => each.toFixed(1)).join(', ')})`;
    });
    console.log(`AP5c ${process.platform} | in ms, ${what} | ${values.join(' | ')}`);
  }
  expect(ways).toHaveLength(2);
});
