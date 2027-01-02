// What everything that reaches the files of a project has to do. The stand-in
// in memory and the package for the real disk go through the same tests, so a
// test of the service with the one in memory says something about the other
// (05-teststrategie.md, T5). Nothing here is possible only in memory.

import type {
  CopyControl,
  CopyRequest,
  FilesProblem,
  FilesResult,
  FoundFile,
  FoundFiles,
  PreparedCopies,
  RememberedFiles,
  Selection,
  WorkFiles,
  WorkFolder,
} from '@platform/core/ports';
import { describe, expect, it, onTestFinished } from 'vitest';
import { watchForComputerPaths } from './computer-paths.ts';
import { hashOfContent } from './imaginary-disk.ts';

/**
 * A folder of the computer, changed behind the back of the application, as
 * programs and people do it. Paths are below this folder, with "/", and written
 * exactly as given.
 */
export interface Hands {
  /** Into the file that is there, or a new one. Folders above are made. */
  write(path: string, content: string | Uint8Array): Promise<void>;
  /** As most programs save: a new file takes the place of the old one. */
  saveSafely(path: string, content: string): Promise<void>;
  /** A file or a folder. */
  rename(from: string, to: string): Promise<void>;
  /** As if it had been saved then: "2026-05-01T10:00:00Z". */
  setModified(path: string, time: string): Promise<void>;
  /** A file or a folder with everything in it. */
  remove(path: string): Promise<void>;
  makeFolder(path: string): Promise<void>;
  /** A symbolic link, or false if this computer lets nobody make one. */
  makeLink(path: string): Promise<boolean>;
  /** undefined if there is no such file. */
  read(path: string): Promise<string | undefined>;
  /** All files below, as they are written on the disk, in order. */
  list(): Promise<readonly string[]>;
  /** The path of the computer. */
  locate(path: string): string;
}

export interface FilesPlace {
  readonly files: WorkFiles;
  /** The working copy of a project, empty at first. */
  readonly inside: Hands;
  /** Another folder, from which the user takes files. */
  readonly outside: Hands;
  /**
   * Comes back when what was written is finished, and every hint that it was
   * worth has been given.
   */
  settle(): Promise<void>;
  /**
   * Some time passes, and nothing else: unlike "settle" it gives the system no reason to
   * tell something, so what it does not tell by itself stays unknown.
   */
  pass(): Promise<void>;
  /**
   * From now on the clock of the application stands still, until "settle". So
   * what a test writes next was written just now, however slow the computer is.
   */
  stopTime(): Promise<void>;
}

const nothing: RememberedFiles = { scan: 0, artifacts: {}, rejected: {} };
const artifact = '01MA82GVV8E0EFM5SV2ZTCZ3FA';

export const quietCopy: CopyControl = { onProgress: () => undefined, isCancelled: () => false };

/** In the list of exceptions (06-speicher.md, section 8), one or two for each line. */
const leftOut: readonly string[] = [
  '.DS_Store',
  '.AppleDouble/a.step',
  '._case.step',
  '.Spotlight-V100/a',
  '.fseventsd/a',
  '.Trashes/a',
  'Thumbs.db',
  'thumbs.DB',
  'ehthumbs.db',
  'desktop.ini',
  'Desktop.ini',
  '$RECYCLE.BIN/a.step',
  '~$costs.xlsx',
  '.~lock.costs.ods#',
  '~board.kicad_sch.lck',
  'board.kicad_prl',
  'fp-info-cache',
  'board-backups/board-2026.zip',
  'board-bak',
  '_autosave-board.kicad_sch',
  'case.FCStd1',
  'case.fcstd12',
  'case.FCBak',
  '.pio/build/firmware.bin',
  'notes.bak',
  'notes.tmp',
  'notes.swp',
  'notes.txt~',
  'case.step.platform-part',
];
/** Close to the list, but not in it. */
const notLeftOut: readonly string[] = [
  '.gitkeep',
  'backup.txt',
  'board.kicad_sch',
  'case.FCStd',
  'case.FCStd123',
  'desktop.ini.txt',
  'lock.lck',
  'pio/a.txt',
  'tmp',
];

export function filesValueOf<T>(result: FilesResult<T>): T {
  if (!result.ok) throw new Error(`Unexpected problem: ${JSON.stringify(result.problem)}`);
  return result.value;
}

export function filesProblemOf(result: FilesResult<unknown>): FilesProblem | undefined {
  return result.ok ? undefined : result.problem;
}

interface World {
  readonly place: FilesPlace;
  readonly folder: WorkFolder;
  /** Waits until everything is finished and reads. */
  readonly look: (folders?: readonly string[]) => Promise<FoundFiles>;
  /** Reads, and keeps what was found as the run with this number. */
  readonly run: () => Promise<FoundFiles>;
  readonly again: () => Promise<WorkFolder>;
  readonly choose: (...paths: string[]) => Promise<Selection>;
  readonly prepare: (
    selection: Selection,
    ...requests: CopyRequest[]
  ) => Promise<FilesResult<PreparedCopies>>;
}

async function createWorld(makePlace: () => Promise<FilesPlace>): Promise<World> {
  const place = await makePlace();
  const { inside, outside } = place;
  const leaks: string[] = [];
  const files = watchForComputerPaths(
    place.files,
    [inside.locate(''), outside.locate('')],
    (where) => leaks.push(where),
  );
  // Whatever a test asks for, no answer and no hint names a path of the computer.
  onTestFinished(() => {
    expect(leaks).toEqual([]);
  });
  const again = async () => filesValueOf(await files.open(inside.locate('')));
  const folder = await again();
  const look = async (folders?: readonly string[]) => {
    await place.settle();
    return filesValueOf(await folder.read(folders));
  };
  return {
    place,
    folder,
    look,
    run: async () => {
      const found = await look();
      const memory = filesValueOf(await folder.remembered());
      filesValueOf(await folder.remember({ ...memory, scan: memory.scan + 1 }));
      return found;
    },
    again,
    choose: async (...paths) =>
      filesValueOf(await folder.select(paths.map((path) => outside.locate(path)))),
    prepare: (selection, ...requests) => folder.prepareCopies(selection, requests, quietCopy),
  };
}

