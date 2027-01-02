import type { WorkFiles, WorkFolder } from '@platform/core/ports';
import { describe, expect, it } from 'vitest';
import { watchForComputerPaths } from './computer-paths.ts';
import {
  describeFilesContract,
  filesProblemOf,
  filesValueOf,
  quietCopy,
  type FilesPlace,
} from './files-contract.ts';
import { ImaginaryDisk, type ImaginaryDiskOptions } from './imaginary-disk.ts';
import { createMemoryFiles } from './memory-files.ts';
import { handsInMemory, letPass } from './memory-hands.ts';

const PROJECT = '/computer/Ann/projects/robot';
const DESK = '/computer/Ann/Desktop';

const atOnce = <T>(work: () => T): Promise<T> => Promise.resolve().then(work);

const placeOn =
  (options: ImaginaryDiskOptions, takes = 0) =>
  (): Promise<FilesPlace> =>
    atOnce(() => {
      const disk = new ImaginaryDisk(options);
      let isStopped = false;
      const time = () => (isStopped ? 0 : takes);
      return {
        files: createMemoryFiles(disk),
        inside: handsInMemory(disk, PROJECT, time),
        outside: handsInMemory(disk, DESK, time),
        // Whoever is told something has the time to do something, as on a real computer.
        settle: async () => {
          isStopped = false;
          await letPass(disk);
        },
        pass: () => letPass(disk),
        stopTime: () =>
          atOnce(() => {
            isStopped = true;
          }),
      };
    });

describeFilesContract('in memory, as on Linux', placeOn({}));
describeFilesContract('in memory, as on a Mac', placeOn({ seesCapitals: false }));
describeFilesContract('in memory, without identifiers', placeOn({ namesFiles: false }));
describeFilesContract('in memory, on a slow computer', placeOn({}, 400));

describe('the watch for paths of the computer', () => {
  const folder = '/computer/Ann';
  const leaksOf = async (leaky: Partial<WorkFolder>): Promise<readonly string[]> => {
    const leaks: string[] = [];
    const files: WorkFiles = {
      open: () => Promise.resolve({ ok: true, value: leaky as WorkFolder }),
    };
    const watched = watchForComputerPaths(files, [folder], (where) => leaks.push(where));
    const open = filesValueOf(await watched.open(`${folder}/robot`));
    if (leaky.select) await open.select([`${folder}/a.step`]);
    if (leaky.createFolder) await open.createFolder('files/a');
    if (leaky.watch) await open.watch(() => undefined);
    if (leaky.prepareCopies) {
      const copies = await open.prepareCopies(
        { files: [], skipped: 0, notReadable: [] },
        [],
        quietCopy,
      );
      await filesValueOf(copies).place();
    }
    return leaks;
  };
  const selection = { files: [], skipped: 0, notReadable: [] };

  it('is quiet when there is none, although the folder goes in', async () => {
    const select = () => Promise.resolve({ ok: true as const, value: selection });
    expect(await leaksOf({ select })).toEqual([]);
  });

  it.each<[string, Partial<WorkFolder>, string]>([
    [
      'a result',
      {
        select: ([source = '']) =>
          Promise.resolve({
            ok: true,
            value: { ...selection, files: [{ number: 0, name: 'a.step', size: 1, source }] },
          }),
      },
      'files.open.value.select.value.files.0.source',
    ],
    [
      'a problem',
      {
        createFolder: () =>
          Promise.resolve({ ok: false, problem: { code: 'not-found', path: `${folder}/x` } }),
      },
      'files.open.value.createFolder.problem.path',
    ],
    [
      'a hint',
      {
        watch: (listener) => {
          listener([`${folder}/robot/files`]);
          return Promise.resolve({ isRunning: true, stop: () => Promise.resolve() });
        },
      },
      'files.open.value.watch.0.0',
    ],
    [
      'what a result gives later',
      {
        prepareCopies: () =>
          Promise.resolve({
            ok: true,
            value: {
              files: [],
              inTheWay: [],
              place: () =>
                Promise.resolve({
                  ok: false,
                  problem: { code: 'target-exists', paths: [`${folder}/x`] },
                }),
              discard: () => Promise.resolve(),
            },
          }),
      },
      'files.open.value.prepareCopies.value.place.problem.paths.0',
    ],
  ])('finds one in %s', async (_, leaky, where) => {
    expect(await leaksOf(leaky)).toEqual([where]);
  });
});

