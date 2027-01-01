import { describe, expect, it } from 'vitest';
import {
  describeFilesContract,
  filesProblemOf,
  filesValueOf,
  quietCopy,
  type FilesPlace,
  type Hands,
} from './files-contract.ts';
import { ImaginaryDisk, type ImaginaryDiskOptions } from './imaginary-disk.ts';
import { createMemoryFiles } from './memory-files.ts';

const PROJECT = '/computer/Ann/Platform/projects/robot';
const DESK = '/computer/Ann/Desktop';

/** What happens at once on the thought disk, as if it took its time. */
const atOnce = <T>(work: () => T): Promise<T> => Promise.resolve().then(work);

function handsAt(disk: ImaginaryDisk, folder: string): Hands {
  const locate = (path: string) => (path === '' ? folder : `${folder}/${path}`);
  return {
    write: (path, content) => atOnce(() => disk.write(locate(path), content)),
    saveSafely: (path, content) => atOnce(() => disk.saveSafely(locate(path), content)),
    rename: (from, to) => atOnce(() => disk.rename(locate(from), locate(to))),
    remove: (path) => atOnce(() => disk.remove(locate(path))),
    makeFolder: (path) => atOnce(() => disk.makeFolder(locate(path))),
    makeLink: (path) =>
      atOnce(() => {
        disk.makeLink(locate(path));
        return true;
      }),
    read: (path) => atOnce(() => disk.text(locate(path))),
    list: () =>
      atOnce(() =>
        disk
          .filesBelow(folder)
          .filter((path) => !path.startsWith(`${folder}/.platform/`))
          .map((path) => path.slice(folder.length + 1)),
      ),
    locate,
  };
}

const placeOn = (options: ImaginaryDiskOptions) => (): Promise<FilesPlace> =>
  atOnce(() => {
    const disk = new ImaginaryDisk(options);
    return {
      files: createMemoryFiles(disk),
      inside: handsAt(disk, PROJECT),
      outside: handsAt(disk, DESK),
      // Whoever is told something has the time to do something, as on a real computer.
      settle: async () => {
        for (let count = 0; count < 20; count++) {
          disk.wait(100);
          await new Promise((resolve) => setImmediate(resolve));
        }
      },
    };
  });

describeFilesContract('in memory, as on Linux', placeOn({}));
describeFilesContract('in memory, as on a Mac', placeOn({ seesCapitals: false }));

describeFilesContract('in memory, without identifiers', placeOn({ namesFiles: false }));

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