const pathsOf = ({ files }: FoundFiles): readonly string[] => files.map(({ path }) => path);
const fileAt = ({ files }: FoundFiles, path: string): FoundFile => {
  const file = files.find((one) => one.path === path);
  if (!file) throw new Error(`Nothing was found at ${path}.`);
  return file;
};

/**
 * "timeout" is for each test, in milliseconds. Every test makes its own world
 * in its first line, because one that takes too long goes on in the background.
 */
export function describeFilesContract(
  name: string,
  makePlace: () => Promise<FilesPlace>,
  options: { readonly timeout?: number } = {},
): void {
  const begin = (): Promise<World> => createWorld(makePlace);

  describe(`the files of a project (${name})`, options, () => {
    describe('reading', () => {
      it('finds nothing where there is nothing, also without the folder', async () => {
        const { look } = await begin();
        expect(await look()).toEqual({ files: [], folders: [] });
      });

      it('finds every file below "files" and every folder, also an empty one', async () => {
        const { place, look } = await begin();
        await place.inside.write('files/b.step', 'b');
        await place.inside.write('files/a/deep/c.txt', 'ccc');
        await place.inside.write('files/.hidden', '');
        await place.inside.makeFolder('files/empty/inside');
        await place.inside.write('README.md', 'not below "files"');
        const found = await look();
        expect(pathsOf(found)).toEqual(['files/.hidden', 'files/a/deep/c.txt', 'files/b.step']);
        expect(found.folders).toEqual([
          'files/a',
          'files/a/deep',
          'files/empty',
          'files/empty/inside',
        ]);
        expect(fileAt(found, 'files/a/deep/c.txt')).toMatchObject({
          size: 3,
          hash: hashOfContent('ccc'),
          first: 1,
        });
        for (const { modified, twin } of found.files) {
          expect(modified).toMatch(/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
          expect(twin).toBeUndefined();
        }
      });

      it('finds a file again that was renamed or moved outside: same hash, same identifier', async () => {
        const { place, run } = await begin();
        await place.inside.write('files/a.step', 'content of a');
        await place.inside.write('files/sub/b.step', 'content of b');
        const before = await run();
        await place.inside.rename('files/a.step', 'files/other name.step');
        await place.inside.rename('files/sub', 'files/moved');
        const after = await run();
        expect(pathsOf(after)).toEqual(['files/moved/b.step', 'files/other name.step']);
        for (const [from, to] of [
          ['files/a.step', 'files/other name.step'],
          ['files/sub/b.step', 'files/moved/b.step'],
        ] as const) {
          const { hash, fileId } = fileAt(before, from);
          expect(fileAt(after, to)).toMatchObject({
            hash,
            ...(fileId !== undefined && { fileId }),
          });
          expect(fileAt(after, to).first).toBe(2);
        }
      });

      // Linux gives the number of a file that is gone to the next one that is made.
      it('never gives the identifier of a file to another one', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a.step', 'a');
        const { fileId } = fileAt(await run(), 'files/a.step');
        await place.inside.remove('files/a.step');
        await place.inside.write('files/b.step', 'b');
        const other = fileAt(await look(), 'files/b.step').fileId;
        expect(other === undefined || other !== fileId).toBe(true);
      });

      it('finds another content also if a file of the same size was moved there', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a.step', 'aaa');
        await place.inside.write('files/b.step', 'bbb');
        const before = await run();
        await place.inside.rename('files/b.step', 'files/a.step');
        const file = fileAt(await look(), 'files/a.step');
        // Without identifiers only the time could tell, if it is another one.
        const isKnown = fileAt(before, 'files/a.step').fileId === undefined;
        expect(isKnown || file.hash === hashOfContent('bbb')).toBe(true);
      });

      it('says where a file lay in the last run, if it had another path then', async () => {
        const { place, run, look } = await begin();
        for (const [index, name] of ['a.step', 'b.step', 'sub/c.step', 'd.step'].entries()) {
          await place.inside.write(`files/${name}`, 'x'.repeat(index + 1));
        }
        const before = await run();
        expect(before.files.every(({ from }) => from === undefined)).toBe(true);
        await place.inside.rename('files/a.step', 'files/renamed.step');
        // In the place of another file, in a folder that was renamed, and saved where it was.
        await place.inside.remove('files/d.step');
        await place.inside.rename('files/b.step', 'files/d.step');
        await place.inside.rename('files/sub', 'files/other');
        await place.inside.write('files/new.step', 'new');
        for (const found of [await look(), await look(['files'])]) {
          expect(found.files.map(({ path, from }) => [path, from])).toEqual([
            ['files/d.step', 'files/b.step'],
            ['files/new.step', undefined],
            ['files/other/c.step', 'files/sub/c.step'],
            ['files/renamed.step', 'files/a.step'],
          ]);
        }
        await run();
        // It is about the last run that was kept, and that one knows the new paths.
        expect((await look()).files.every(({ from }) => from === undefined)).toBe(true);
      });

      it('does not take a copy, or what was not finished then, for a file that moved', async () => {
        const { place, folder, look, run } = await begin();
        await place.inside.write('files/a.step', 'a');
        await run();
        await place.stopTime();
        await place.inside.write('files/part.saving', 'part');
        filesValueOf(await folder.read());
        filesValueOf(await folder.remember({ ...nothing, scan: 2 }));
        await place.inside.rename('files/part.saving', 'files/whole.step');
        await place.inside.write('files/copy.step', 'a');
        const { files } = await look();
        expect(files.map(({ path, from }) => [path, from])).toEqual([
          ['files/a.step', undefined],
          ['files/copy.step', undefined],
          ['files/whole.step', undefined],
        ]);
      });

      it('finds another content, however it was saved', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a.txt', 'one');
        await place.inside.write('files/b.txt', 'one');
        await run();
        await place.inside.write('files/a.txt', 'two');
        await place.inside.saveSafely('files/b.txt', 'two');
        const found = await look();
        expect(pathsOf(found)).toEqual(['files/a.txt', 'files/b.txt']);
        for (const { hash, first } of found.files) {
          expect({ hash, first }).toEqual({ hash: hashOfContent('two'), first: 1 });
        }
      });

      it('finds a name that only got other capitals', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/Case.step', 'c');
        await run();
        await place.inside.rename('files/Case.step', 'files/case.step');
        const found = await look();
        expect(pathsOf(found)).toEqual(['files/case.step']);
        expect(fileAt(found, 'files/case.step').hash).toBe(hashOfContent('c'));
      });

      it('gives names in the normal form NFC and still reaches the file', async () => {
        const { place, folder, look } = await begin();
        await place.inside.write('files/Gera\u0308te/Geha\u0308use.step', 'c');
        const path = 'files/Ger\u00e4te/Geh\u00e4use.step';
        const found = await look();
        expect([pathsOf(found), found.folders]).toEqual([[path], ['files/Ger\u00e4te']]);
        const part = filesValueOf(await folder.readPart(path, { offset: 0, length: 9 }));
        expect(Buffer.from(part.data).toString()).toBe('c');
        const [onDisk] = await place.inside.list();
        expect(filesValueOf(await folder.pathOnDisk(path))).toBe(onDisk);
      });

      // Only some disks keep both; the others have one file then.
      it.each([
        ['capitals', 'files/Case.step', 'files/case.step'],
        ['the normal form', 'files/a\u0308.step', 'files/\u00e4.step'],
      ])('names two files as twins that differ only in %s', async (_, one, other) => {
        const { place, look } = await begin();
        await place.inside.write(one, 'one');
        await place.inside.write(other, 'other');
        await place.inside.write('files/apart.step', 'apart');
        const isBoth = (await place.inside.list()).length === 3;
        const twins = (await look()).files.filter(({ twin }) => twin);
        expect(twins.map(({ path }) => path)).toEqual(
          isBoth ? [one, other].map((path) => path.normalize('NFC')).sort() : [],
        );
      });

      it.each(leftOut)('never shows %s', async (path) => {
        const { place, look } = await begin();
        await place.inside.write(`files/sub/${path}`, 'x');
        await place.inside.write(`files/${path}`, 'x');
        await place.inside.write('files/seen.step', 'x');
        expect(pathsOf(await look())).toEqual(['files/seen.step']);
      });

      it('shows names that only look like those', async () => {
        const { place, look } = await begin();
        for (const path of notLeftOut) await place.inside.write(`files/${path}`, 'x');
        expect(pathsOf(await look())).toEqual(notLeftOut.map((path) => `files/${path}`).sort());
      });

      it('leaves out symbolic links', async () => {
        const { place, look } = await begin();
        await place.inside.write('files/a.step', 'a');
        await place.inside.makeLink('files/link.step');
        expect(pathsOf(await look())).toEqual(['files/a.step']);
      });

      it('does not say what is in a file that was written just now', async () => {
        const { place, folder, run, look } = await begin();
        await place.inside.write('files/old.txt', 'old');
        await place.inside.write('files/a.txt', 'one');
        await run();
        await place.stopTime();
        await place.inside.write('files/a.txt', 'two');
        await place.inside.write('files/b.txt', 'new');
        const found = filesValueOf(await folder.read());
        expect(fileAt(found, 'files/a.txt').hash).toBeUndefined();
        expect(fileAt(found, 'files/b.txt').hash).toBeUndefined();
        expect(fileAt(found, 'files/old.txt').hash).toBe(hashOfContent('old'));
        const later = await look();
        expect(fileAt(later, 'files/a.txt').hash).toBe(hashOfContent('two'));
        expect(fileAt(later, 'files/b.txt').hash).toBe(hashOfContent('new'));
      });
    });

    describe('reading some folders again', () => {
      it('gives the whole, with what is new in them', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a/one.txt', '1');
        await place.inside.write('files/b/two.txt', '2');
        await place.inside.write('files/c/sub/three.txt', '3');
        await run();
        await place.inside.rename('files/a/one.txt', 'files/b/one.txt');
        await place.inside.remove('files/c');
        const some = await look(['files/a', 'files/b', 'files/c']);
        expect(pathsOf(some)).toEqual(['files/b/one.txt', 'files/b/two.txt']);
        expect(some).toEqual(await look());
      });

      it('does not look at the others', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a/one.txt', '1');
        await place.inside.write('files/ab/two.txt', '2');
        await run();
        await place.inside.write('files/a/new.txt', 'new');
        await place.inside.write('files/ab/new.txt', 'new');
        expect(pathsOf(await look(['files/a']))).toEqual([
          'files/a/new.txt',
          'files/a/one.txt',
          'files/ab/two.txt',
        ]);
      });

      // Most disks keep both; on a Mac it is one folder.
      it('gives everything in two folders with one name in two normal forms', async () => {
        const { place, run, look } = await begin();
        await place.inside.write('files/a\u0308/one.txt', '1');
        await place.inside.write('files/\u00e4/two.txt', '2');
        await run();
        await place.inside.write('files/\u00e4/three.txt', '3');
        const found = await look(['files/\u00e4']);
        expect(pathsOf(found)).toEqual([
          'files/\u00e4/one.txt',
          'files/\u00e4/three.txt',
          'files/\u00e4/two.txt',
        ]);
        expect(found.folders).toEqual(['files/\u00e4']);
      });

      it('reads everything if nothing was read before', async () => {
        const { place, look } = await begin();
        await place.inside.write('files/a/one.txt', '1');
        await place.inside.write('files/b/two.txt', '2');
        expect(pathsOf(await look(['files/a']))).toEqual(['files/a/one.txt', 'files/b/two.txt']);
      });
    });

    describe('remembering', () => {
      const memory: RememberedFiles = {
        scan: 7,
        artifacts: { [artifact]: { seen: 7, fileId: '9007199254740993', lost: true } },
        rejected: {
          [artifact]: [
            { path: 'files/old/holder.step', fileId: '12', hash: hashOfContent('holder') },
            { hash: hashOfContent('gone') },
          ],
        },
      };

      it('knows nothing at first, and after a restart what it was given', async () => {
        const { folder, again } = await begin();
        expect(filesValueOf(await folder.remembered())).toEqual(nothing);
        filesValueOf(await folder.remember(memory));
        expect(filesValueOf(await folder.remembered())).toEqual(memory);
        await folder.close();
        expect(filesValueOf(await (await again()).remembered())).toEqual(memory);
      });

      it('knows since which run there is a file at a path', async () => {
        const { place, folder, run, again } = await begin();
        await place.inside.write('files/a.txt', 'a');
        await place.inside.write('files/b.txt', 'b');
        await run();
        await place.inside.write('files/c.txt', 'c');
        await place.inside.saveSafely('files/a.txt', 'another');
        await place.inside.remove('files/b.txt');
        await run();
        await place.inside.write('files/b.txt', 'b');
        await place.settle();
        await folder.close();
        const found = filesValueOf(await (await again()).read());
        expect(found.files.map(({ path, first }) => [path, first])).toEqual([
          ['files/a.txt', 1],
          ['files/b.txt', 3],
          ['files/c.txt', 2],
        ]);
      });

      it('gives the same number until the run is kept', async () => {
        const { place, look } = await begin();
        await place.inside.write('files/a.txt', 'a');
        for (let count = 0; count < 2; count++) {
          expect(fileAt(await look(), 'files/a.txt').first).toBe(1);
        }
      });

      it.each(['is gone', 'cannot be read'])('begins anew if its file %s', async (what) => {
        const { place, folder, run, again } = await begin();
        await place.inside.write('files/a.txt', 'a');
        await run();
        await folder.close();
        const index = '.platform/local/files-index.json';
        if (what === 'is gone') await place.inside.remove(index);
        else await place.inside.write(index, '{"scan":');
        const next = await again();
        expect(filesValueOf(await next.remembered())).toEqual(nothing);
        expect(filesValueOf(await next.read()).files).toMatchObject([
          { path: 'files/a.txt', hash: hashOfContent('a'), first: 1 },
        ]);
      });
    });

    describe('watching', () => {
      it('tells in which folder something has changed, once it is quiet', async () => {
        const { place, folder, look } = await begin();
        await place.inside.write('files/a/one.txt', '1');
        await place.inside.write('files/b/two.txt', '2');
        await look();
        const hints: (readonly string[])[] = [];
        const watch = await folder.watch((folders) => hints.push(folders));
        expect(watch.isRunning).toBe(true);
        await place.settle();
        hints.length = 0;
        await place.inside.rename('files/a/one.txt', 'files/b/one.txt');
        await place.settle();
        const told = new Set(hints.flat());
        expect(told.size).toBeGreaterThan(0);
        // Whoever reads these folders again knows everything.
        expect(pathsOf(await look([...told]))).toEqual(['files/b/one.txt', 'files/b/two.txt']);
        await watch.stop();
      });

      it('tells it for a whole folder that was renamed, and for one that is new', async () => {
        const { place, folder, look } = await begin();
        await place.inside.write('files/a/deep/one.txt', '1');
        await look();
        const told = new Set<string>();
        const watch = await folder.watch((folders) => {
          for (const one of folders) told.add(one);
        });
        await place.inside.rename('files/a', 'files/renamed');
        await place.inside.write('files/new/two.txt', '2');
        await place.settle();
        expect(pathsOf(await look([...told]))).toEqual([
          'files/new/two.txt',
          'files/renamed/deep/one.txt',
        ]);
        await watch.stop();
      });

      it('tells when a file that was being written can be read, and nobody has to ask', async () => {
        const { place, folder } = await begin();
        await place.inside.write('files/old.txt', 'old');
        await place.settle();
        filesValueOf(await folder.read());
        // As the service does it: every hint makes it read again.
        let reading: Promise<unknown> = Promise.resolve();
        let found: FoundFiles | undefined;
        const hashes: (string | undefined)[] = [];
        const watch = await folder.watch((folders) => {
          reading = reading.then(async () => {
            found = filesValueOf(await folder.read(folders));
            hashes.push(found.files.find(({ path }) => path === 'files/a/one.txt')?.hash);
          });
        });
        await place.inside.write('files/a/one.txt', '1');
        await place.settle();
        await reading;
        await place.settle();
        await reading;
        expect(hashes.at(-1)).toBe(hashOfContent('1'));
        // And then it is quiet: nothing is left to look at.
        const count = hashes.length;
        await place.settle();
        expect(hashes).toHaveLength(count);
        await watch.stop();
      });

      it('tells it also of a file that was being written when it began', async () => {
        const { place, folder, look } = await begin();
        await place.stopTime();
        await place.inside.write('files/a/one.txt', '1');
        const [file] = filesValueOf(await folder.read()).files;
        expect(file?.hash).toBeUndefined();
        const told = new Set<string>();
        const watch = await folder.watch((folders) => {
          for (const one of folders) told.add(one);
        });
        await place.settle();
        expect([...told].some((one) => one === 'files' || one === 'files/a')).toBe(true);
        expect(fileAt(await look([...told]), 'files/a/one.txt').hash).toBe(hashOfContent('1'));
        await watch.stop();
      });

      // Not every system tells everything of a file, and it depends on how the file has
      // got its name. So each way in which the application gives one is asked.
      const to = 'files/a/case.step';
      const ownActions: Readonly<Record<string, (world: World) => Promise<unknown>>> = {
        copied: async ({ place, choose, prepare }) => {
          await place.outside.write('case.step', 'case');
          const copies = await prepare(await choose('case.step'), { file: 0, to });
          filesValueOf(await filesValueOf(copies).place());
        },
        made: async ({ folder }) => filesValueOf(await folder.createFile(to)),
        renamed: async ({ place, folder }) => {
          await place.inside.write('files/a/old.step', 'case');
          await place.settle();
          filesValueOf(await folder.move([{ from: 'files/a/old.step', to }]));
        },
        'moved into another folder': async ({ place, folder }) => {
          await place.inside.write('files/b/case.step', 'case');
          await place.settle();
          filesValueOf(await folder.move([{ from: 'files/b/case.step', to }]));
        },
      };
      it.each(
        Object.keys(ownActions).flatMap((own) =>
          ['removed', 'changed'].map((later) => ({ own, later })),
        ),
      )('tells of a file that was $own here that it is $later outside', async ({ own, later }) => {
        const world = await begin();
        const { place, folder, look } = world;
        await place.inside.write('files/a/other.txt', 'other');
        await look();
        const told = new Set<string>();
        const watch = await folder.watch((folders) => {
          for (const one of folders) told.add(one);
        });
        await ownActions[own]?.(world);
        expect(pathsOf(await look())).toContain(to);
        // Everything about the own action has been told by now.
        told.clear();
        if (later === 'removed') await place.inside.remove(to);
        else await place.inside.write(to, 'another content');
        for (let count = 0; count < 300 && told.size === 0; count++) await place.pass();
        expect([...told]).not.toEqual([]);
        const found = await look([...told]);
        if (later === 'removed') expect(pathsOf(found)).not.toContain(to);
        else expect(fileAt(found, to).hash).toBe(hashOfContent('another content'));
        await watch.stop();
      });

      it.each(['stopped', 'closed'])('tells nothing any more when it is %s', async (how) => {
        const { place, folder } = await begin();
        await place.inside.makeFolder('files');
        let count = 0;
        const watch = await folder.watch(() => {
          count += 1;
        });
        if (how === 'stopped') await watch.stop();
        else await folder.close();
        const before = count;
        await place.inside.write('files/a.txt', 'a');
        await place.settle();
        expect([watch.isRunning, count]).toEqual([false, before]);
      });
    });

    describe('what the user has chosen', () => {
      it('lists single files and whole folders, with names and sizes', async () => {
        const { place, choose } = await begin();
        await place.outside.write('a/plan.pdf', '12345');
        await place.outside.write('Bracket/arm.step', '1');
        await place.outside.write('Bracket/parts/Geha\u0308use.step', '22');
        await place.outside.write('Bracket/.DS_Store', 'x');
        const isLinked = await place.outside.makeLink('Bracket/link.step');
        const selection = await choose('a/plan.pdf', 'Bracket');
        expect(selection.files.map(({ name, size }) => [name, size])).toEqual([
          ['plan.pdf', 5],
          ['Bracket/arm.step', 1],
          ['Bracket/parts/Geh\u00e4use.step', 2],
        ]);
        expect(selection).toMatchObject({ skipped: isLinked ? 2 : 1, notReadable: [] });
        expect(selection.folder).toBeUndefined();
        expect((await choose('Bracket')).folder).toBe('Bracket');
        expect((await choose('a/plan.pdf')).folder).toBeUndefined();
      });

      it('names what is not there', async () => {
        const { choose } = await begin();
        expect(await choose('gone.step')).toMatchObject({ files: [], notReadable: ['gone.step'] });
      });

      it('knows the hash of a file before it is copied', async () => {
        const { place, folder, choose } = await begin();
        await place.outside.write('a.step', 'content');
        const selection = await choose('a.step');
        const hash = await folder.hashSelected(selection, 0);
        expect(filesValueOf(hash)).toBe(hashOfContent('content'));
        await place.outside.remove('a.step');
        expect(filesProblemOf(await folder.hashSelected(selection, 0))).toEqual({
          code: 'source-missing',
          name: 'a.step',
        });
      });
    });

    describe('copying', () => {
      it('shows nothing until all copies are there, then all of them', async () => {
        const { place, look, choose, prepare } = await begin();
        await place.outside.write('a.step', 'aaa');
        await place.outside.write('sub/a.step', 'bbbb');
        const before = await place.outside.list();
        const copies = filesValueOf(
          await prepare(
            await choose('a.step', 'sub/a.step'),
            { file: 0, to: 'files/mechanical/a.step' },
            { file: 1, to: 'files/new/b.step' },
          ),
        );
        expect(copies).toMatchObject({
          files: [
            { path: 'files/mechanical/a.step', size: 3, hash: hashOfContent('aaa') },
            { path: 'files/new/b.step', size: 4, hash: hashOfContent('bbbb') },
          ],
          inTheWay: [],
        });
        expect(pathsOf(await look())).toEqual([]);
        filesValueOf(await copies.place());
        expect(pathsOf(await look())).toEqual(['files/mechanical/a.step', 'files/new/b.step']);
        expect(await place.inside.read('files/new/b.step')).toBe('bbbb');
        // The originals stay, and nothing is left beside the copies.
        expect(await place.outside.list()).toEqual(before);
        expect(await place.inside.list()).toHaveLength(2);
        await copies.discard();
        expect(await place.inside.list()).toHaveLength(2);
      });

      it('leaves everything as it was if the copies are not wanted', async () => {
        const { place, look, choose, prepare } = await begin();
        await place.inside.write('files/a.step', 'there');
        await place.outside.write('b.step', 'b');
        const before = await look();
        const request = { file: 0, to: 'files/new/folder/b.step' };
        const copies = filesValueOf(await prepare(await choose('b.step'), request));
        await copies.discard();
        expect(await look()).toEqual(before);
        expect(await place.inside.list()).toEqual(['files/a.step']);
      });

      it.each([
        ['the very name', 'files/Case.step'],
        ['other capitals', 'files/case.STEP'],
        ['a folder', 'files/sub'],
      ])('copies nothing at all if %s is taken, and names it', async (_, to) => {
        const { place, choose, prepare } = await begin();
        await place.inside.write('files/Case.step', 'there');
        await place.inside.write('files/sub/x.step', 'there');
        await place.outside.write('a.step', 'a');
        const before = await place.inside.list();
        const selection = await choose('a.step');
        const refused = await prepare(
          selection,
          { file: 0, to: 'files/free.step' },
          { file: 0, to },
        );
        expect(filesProblemOf(refused)).toEqual({ code: 'target-exists', paths: [to] });
        expect(await place.inside.list()).toEqual(before);
        expect(await place.inside.read('files/Case.step')).toBe('there');
      });

      it('does not put two files at one place', async () => {
        const { place, choose, prepare } = await begin();
        await place.outside.write('a.step', 'a');
        const both = ['files/a.step', 'files/A.step'].map((to) => ({ file: 0, to }));
        const refused = await prepare(await choose('a.step'), ...both);
        expect(filesProblemOf(refused)).toEqual({ code: 'target-exists', paths: ['files/A.step'] });
      });

      it('finds a free name if that is wanted', async () => {
        const { place, look, choose, prepare } = await begin();
        for (const name of ['case.step', 'case-2.STEP', 'README']) {
          await place.inside.write(`files/${name}`, 'there');
        }
        await place.outside.write('a.step', 'a');
        const requests = ['case.step', 'case.step', 'README', 'free.step'].map((name) => ({
          file: 0,
          to: `files/${name}`,
          ifTaken: 'number' as const,
        }));
        const copies = filesValueOf(await prepare(await choose('a.step'), ...requests));
        expect(copies.files.map(({ path }) => path)).toEqual([
          'files/case-3.step',
          'files/case-4.step',
          'files/README-2',
          'files/free.step',
        ]);
        filesValueOf(await copies.place());
        expect(pathsOf(await look())).toHaveLength(7);
        expect(await place.inside.read('files/case.step')).toBe('there');
      });

      it('replaces a file only after somebody else has taken it away', async () => {
        const { place, choose, prepare } = await begin();
        await place.inside.write('files/case.step', 'old');
        await place.outside.write('a.step', 'new');
        const copies = filesValueOf(
          await prepare(
            await choose('a.step'),
            { file: 0, to: 'files/case.step', ifTaken: 'replace' },
            { file: 0, to: 'files/free.step', ifTaken: 'replace' },
          ),
        );
        expect(copies.inTheWay).toEqual(['files/case.step']);
        expect(filesProblemOf(await copies.place())).toEqual({
          code: 'target-exists',
          paths: ['files/case.step'],
        });
        expect(await place.inside.read('files/case.step')).toBe('old');
        expect(await place.inside.read('files/free.step')).toBeUndefined();
        await place.inside.remove('files/case.step');
        filesValueOf(await copies.place());
        expect(await place.inside.read('files/case.step')).toBe('new');
        expect(await place.inside.read('files/free.step')).toBe('new');
      });

      it('names what is in the way as it is written there, for whoever takes it away', async () => {
        const { place, choose, prepare } = await begin();
        await place.inside.write('files/Case.step', 'old');
        await place.outside.write('a.step', 'new');
        const request = { file: 0, to: 'files/case.step', ifTaken: 'replace' as const };
        const copies = filesValueOf(await prepare(await choose('a.step'), request));
        expect(copies.inTheWay).toEqual(['files/Case.step']);
        expect(copies.files[0]?.path).toBe('files/case.step');
        await place.inside.remove('files/Case.step');
        filesValueOf(await copies.place());
        expect(await place.inside.list()).toEqual(['files/case.step']);
      });

      it('overwrites nothing that came there in the meantime, and places none then', async () => {
        const { place, choose, prepare } = await begin();
        await place.outside.write('a.step', 'a');
        const copies = filesValueOf(
          await prepare(
            await choose('a.step'),
            { file: 0, to: 'files/one.step' },
            { file: 0, to: 'files/two.step' },
          ),
        );
        await place.inside.write('files/two.step', 'somebody else');
        expect(filesProblemOf(await copies.place())).toEqual({
          code: 'target-exists',
          paths: ['files/two.step'],
        });
        await copies.discard();
        expect(await place.inside.list()).toEqual(['files/two.step']);
        expect(await place.inside.read('files/two.step')).toBe('somebody else');
      });

      it('can be stopped within a large file, and never shows half of it', async () => {
        const { place, folder, look, choose } = await begin();
        const large = 'x'.repeat(4_000_000);
        await place.outside.write('small.bin', 'small');
        await place.outside.write('large.bin', large);
        const selection = await choose('small.bin', 'large.bin');
        const requests = [
          { file: 0, to: 'files/new/small.bin' },
          { file: 1, to: 'files/new/large.bin' },
        ];
        let asked = 0;
        // So often it is asked for the whole copy: then the last time was within the large file.
        const count = { ...quietCopy, isCancelled: () => (asked++, false) };
        const whole = filesValueOf(await folder.prepareCopies(selection, requests, count));
        await whole.discard();
        const often = asked;
        expect(often).toBeGreaterThan(3);
        for (const stopAt of [1, Math.ceil(often / 2), often - 1]) {
          asked = 0;
          const seen: string[] = [];
          const stopped = await folder.prepareCopies(selection, requests, {
            onProgress: () => undefined,
            isCancelled: () => {
              asked += 1;
              return asked > stopAt;
            },
          });
          seen.push(...(await place.inside.list()));
          expect(filesProblemOf(stopped)).toEqual({ code: 'cancelled' });
          expect(seen).toEqual([]);
          expect(await look()).toEqual({ files: [], folders: [] });
        }
      });

      it('shows no half file while it copies', async () => {
        const { place, folder, choose } = await begin();
        await place.outside.write('large.bin', 'x'.repeat(2_000_000));
        const selection = await choose('large.bin');
        const seen = new Set<string>();
        const names: Promise<void>[] = [];
        const look = async () => {
          for (const path of await place.inside.list()) seen.add(path);
        };
        const requests = [{ file: 0, to: 'files/large.bin' }];
        const copies = filesValueOf(
          await folder.prepareCopies(selection, requests, {
            onProgress: () => undefined,
            isCancelled: () => {
              names.push(look());
              return false;
            },
          }),
        );
        await Promise.all(names);
        expect(seen).not.toContain('files/large.bin');
        await copies.discard();
      });

      it('tells how far it is', async () => {
        const { place, folder, choose } = await begin();
        await place.outside.write('a.bin', 'aa');
        await place.outside.write('b.bin', 'bbb');
        const told: unknown[] = [];
        const requests = [0, 1].map((file) => ({ file, to: `files/${String(file)}.bin` }));
        const control = { ...quietCopy, onProgress: (progress: unknown) => told.push(progress) };
        const copies = filesValueOf(
          await folder.prepareCopies(await choose('a.bin', 'b.bin'), requests, control),
        );
        expect(told.at(-1)).toEqual({ files: 2, bytes: 5 });
        expect(told).toContainEqual({ files: 1, bytes: 2 });
        await copies.discard();
      });

      it('copies nothing if a file is gone by then, and names it without its folder', async () => {
        const { place, choose, prepare } = await begin();
        await place.outside.write('Bracket/a.step', 'a');
        await place.outside.write('Bracket/b.step', 'b');
        const selection = await choose('Bracket');
        await place.outside.remove('Bracket/b.step');
        const requests = [0, 1].map((file) => ({ file, to: `files/new/${String(file)}.step` }));
        expect(filesProblemOf(await prepare(selection, ...requests))).toEqual({
          code: 'source-missing',
          name: 'Bracket/b.step',
        });
        expect(await place.inside.list()).toEqual([]);
      });

      it('removes at the start what was left behind unfinished', async () => {
        const { place, look } = await begin();
        await place.inside.write('files/sub/a.step.platform-part', 'half of');
        await place.inside.write('files/sub/b.step', 'b');
        expect(pathsOf(await look())).toEqual(['files/sub/b.step']);
        expect(await place.inside.list()).toEqual(['files/sub/b.step']);
      });
    });

    describe('making files and folders', () => {
      it('makes an empty file and a folder, with the folders above', async () => {
        const { place, folder, look } = await begin();
        const path = 'files/notes/today.md';
        const made = { path, size: 0, hash: hashOfContent('') };
        expect(filesValueOf(await folder.createFile(path))).toEqual(made);
        filesValueOf(await folder.createFolder('files/a/b'));
        const found = await look();
        expect(found.folders).toEqual(['files/a', 'files/a/b', 'files/notes']);
        expect(fileAt(found, path)).toMatchObject(made);
        expect(await place.inside.read(path)).toBe('');
      });

      it('makes nothing where something lies', async () => {
        const { place, folder } = await begin();
        await place.inside.write('files/A.txt', 'there');
        for (const path of ['files/A.txt', 'files/a.txt']) {
          const problem = { code: 'target-exists', paths: [path] };
          expect(filesProblemOf(await folder.createFile(path))).toEqual(problem);
          expect(filesProblemOf(await folder.createFolder(path))).toEqual(problem);
        }
        expect(await place.inside.read('files/A.txt')).toBe('there');
      });
    });

    describe('something new', () => {
      it.each(['files/notes.tmp', 'files/board-backups/a.step', 'files/sub/~$costs.xlsx'])(
        'never gets a name that is not shown: %s',
        async (path) => {
          const { place, folder, choose, prepare } = await begin();
          await place.inside.write('files/a.step', 'a');
          await place.outside.write('b.step', 'b');
          const problem = { code: 'name-not-possible', path };
          expect(filesProblemOf(await folder.createFile(path))).toEqual(problem);
          expect(filesProblemOf(await folder.createFolder(path))).toEqual(problem);
          const moves = [{ from: 'files/a.step', to: path }];
          expect(filesProblemOf(await folder.move(moves))).toEqual(problem);
          const copies = await prepare(await choose('b.step'), { file: 0, to: path });
          expect(filesProblemOf(copies)).toEqual(problem);
          expect(await place.inside.list()).toEqual(['files/a.step']);
        },
      );

      it('is as old as its original', async () => {
        const { place, look, choose, prepare } = await begin();
        const modified = '2026-05-01T10:00:00Z';
        await place.outside.write('a.step', 'a');
        await place.outside.setModified('a.step', modified);
        const request = { file: 0, to: 'files/a.step' };
        const copies = filesValueOf(await prepare(await choose('a.step'), request));
        filesValueOf(await copies.place());
        expect((await look()).files).toMatchObject([{ path: 'files/a.step', size: 1, modified }]);
      });

      it('goes into a folder that is there with other capitals, and has its name then', async () => {
        const { place, folder, look, choose, prepare } = await begin();
        await place.inside.write('files/Parts/a.step', 'a');
        await place.outside.write('b.step', 'b');
        const made = filesValueOf(await folder.createFile('files/parts/new.txt'));
        expect(made.path).toBe('files/Parts/new.txt');
        const request = { file: 0, to: 'files/PARTS/b.step' };
        const copies = filesValueOf(await prepare(await choose('b.step'), request));
        expect(copies.files[0]?.path).toBe('files/Parts/b.step');
        filesValueOf(await copies.place());
        filesValueOf(await folder.createFolder('files/parts/Deep'));
        const moves = [{ from: 'files/Parts/a.step', to: 'files/parts/deep/c.step' }];
        filesValueOf(await folder.move(moves));
        const found = await look();
        expect(pathsOf(found)).toEqual([
          'files/Parts/Deep/c.step',
          'files/Parts/b.step',
          'files/Parts/new.txt',
        ]);
        expect(found.folders).toEqual(['files/Parts', 'files/Parts/Deep']);
      });
    });

    describe('renaming and moving', () => {
      it('renames a file, moves another one into a new folder, and moves a folder', async () => {
        const { place, folder, run, look } = await begin();
        await place.inside.write('files/a.step', 'a');
        await place.inside.write('files/b.step', 'b');
        await place.inside.write('files/old/c.step', 'c');
        const before = await run();
        filesValueOf(
          await folder.move([
            { from: 'files/a.step', to: 'files/Geh\u00e4use.step' },
            { from: 'files/b.step', to: 'files/new/deep/b.step' },
            { from: 'files/old', to: 'files/new/old' },
          ]),
        );
        const after = await look();
        expect(pathsOf(after)).toEqual([
          'files/Geh\u00e4use.step',
          'files/new/deep/b.step',
          'files/new/old/c.step',
        ]);
        expect(after.files.map(({ hash }) => hash)).toEqual(before.files.map(({ hash }) => hash));
      });

      it('changes only the capitals of a name', async () => {
        const { place, folder } = await begin();
        await place.inside.write('files/Sub/Case.step', 'c');
        filesValueOf(
          await folder.move([{ from: 'files/Sub/Case.step', to: 'files/Sub/case.step' }]),
        );
        filesValueOf(await folder.move([{ from: 'files/Sub', to: 'files/sub' }]));
        expect(await place.inside.list()).toEqual(['files/sub/case.step']);
      });

      it.each<[string, string, string, FilesProblem]>([
        [
          'is taken',
          'files/a.step',
          'files/b.step',
          { code: 'target-exists', paths: ['files/b.step'] },
        ],
        [
          'is taken but for capitals',
          'files/a.step',
          'files/B.step',
          { code: 'target-exists', paths: ['files/B.step'] },
        ],
        [
          'is a folder',
          'files/a.step',
          'files/sub',
          { code: 'target-exists', paths: ['files/sub'] },
        ],
        [
          'lies in the folder itself',
          'files/sub',
          'files/sub/inside',
          { code: 'into-itself', path: 'files/sub' },
        ],
        [
          'belongs to a file that is gone',
          'files/gone.step',
          'files/c.step',
          { code: 'not-found', path: 'files/gone.step' },
        ],
        [
          'belongs to a file that goes along with its folder',
          'files/sub/x.step',
          'files/c.step',
          { code: 'not-found', path: 'files/sub/x.step' },
        ],
        [
          'was given already',
          'files/a.step',
          'files/first.step',
          { code: 'target-exists', paths: ['files/first.step'] },
        ],
      ])('moves nothing at all if one target %s', async (_, from, to, problem) => {
        const { place, folder } = await begin();
        for (const path of ['one.step', 'a.step', 'b.step', 'sub/x.step']) {
          await place.inside.write(`files/${path}`, path);
        }
        const before = await place.inside.list();
        const moves = [
          { from: 'files/one.step', to: 'files/first.step' },
          ...(from === 'files/sub/x.step' ? [{ from: 'files/sub', to: 'files/new/sub' }] : []),
          { from, to },
        ];
        expect(filesProblemOf(await folder.move(moves))).toEqual(problem);
        expect(await place.inside.list()).toEqual(before);
        expect(await place.inside.read('files/b.step')).toBe('b.step');
      });
    });

    describe('reading pieces of a file', () => {
      it('gives a piece, the size and a stamp that changes with the file', async () => {
        const { place, folder } = await begin();
        await place.inside.write('files/a.txt', 'abcdef');
        await place.settle();
        const read = async (offset: number, length: number) =>
          filesValueOf(await folder.readPart('files/a.txt', { offset, length }));
        const first = await read(0, 4);
        expect([Buffer.from(first.data).toString(), first.size, first.isEnd]).toEqual([
          'abcd',
          6,
          false,
        ]);
        const second = await read(4, 4);
        expect([Buffer.from(second.data).toString(), second.isEnd]).toEqual(['ef', true]);
        expect(second.stamp).toBe(first.stamp);
        expect(await read(6, 4)).toMatchObject({ data: new Uint8Array(), isEnd: true });
        await place.inside.write('files/a.txt', 'ABCDEF');
        expect((await read(0, 4)).stamp).not.toBe(first.stamp);
      });

      it('gives 512 KiB at most', async () => {
        const { place, folder } = await begin();
        await place.inside.write('files/a.bin', 'x'.repeat(600 * 1024));
        const part = await folder.readPart('files/a.bin', { offset: 0, length: 10_000_000 });
        expect(filesValueOf(part)).toMatchObject({ size: 600 * 1024, isEnd: false });
        expect(filesValueOf(part).data).toHaveLength(512 * 1024);
      });
    });

    it('refuses a path that leads out of "files", whatever is asked', async () => {
      const { place, folder, choose, prepare } = await begin();
      await place.inside.write('files/a.step', 'a');
      await place.inside.write('secret.txt', 's');
      await place.outside.write('b.step', 'b');
      const selection = await choose('b.step');
      const before = [await place.inside.list(), await place.outside.list()];
      for (const path of [
        'secret.txt',
        'files/../secret.txt',
        'files/./a',
        'files//a',
        '/etc/x',
        '',
      ]) {
        const problem = { code: 'name-not-possible', path };
        expect(filesProblemOf(await folder.createFile(path))).toEqual(problem);
        expect(filesProblemOf(await folder.createFolder(path))).toEqual(problem);
        const out = [{ from: 'files/a.step', to: path }];
        expect(filesProblemOf(await folder.move(out))).toEqual(problem);
        const back = [{ from: path, to: 'files/c.step' }];
        expect(filesProblemOf(await folder.move(back))).toEqual(problem);
        expect(filesProblemOf(await prepare(selection, { file: 0, to: path }))).toEqual(problem);
        const part = { offset: 0, length: 9 };
        expect(filesProblemOf(await folder.readPart(path, part))).toEqual(problem);
        expect(filesProblemOf(await folder.pathOnDisk(path))).toEqual(problem);
      }
      expect([await place.inside.list(), await place.outside.list()]).toEqual(before);
    });

    it('says that there is no such file', async () => {
      const { folder } = await begin();
      const problem = { code: 'not-found', path: 'files/gone.step' };
      const part = { offset: 0, length: 9 };
      expect(filesProblemOf(await folder.readPart('files/gone.step', part))).toEqual(problem);
      expect(filesProblemOf(await folder.pathOnDisk('files/gone.step'))).toEqual(problem);
    });

    it('does nothing any more when it is closed', async () => {
      const { place, folder, choose, prepare } = await begin();
      await place.outside.write('a.step', 'a');
      const selection = await choose('a.step');
      await folder.close();
      const problem = { code: 'not-open' };
      expect(filesProblemOf(await folder.read())).toEqual(problem);
      expect(filesProblemOf(await folder.remember(nothing))).toEqual(problem);
      expect(filesProblemOf(await folder.createFile('files/a.txt'))).toEqual(problem);
      const request = { file: 0, to: 'files/a.step' };
      expect(filesProblemOf(await prepare(selection, request))).toEqual(problem);
      expect(await place.inside.list()).toEqual([]);
    });
  });
}
