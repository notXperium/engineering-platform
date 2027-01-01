// One hint out of many changes, and what happens when the system loses track. What the
// system tells about the files of a project is tested with the system itself, the
// rest with one that tells what the test wants.

import { rename } from 'node:fs/promises';
import path from 'node:path';
import type { FilesWatch } from '@platform/core/ports';
import { hashOfContent } from '@platform/testing';
import { filesValueOf } from '@platform/testing/files-contract';
import { AdvancingTime, createFilesOnDisk, handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { FileDisk } from './disk.ts';
import { watchFolder, type FolderChange } from './folder-watch.ts';
import { createWorkFiles } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

describe('the watch of a project', ON_REAL_DISK, () => {
  const begin = async () => {
    const place = await createFilesOnDisk(newFolder, watchFolder, createWorkFiles);
    const folder = filesValueOf(await place.files.open(place.inside.locate('')));
    const told = new Set<string>();
    return {
      ...place,
      folder,
      told,
      watch: () =>
        folder.watch((folders) => {
          for (const one of folders) told.add(one);
        }),
      /** What a reading of only the folders finds that were told. */
      readTold: async () => {
        await place.settle();
        const folders = [...told];
        told.clear();
        const found = filesValueOf(await folder.read(folders));
        return found.files.map((file) => file.path);
      },
    };
  };

  it('also tells what happens in a folder that was renamed, moved in or made since', async () => {
    const { inside, outside, folder, watch, readTold } = await begin();
    await inside.write('files/a/deep/one.step', '1');
    await outside.write('b/deep/two.step', '2');
    await folder.read();
    await watch();
    await inside.rename('files/a', 'files/renamed');
    // Both folders are on one drive, as when somebody drags it there.
    await rename(outside.locate('b'), inside.locate('files/moved'));
    await inside.write('files/new/deep/three.step', '3');
    const first = ['moved/deep/two', 'new/deep/three', 'renamed/deep/one'];
    expect(await readTold()).toEqual(first.map((name) => `files/${name}.step`));
    // And now inside of each of them, where the system could have missed the folder.
    await inside.write('files/renamed/deep/more.step', '4');
    await inside.write('files/moved/deep/more.step', '5');
    await inside.write('files/new/deep/more.step', '6');
    expect(await readTold()).toEqual(
      ['moved/deep/more', 'moved/deep/two', 'new/deep/more', 'new/deep/three']
        .concat('renamed/deep/more', 'renamed/deep/one')
        .map((name) => `files/${name}.step`),
    );
    // Writing into a file changes nothing at its folder, so only the system can tell it.
    for (const name of first) await inside.write(`files/${name}.step`, `${name}, again`);
    await readTold();
    const { files } = filesValueOf(await folder.read([]));
    for (const name of first) {
      const file = files.find(({ path: one }) => one === `files/${name}.step`);
      expect([name, file?.hash]).toEqual([name, hashOfContent(`${name}, again`)]);
    }
    await folder.close();
  });

  it('finds the folder "files" when it comes, goes and comes again', async () => {
    const { inside, folder, watch, readTold } = await begin();
    await folder.read();
    await watch();
    await inside.write('files/a.step', 'a');
    expect(await readTold()).toEqual(['files/a.step']);
    await inside.rename('files', 'away');
    expect(await readTold()).toEqual([]);
    await inside.rename('away', 'files');
    await inside.write('files/b.step', 'b');
    expect(await readTold()).toEqual(['files/a.step', 'files/b.step']);
    await folder.close();
  });

  // The library leaves a file out that comes and goes in the same moment, also if there was
  // another one at its place before.
  it('also tells of a file that was replaced and then removed', async () => {
    const world = await begin();
    const { inside, folder, watch, readTold } = world;
    for (const name of ['a', 'b', 'c']) await inside.write(`files/${name}/0.step`, name);
    await world.settle();
    await folder.read();
    await watch();
    await inside.saveSafely('files/a/0.step', 'another');
    await inside.remove('files/a/0.step');
    await inside.write('files/b/0.step', 'changed');
    await inside.saveSafely('files/c/0.step', 'another');
    await inside.remove('files/c/0.step');
    expect(await readTold()).toEqual(['files/b/0.step']);
    await folder.close();
  });

  it('tells enough, whatever happens: reading what is told is as good as reading all', async () => {
    const world = await begin();
    const { inside, files, folder, told, watch } = world;
    const counts = { 'some folders': 0, 'all of them': 0 };
    const change = fc.record({
      what: fc.constantFrom('write', 'save', 'rename', 'move folder', 'remove', 'new folder'),
      from: fc.nat(11),
      to: fc.nat(11),
    });
    const folders = ['', 'a/', 'b/', 'a/deep/'];
    const pathAt = (index: number) =>
      `files/${folders[index % 4] ?? ''}${String(Math.floor(index / 4))}.step`;
    const folderAt = (index: number) => `files/${folders[1 + (index % 3)] ?? ''}`.slice(0, -1);
    await inside.write(pathAt(3), 'begin');
    await folder.read();
    await watch();
    let content = 0;
    const act = async ({ what, from, to }: { what: string; from: number; to: number }) => {
      const isThere = async (path: string) => (await inside.read(path)) !== undefined;
      content += 1;
      if (what === 'write') await inside.write(pathAt(to), String(content));
      else if (what === 'new folder') await inside.makeFolder(`${folderAt(to)}/new ${String(to)}`);
      else if (what === 'move folder') {
        // Such a folder is not always there, and the other one can be in the way.
        await inside.rename(folderAt(from), `files/moved ${String(to)}`).catch(() => undefined);
      } else if (await isThere(pathAt(from))) {
        if (what === 'save') await inside.saveSafely(pathAt(from), String(content));
        else if (what === 'remove') await inside.remove(pathAt(from));
        else await inside.rename(pathAt(from), pathAt(to));
      }
    };
    const rounds = await fc.sample(fc.array(change, { minLength: 1, maxLength: 5 }), {
      numRuns: 40,
      seed: 20_270_101,
    });
    for (const [round, changes] of rounds.entries()) {
      for (const one of changes) await act(one);
      await world.settle();
      const asked = [...told];
      told.clear();
      counts[asked.includes('files') ? 'all of them' : 'some folders'] += 1;
      const some = filesValueOf(await folder.read(asked));
      const other = filesValueOf(await files.open(inside.locate('')));
      expect([round, changes, some]).toEqual([round, changes, filesValueOf(await other.read())]);
      await other.close();
      filesValueOf(await folder.remember({ scan: round + 1, artifacts: {}, rejected: {} }));
    }
    console.log(`[watch] ${process.platform} | told in 40 rounds: ${JSON.stringify(counts)}`);
    expect(counts['some folders']).toBeGreaterThan(5);
    await folder.close();
  });

  it('says nothing about what is no matter of the files', async () => {
    const world = await begin();
    const { inside, folder, told, watch } = world;
    await inside.write('files/a.step', 'a');
    await inside.write('files/~$costs.xlsx', 'x');
    await world.settle();
    await folder.read();
    await watch();
    await world.settle();
    told.clear();
    await inside.write('.platform/local/state.json', '{}');
    await inside.write('.git/index', 'x');
    await inside.write('README.md', 'x');
    await inside.write('files/~$costs.xlsx', 'changed');
    filesValueOf(await folder.remember({ scan: 1, artifacts: {}, rejected: {} }));
    await world.settle();
    expect([...told]).toEqual([]);
    await folder.close();
  });
});

describe('gathering changes', ON_REAL_DISK, () => {
  type Tell = (changes: readonly FolderChange[] | undefined) => void;

  /** A system that tells what the test wants, and a clock that only the test moves on. */
  const begin = async (isPossible: () => boolean = () => true, disk: FileDisk = nodeDisk) => {
    const root = await newFolder();
    const hands = handsOn(root);
    await hands.write('files/a.step', 'a');
    const time = new AdvancingTime();
    time.stop();
    let now = time.now();
    const pass = async (milliseconds: number) => {
      // In small steps, so the clock shows the right time to whatever runs out.
      for (let step = 0; step < milliseconds; step += 10) {
        now += 10;
        await time.pass(10);
      }
    };
    const running: Tell[] = [];
    const files = createWorkFiles({
      disk,
      time: { now: () => now, after: (...timer) => time.after(...timer) },
      watchFolder: (_, __, listener) => {
        if (!isPossible()) return Promise.reject(new Error('not here'));
        running.push(listener);
        return Promise.resolve(() => {
          running.splice(running.indexOf(listener), 1);
          return Promise.resolve();
        });
      },
    });
    const folder = filesValueOf(await files.open(root));
    const start = now;
    const hints: { readonly at: number; readonly folders: readonly string[] }[] = [];
    const watch: FilesWatch = await folder.watch((folders) => {
      hints.push({ at: now - start, folders });
    });
    const change = (...paths: string[]) => {
      const changes = paths.map((one) => ({ place: path.join(root, one), isGone: true }));
      for (const tell of [...running]) tell(changes);
    };
    return { root, folder, hints, watch, running, change, pass };
  };

  it('tells once, 150 ms after the last change', async () => {
    const { hints, change, pass } = await begin();
    change('files/b/x.step');
    await pass(100);
    change('files/a/x.step', 'files/a/y.step');
    await pass(140);
    expect(hints).toEqual([]);
    await pass(500);
    expect(hints).toEqual([{ at: 250, folders: ['files/a', 'files/b'] }]);
  });

  it('tells at least every second while changes go on', async () => {
    const { hints, change, pass } = await begin();
    for (let count = 0; count < 60; count++) {
      change('files/log.txt');
      await pass(50);
    }
    expect(hints.map(({ at }) => at)).toEqual([1000, 2000, 3000]);
  });

  it.each<[string, () => unknown]>([
    [
      'throws',
      () => {
        throw new Error('The service has made a mistake');
      },
    ],
    [
      'gives a promise that fails',
      () => Promise.reject(new Error('The service has made a mistake')),
    ],
  ])(
    'goes on when whoever is told %s, and tells it again with the next change',
    async (_, fail) => {
      const rejected: unknown[] = [];
      const note = (reason: unknown) => rejected.push(reason);
      process.on('unhandledRejection', note);
      try {
        const { folder, change, pass } = await begin();
        const told: (readonly string[])[] = [];
        const watch = await folder.watch((folders) => {
          told.push(folders);
          if (told.length === 1) return fail() as undefined;
        });
        change('files/a/x.step');
        await pass(200);
        change('files/b/x.step');
        await pass(200);
        change('files/c/x.step');
        await pass(200);
        expect(told).toEqual([['files/a'], ['files/a', 'files/b'], ['files/c']]);
        expect(watch.isRunning).toBe(true);
        await folder.close();
        await new Promise((resolve) => setImmediate(resolve));
        expect(rejected).toEqual([]);
      } finally {
        process.off('unhandledRejection', note);
      }
    },
  );

  // Not an answer of the system, which has a code: a mistake in this package.
  it('goes on after a mistake of its own, and tells everything then', async () => {
    let isWrong = false;
    const { folder, hints, watch, running, change, pass } = await begin(() => true, {
      ...nodeDisk,
      status: (place) => {
        if (isWrong) return Promise.reject(new TypeError('This is a mistake'));
        return nodeDisk.status(place);
      },
    });
    await folder.read();
    const [before] = running;
    isWrong = true;
    change('files/a/x.step');
    await pass(200);
    expect(hints).toEqual([]);
    isWrong = false;
    change('files/b/x.step');
    await pass(200);
    expect(hints.map(({ folders }) => folders)).toEqual([['files']]);
    // Nobody knows what was missed, so it has also begun anew.
    expect(running).toHaveLength(1);
    expect(running[0]).not.toBe(before);
    expect(watch.isRunning).toBe(true);
    await folder.close();
  });

  it('begins anew and tells everything when the system has lost track', async () => {
    const { hints, watch, running, pass } = await begin();
    const [before] = running;
    before?.(undefined);
    await pass(200);
    expect(hints).toEqual([{ at: 150, folders: ['files'] }]);
    expect(running).toHaveLength(1);
    expect(running[0]).not.toBe(before);
    expect(watch.isRunning).toBe(true);
  });

  it('tells when nothing is noticed any more, and everything else goes on', async () => {
    let isPossible = true;
    const { folder, hints, watch, change, pass } = await begin(() => isPossible);
    isPossible = false;
    // The working copy itself: it was moved, or its drive is gone.
    change('');
    await pass(200);
    expect(hints).toEqual([{ at: 150, folders: ['files'] }]);
    expect(watch.isRunning).toBe(false);
    expect(filesValueOf(await folder.read()).files).toHaveLength(1);
  });

  it('does not run where it is not possible, and everything else does', async () => {
    const { folder, watch } = await begin(() => false);
    expect(watch.isRunning).toBe(false);
    expect(filesValueOf(await folder.read()).files).toHaveLength(1);
    await watch.stop();
    await folder.close();
  });

  it('tells when a file is finished that was not in a reading before the watch began', async () => {
    const { folder, pass } = await begin();
    expect(filesValueOf(await folder.read()).files[0]?.hash).toBeUndefined();
    const told: (readonly string[])[] = [];
    await folder.watch((folders) => told.push(folders));
    await pass(1000);
    expect(told).toEqual([['files']]);
    expect(filesValueOf(await folder.read()).files[0]?.hash).toBeDefined();
  });

  it('looks at a closed file again, in longer and longer pauses', async () => {
    const { root, folder: other } = await begin();
    await other.close();
    let isClosed = true;
    const time = new AdvancingTime();
    time.stop();
    let now = time.now() + 60_000;
    const start = now;
    const files = createWorkFiles({
      disk: {
        ...nodeDisk,
        openToRead: (file) =>
          isClosed && file.endsWith('a.step')
            ? Promise.reject(Object.assign(new Error(), { code: 'EBUSY' }))
            : nodeDisk.openToRead(file),
      },
      time: { now: () => now, after: time.after },
      watchFolder: () => Promise.resolve(() => Promise.resolve()),
    });
    const folder = filesValueOf(await files.open(root));
    const hints: number[] = [];
    const reading: Promise<unknown>[] = [];
    await folder.watch((folders) => {
      hints.push((now - start) / 1000);
      reading.push(folder.read(folders));
    });
    await folder.read();
    const pass = async (seconds: number) => {
      for (let step = 0; step < seconds * 20; step++) {
        now += 50;
        await time.pass(50);
        await Promise.all(reading.splice(0));
      }
    };
    await pass(100);
    const gaps = hints.map((at, index) => at - (hints[index - 1] ?? 0));
    expect(gaps.slice(0, 7).map(Math.round)).toEqual([1, 1, 2, 4, 8, 16, 30]);
    isClosed = false;
    await pass(40);
    const count = hints.length;
    await pass(100);
    expect(hints).toHaveLength(count);
    await folder.close();
  });
});

describe('a file that moves while the folders are read', ON_REAL_DISK, () => {
  it('is not missed, but the folders are not read for ever', async () => {
    const hands = handsOn(await newFolder());
    await hands.write('files/a/one.step', '1');
    await hands.write('files/b/two.step', '2');
    let listener: (changes: readonly FolderChange[] | undefined) => void = () => undefined;
    let moves = 0;
    let most = 1;
    const names = ['files/a/two.step', 'files/b/two.step'];
    const files = createWorkFiles({
      watchFolder: (_, __, listen) => {
        listener = listen;
        return Promise.resolve(() => Promise.resolve());
      },
      disk: {
        ...nodeDisk,
        list: async (place) => {
          const entries = await nodeDisk.list(place);
          // Folder "a" was read. Now the file comes there from the one that is read next.
          if (place === hands.locate('files/a') && moves < most) {
            const [to = '', from = ''] = moves % 2 === 0 ? names : names.toReversed();
            moves += 1;
            await hands.rename(from, to);
            listener([
              { place: hands.locate(from), isGone: true },
              { place: hands.locate(to), isGone: true },
            ]);
          }
          return entries;
        },
      },
    });
    const folder = filesValueOf(await files.open(hands.locate('')));
    await folder.watch(() => undefined);
    const paths = async () => filesValueOf(await folder.read()).files.map((file) => file.path);
    expect(await paths()).toEqual(['files/a/one.step', 'files/a/two.step']);
    [moves, most] = [1, Number.POSITIVE_INFINITY];
    await paths();
    expect(moves).toBe(1 + 4);
    await folder.close();
  });
});