describe('the disk in memory, when something is wrong with it', () => {
  it.each([
    ['ENOSPC', { code: 'disk-full' }],
    ['EACCES', { code: 'not-permitted' }],
    ['EPERM', { code: 'not-permitted' }],
    ['EBUSY', { code: 'in-use' }],
    ['EIO', { code: 'disk-failed', system: 'EIO' }],
  ])('%s comes back as a value, and everything is as it was', async (trouble, problem) => {
    const disk = new ImaginaryDisk();
    disk.write(`${PROJECT}/files/a.step`, 'a');
    disk.write(`${DESK}/b.step`, 'b');
    const folder = filesValueOf(await createMemoryFiles(disk).open(PROJECT));
    const selection = filesValueOf(await folder.select([`${DESK}/b.step`]));
    const requests = [{ file: 0, to: 'files/new/b.step' }];
    const copies = filesValueOf(await folder.prepareCopies(selection, requests, quietCopy));
    disk.trouble = trouble;
    expect(filesProblemOf(await copies.place())).toEqual(problem);
    expect(filesProblemOf(await folder.createFile('files/c.step'))).toEqual(problem);
    const moves = [{ from: 'files/a.step', to: 'files/c.step' }];
    expect(filesProblemOf(await folder.move(moves))).toEqual(problem);
    await copies.discard();
    expect(filesProblemOf(await folder.prepareCopies(selection, requests, quietCopy))).toEqual(
      problem,
    );
    expect(disk.filesBelow(PROJECT)).toEqual([`${PROJECT}/files/a.step`]);
    expect(disk.list(`${PROJECT}/files`)).toEqual(['a.step']);
  });
});

it('the folder of a project can be written as Windows writes it', async () => {
  const disk = new ImaginaryDisk();
  const hands = handsInMemory(disk, 'C:\\Users\\Ann\\projects\\robot');
  await hands.write('files/parts/a.step', 'a');
  await hands.makeFolder('files/empty');
  expect(await hands.list()).toEqual(['files/parts/a.step']);
  const folder = filesValueOf(await createMemoryFiles(disk).open(hands.locate('')));
  filesValueOf(await folder.createFile('files/new/b.txt'));
  const found = filesValueOf(await folder.read());
  expect(found.files.map(({ path }) => path)).toEqual(['files/new/b.txt', 'files/parts/a.step']);
  expect(found.folders).toEqual(['files/empty', 'files/new', 'files/parts']);
});

it('a disk that does not see capitals tells changes by the names that it has', () => {
  const disk = new ImaginaryDisk({ seesCapitals: false });
  disk.write('/robot/files/Parts/a.step', 'a');
  const told: string[] = [];
  disk.onChange((path) => told.push(path));
  disk.write('/robot/files/PARTS/A.step', 'b');
  disk.write('/robot/files/parts/New.step', 'n');
  disk.remove('/robot/files/parts/a.STEP');
  expect(told.slice(0, 2)).toEqual(['/robot/files/Parts/a.step', '/robot/files/Parts/New.step']);
  // Its own name is gone by then.
  expect(told[2]).toBe('/robot/files/Parts/a.STEP');
});

it('a copy is as old as its original, as with the package for the real disk', async () => {
  const disk = new ImaginaryDisk();
  disk.write(`${DESK}/b.step`, 'b');
  const { modified } = disk.file(`${DESK}/b.step`) ?? {};
  disk.wait(5000);
  const folder = filesValueOf(await createMemoryFiles(disk).open(PROJECT));
  const selection = filesValueOf(await folder.select([`${DESK}/b.step`]));
  const requests = [{ file: 0, to: 'files/b.step' }];
  const copies = filesValueOf(await folder.prepareCopies(selection, requests, quietCopy));
  filesValueOf(await copies.place());
  expect(disk.file(`${PROJECT}/files/b.step`)?.modified).toBe(modified);
  // So it is finished at once.
  expect(filesValueOf(await folder.read()).files[0]?.hash).toMatch(/^sha256:/);
});

it('a file that another program holds is there, but nobody can say what is in it', async () => {
  const disk = new ImaginaryDisk();
  const inside = `${PROJECT}/files/a.step`;
  const outside = `${DESK}/b.step`;
  disk.write(inside, 'a');
  disk.write(outside, 'b');
  disk.wait(1000);
  const folder = filesValueOf(await createMemoryFiles(disk).open(PROJECT));
  const chosen = filesValueOf(await folder.select([outside]));
  disk.hold(inside, true);
  disk.hold(outside, true);
  const [file] = filesValueOf(await folder.read()).files;
  expect(file).toMatchObject({ path: 'files/a.step', size: 1 });
  expect(file?.hash).toBeUndefined();
  const part = { offset: 0, length: 9 };
  expect(filesProblemOf(await folder.readPart('files/a.step', part))).toEqual({ code: 'in-use' });
  const late = filesValueOf(await folder.select([outside]));
  expect(late).toMatchObject({ files: [], notReadable: ['b.step'] });
  const problem = { code: 'source-not-readable', name: 'b.step' };
  expect(filesProblemOf(await folder.hashSelected(chosen, 0))).toEqual(problem);
  const requests = [{ file: 0, to: 'files/b.step' }];
  expect(filesProblemOf(await folder.prepareCopies(chosen, requests, quietCopy))).toEqual(problem);
  disk.hold(inside, false);
  expect(filesValueOf(await folder.read()).files[0]?.hash).toMatch(/^sha256:/);
});
