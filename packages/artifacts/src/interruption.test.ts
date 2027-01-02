// Whatever stops a copy or a move, and wherever: nothing that lay there is replaced,
// and under its own name there is the whole file or nothing. The steps on the disk are
// counted, so one that is added later is interrupted as well.

import { spawn } from 'node:child_process';
import { once } from 'node:events';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import type { CopyControl, FilesResult, WorkFolder } from '@platform/core/ports';
import { hashOfContent } from '@platform/testing';
import { filesProblemOf, filesValueOf, quietCopy } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FileDisk } from './disk.ts';
import { createWorkFiles } from './index.ts';
import { nodeDisk } from './node-disk.ts';

const newFolder = temporaryFolders();

const isHelper = (name: string): boolean => name.endsWith('.platform-part');

type Before = (step: string, places: readonly string[]) => unknown;
type Call = (...all: readonly unknown[]) => Promise<unknown>;

/** Calls `before` ahead of everything that the disk is asked for, also through an open file. */
function withSteps(disk: FileDisk, before: Before): FileDisk {
  const wrap = <T extends object>(target: T, name: string, above: readonly string[]): T =>
    Object.fromEntries(
      Object.entries(target).map(([key, call]) => [
        key,
        typeof call !== 'function'
          ? (call as unknown)
          : async (...all: readonly unknown[]) => {
              const places = all.filter((one) => typeof one === 'string');
              // Whatever happens to an application, the system closes its files.
              if (key === 'close') await (call as Call)();
              const isHelpers = key === 'removeFile' && places.every(isHelper);
              await before(`${name}${key}${isHelpers ? ' of a helper' : ''}`, [
                ...above,
                ...places,
              ]);
              if (key === 'close') return undefined;
              const result = await (call as Call)(...all);
              const isOpened = key === 'openToRead' || key === 'create';
              return isOpened ? wrap(result as object, `${key} > `, places) : result;
            },
      ]),
    ) as T;
  return wrap(disk, '', []);
}

const systemError = (code: string): Error => Object.assign(new Error(code), { code });
/** Steps that only look. Nothing can be half done because of them. */
const isLooking = (step: string): boolean => /^(list|status|realPlace|fileSystemAt)$/.test(step);

const large = 'x'.repeat(2_500_000);

/**
 * The two ways in which a file gets a name without taking the place of another one. Each
 * system uses one of them, and here both are tried on every system.
 */
const ways: readonly (readonly [string, boolean])[] = [
  ['by a second name, as on Linux and Windows', true],
  ['in the place of an empty file, as on a Mac', false],
];
let usedDisk = nodeDisk;
const useWay = (tellsAfterSecondName: boolean): void => {
  beforeEach(() => {
    usedDisk = { ...nodeDisk, tellsAfterSecondName };
  });
  afterEach(() => {
    usedDisk = nodeDisk;
  });
};

interface World {
  readonly inside: ReturnType<typeof handsOn>;
  readonly outside: ReturnType<typeof handsOn>;
  open(before?: Before): Promise<WorkFolder>;
}
type Work = (world: World, folder: WorkFolder) => Promise<FilesResult>;

async function begin(): Promise<World> {
  const [project, desk] = [await newFolder(), await newFolder()];
  const inside = handsOn(project);
  const outside = handsOn(desk);
  await outside.write('small.step', 'small');
  await outside.write('large.step', large);
  await inside.write('files/there.step', 'there');
  return {
    inside,
    outside,
    open: async (before = () => undefined) => {
      const disk = withSteps(usedDisk, before);
      return filesValueOf(await createWorkFiles({ disk }).open(project));
    },
  };
}

const copyBoth = async (
  { outside }: World,
  folder: WorkFolder,
  control: CopyControl = quietCopy,
): Promise<FilesResult> => {
  const sources = ['small.step', 'large.step'].map((name) => outside.locate(name));
  const selection = await folder.select(sources);
  if (!selection.ok) return selection;
  if (selection.value.files.length < 2) return { ok: false, problem: { code: 'not-permitted' } };
  const requests = [
    { file: 0, to: 'files/new/small.step' },
    { file: 1, to: 'files/large.step' },
  ];
  const copies = await folder.prepareCopies(selection.value, requests, control);
  if (!copies.ok) return copies;
  const placed = await copies.value.place();
  if (!placed.ok) await copies.value.discard();
  return placed;
};

const moveThree: Work = (_, folder) =>
  folder.move([
    { from: 'files/a.step', to: 'files/new/a.step' },
    { from: 'files/folder', to: 'files/other' },
    { from: 'files/b.step', to: 'files/c.step' },
  ]);
const movedBefore = ['files/a.step', 'files/b.step', 'files/folder/d.step', 'files/there.step'];
const movedAfter = ['files/c.step', 'files/new/a.step', 'files/other/d.step', 'files/there.step'];

async function withFilesToMove(): Promise<World> {
  const world = await begin();
  for (const name of movedBefore) await world.inside.write(name, name);
  return world;
}

/** The steps of a piece of work that nothing stops. */
async function stepsOf(newWorld: () => Promise<World>, work: Work): Promise<readonly string[]> {
  const steps: string[] = [];
  const world = await newWorld();
  const folder = await world.open((step) => steps.push(step));
  steps.length = 0;
  filesValueOf(await work(world, folder));
  return [...steps];
}

/** Does the work in a new world. The step with this number fails, or that one and all later ones. */
async function stoppedAt(
  at: number,
  how: 'once' | 'for good',
  newWorld: () => Promise<World>,
  work: Work,
): Promise<{ readonly world: World; readonly result: FilesResult }> {
  const world = await newWorld();
  let number = Number.NEGATIVE_INFINITY;
  const folder = await world.open(() => {
    const isStopped = how === 'once' ? number === at : number >= at;
    number += 1;
    if (isStopped) throw systemError('EIO');
  });
  number = 0;
  return { world, result: await work(world, folder) };
}

const contentOf: Readonly<Record<string, string>> = {
  'files/new/small.step': 'small',
  'files/large.step': large,
  'files/there.step': 'there',
};
const pathsIn = async (world: World): Promise<readonly string[]> => {
  const folder = await world.open();
  return filesValueOf(await folder.read()).files.map((file) => file.path);
};

describe.each(ways)('copying into the project, %s', ON_REAL_DISK, (_, hasSecondNames) => {
  useWay(hasSecondNames);

  it('leaves nothing behind if any of its steps fails', async () => {
    const steps = await stepsOf(begin, copyBoth);
    const changing = [...new Set(steps.filter((step) => !isLooking(step)))].sort();
    console.log(`[copying] ${String(steps.length)} steps: ${changing.join(', ')}`);
    expect(changing).toEqual([
      'addName',
      'copyOrigin',
      'create',
      'create > close',
      'create > setTime',
      'create > sync',
      'create > write',
      'makeFolder',
      'openToRead',
      'openToRead > close',
      'openToRead > read',
      'openToRead > status',
      'removeFile of a helper',
      ...(hasSecondNames ? [] : ['rename']),
      'syncFolder',
    ]);
    // These cost the exactness of a time, the note of the system or the safety in a power
    // failure, or are answered with another way.
    const harmless = ['addName', 'copyOrigin', 'create > setTime', 'syncFolder'].concat(
      'removeFile of a helper',
    );
    for (const [at, step] of steps.entries()) {
      const { world, result } = await stoppedAt(at, 'once', begin, copyBoth);
      const files = await world.inside.list();
      expect([at, step, result.ok]).toEqual([at, step, harmless.includes(step)]);
      const expected = result.ok ? Object.keys(contentOf).sort() : ['files/there.step'];
      const shown =
        step === 'removeFile of a helper' ? files.filter((name) => !isHelper(name)) : files;
      expect([at, step, shown]).toEqual([at, step, expected]);
      expect(await pathsIn(world)).toEqual(expected);
      expect((await world.inside.list()).filter(isHelper)).toEqual([]);
    }
  });

  it('leaves whole files or none if the application ends at any of its steps', async () => {
    const steps = await stepsOf(begin, copyBoth);
    for (const at of steps.keys()) {
      const { world } = await stoppedAt(at, 'for good', begin, copyBoth);
      const paths = await pathsIn(world);
      for (const name of paths) expect(await world.inside.read(name)).toBe(contentOf[name]);
      expect(await world.inside.list()).toEqual(paths);
    }
  });

  it('leaves whole files or none if the application is killed', async () => {
    const left = new Set<string>();
    const code = `
      const { createWorkFiles } = await import(process.argv[1]);
      const [folder, source] = process.argv.slice(2);
      const files = (await createWorkFiles().open(folder)).value;
      const selection = (await files.select([source])).value;
      const requests = [{ file: 0, to: 'files/huge.bin' }];
      const control = {
        isCancelled: () => false,
        onProgress: ({ bytes }) => process.stdout.write(bytes + '\\n'),
      };
      const copies = (await files.prepareCopies(selection, requests, control)).value;
      await copies.place();
      process.stdout.write('placed\\n');
      setInterval(() => undefined, 1000);`;
    const huge = 'y'.repeat(20_000_000);
    for (const until of ['1048576', '10485760', '20000000', 'placed']) {
      const world = await begin();
      await world.outside.write('huge.bin', huge);
      const given = [
        new URL('index.ts', import.meta.url).href,
        world.inside.locate(''),
        world.outside.locate('huge.bin'),
      ];
      const child = spawn(process.execPath, ['--input-type=module', '--eval', code, ...given], {
        stdio: ['ignore', 'pipe', 'inherit'],
      });
      const ended = once(child, 'exit');
      let output = '';
      for await (const data of child.stdout as AsyncIterable<Buffer>) {
        output += data.toString();
        if (output.split('\n').includes(until)) break;
      }
      child.kill('SIGKILL');
      await ended;
      expect(output).toContain(until);
      for (const name of await world.inside.list()) left.add(path.extname(name));
      const paths = await pathsIn(world);
      if (paths.includes('files/huge.bin')) {
        expect(await world.inside.read('files/huge.bin')).toBe(huge);
      } else expect(paths).toEqual(['files/there.step']);
      expect(await world.inside.list()).toEqual(paths);
    }
    console.log(`[copying] found after the application was killed: ${[...left].join(', ')}`);
    expect(left).toContain('.platform-part');
    expect(left).toContain('.bin');
  });

  it('takes a name of nearly 255 bytes, which has no room for an ending', async () => {
    const world = await begin();
    const folder = await world.open();
    const selection = filesValueOf(await folder.select([world.outside.locate('small.step')]));
    // Windows counts the whole path, unless it is asked in a certain way. Node does that.
    const to = `files/${'n'.repeat(250)}.step`;
    const copies = filesValueOf(
      await folder.prepareCopies(selection, [{ file: 0, to }], quietCopy),
    );
    filesValueOf(await copies.place());
    expect(await world.inside.read(to)).toBe('small');
  });

  it('keeps the time of the last change, as a file manager does', async () => {
    const world = await begin();
    const [from, to] = [world.outside.locate('small.step'), 'files/copy.step'];
    const time = new Date('2026-05-01T10:00:00.123Z');
    await fs.utimes(from, time, time);
    const folder = await world.open();
    const selection = filesValueOf(await folder.select([from]));
    const copies = filesValueOf(
      await folder.prepareCopies(selection, [{ file: 0, to }], quietCopy),
    );
    filesValueOf(await copies.place());
    const { mtimeMs } = await fs.stat(world.inside.locate(to));
    expect(Math.abs(mtimeMs - time.getTime())).toBeLessThan(0.01);
    const { files } = filesValueOf(await folder.read());
    expect(files.find((file) => file.path === to)).toMatchObject({
      hash: hashOfContent('small'),
      modified: '2026-05-01T10:00:00Z',
    });
  });

  it('ends when the folder is closed meanwhile, and leaves nothing', async () => {
    const world = await begin();
    const folder = await world.open();
    const closing: Promise<void>[] = [];
    const result = await copyBoth(world, folder, {
      ...quietCopy,
      onProgress: () => closing.push(folder.close()),
    });
    await Promise.all(closing);
    expect(filesProblemOf(result)).toEqual({ code: 'not-open' });
    expect(await world.inside.list()).toEqual(['files/there.step']);
  });
});

// Not among the tests of the port: only here something can happen in between.
describe.each(ways)(
  'a file that comes to the place before the new name, %s',
  ON_REAL_DISK,
  (_, hasSecondNames) => {
    useWay(hasSecondNames);

    /**
     * Somebody else is quicker, at the last moment before the name is taken. For folders on
     * Windows that is before the file is made that keeps the place.
     */
    const intruderAt = (to: string, world: World, isFolder = false): Before => {
      let isDone = false;
      return async (step, places) => {
        const isNaming = ['addName', 'rename', 'create'].includes(step);
        if (isDone || !isNaming || places.at(-1) !== world.inside.locate(to)) return;
        isDone = true;
        await world.inside.write(isFolder ? `${to}/somebody.step` : to, 'somebody else');
      };
    };

    it('is not replaced by a copy, and no copy is placed', async () => {
      const world = await begin();
      const folder = await world.open(intruderAt('files/large.step', world));
      const problem = { code: 'target-exists', paths: ['files/large.step'] };
      expect(filesProblemOf(await copyBoth(world, folder))).toEqual(problem);
      expect(await world.inside.list()).toEqual(['files/large.step', 'files/there.step']);
      expect(await world.inside.read('files/large.step')).toBe('somebody else');
    });

    it.each([
      ['a file', 'files/c.step', false],
      ['a folder, by a file', 'files/other', false],
      ['a folder, by a folder with something in it', 'files/other', true],
    ])('is not replaced by a move (%s), and nothing is moved', async (_, to, isFolder) => {
      const world = await withFilesToMove();
      const folder = await world.open(intruderAt(to, world, isFolder));
      const result = await moveThree(world, folder);
      const intruder = isFolder ? `${to}/somebody.step` : to;
      expect(await world.inside.read(intruder)).toBe('somebody else');
      expect(await world.inside.list()).toEqual([...movedBefore, intruder].sort());
      expect(filesProblemOf(result)).toEqual({ code: 'target-exists', paths: [to] });
    });
  },
);

describe('a file that comes to the place while an empty one keeps it', ON_REAL_DISK, () => {
  useWay(false);

  /** In the last moment in which it can still be seen: before the place is looked at again. */
  const intruderAt = (world: World, to: string, intrude: () => Promise<void>): Before => {
    let isKept = false;
    return async (step, places) => {
      if (isKept && step === 'status' && places[0] === world.inside.locate(to)) {
        isKept = false;
        await intrude();
      }
      if (step === 'addName' && places[1] === world.inside.locate(to)) isKept = true;
    };
  };
  const intruders: readonly (readonly [
    string,
    string,
    (world: World, to: string) => Promise<void>,
  ])[] = [
    ['writes into it', 'somebody else', ({ inside }, to) => inside.write(to, 'somebody else')],
    [
      'puts a file there',
      'somebody else',
      ({ inside }, to) => inside.saveSafely(to, 'somebody else'),
    ],
    // As empty as the one that keeps the place: only its number tells them apart.
    ['puts an empty file there', '', ({ inside }, to) => inside.saveSafely(to, '')],
  ];

  it.each(intruders)('is not replaced by a copy: somebody %s', async (_, content, intrude) => {
    const world = await begin();
    const to = 'files/large.step';
    const folder = await world.open(intruderAt(world, to, () => intrude(world, to)));
    const problem = { code: 'target-exists', paths: [to] };
    expect(filesProblemOf(await copyBoth(world, folder))).toEqual(problem);
    expect(await world.inside.list()).toEqual([to, 'files/there.step']);
    expect(await world.inside.read(to)).toBe(content);
  });

  /** What somebody puts there that is no file, and how to see that nobody has touched it. */
  const others: readonly (readonly [
    string,
    (world: World, place: string) => Promise<() => Promise<void>>,
  ])[] = [
    [
      'a folder',
      async ({ inside }, place) => {
        await fs.mkdir(place);
        await inside.write('files/c.step/somebody.step', 'somebody else');
        return async () => {
          expect(await fs.readdir(place)).toEqual(['somebody.step']);
          expect(await inside.read('files/c.step/somebody.step')).toBe('somebody else');
        };
      },
    ],
    [
      'a link to another file',
      async ({ outside }, place) => {
        const elsewhere = outside.locate('small.step');
        await fs.symlink(elsewhere, place, 'file');
        return async () => {
          expect(await fs.readlink(place)).toBe(elsewhere);
          expect(await outside.read('small.step')).toBe('small');
        };
      },
    ],
    [
      // It leads to the very file whose number is compared.
      'a link to the mark',
      async ({ inside }, place) => {
        const mark = (await inside.list()).find((name) => name.endsWith('.place.platform-part'));
        const target = inside.locate(mark ?? 'there is no mark');
        await fs.symlink(target, place, 'file');
        expect((await fs.stat(place)).size).toBe(0);
        return async () => {
          expect(await fs.readlink(place)).toBe(target);
        };
      },
    ],
  ];

  it.each(others)('is not replaced by a move: somebody puts %s there', async (_, put) => {
    const world = await withFilesToMove();
    const to = 'files/c.step';
    const place = world.inside.locate(to);
    let isUntouched: () => Promise<void> = () => Promise.reject(new Error('Nobody was there'));
    const intrude = async () => {
      await fs.unlink(place);
      isUntouched = await put(world, place);
    };
    const folder = await world.open(intruderAt(world, to, intrude));
    const problem = { code: 'target-exists', paths: [to] };
    expect(filesProblemOf(await moveThree(world, folder))).toEqual(problem);
    await isUntouched();
    const files = (await world.inside.list()).filter((name) => !name.startsWith(to));
    expect(files).toEqual(movedBefore);
  });

  it.each(intruders)('is not replaced by a move: somebody %s', async (_, content, intrude) => {
    const world = await withFilesToMove();
    const to = 'files/c.step';
    const folder = await world.open(intruderAt(world, to, () => intrude(world, to)));
    const problem = { code: 'target-exists', paths: [to] };
    expect(filesProblemOf(await moveThree(world, folder))).toEqual(problem);
    expect(await world.inside.list()).toEqual([...movedBefore, to].sort());
    expect(await world.inside.read(to)).toBe(content);
  });
});

describe.each(ways)('moving, %s', ON_REAL_DISK, (_, hasSecondNames) => {
  useWay(hasSecondNames);

  it('leaves everything where it was if any of its steps fails', async () => {
    const steps = await stepsOf(withFilesToMove, moveThree);
    // A mark that stays shows nowhere, and the next start removes it.
    const harmless = ['addName', 'removeFile of a helper', 'syncFolder'];
    for (const [at, step] of steps.entries()) {
      const { world, result } = await stoppedAt(at, 'once', withFilesToMove, moveThree);
      expect([at, step, result.ok]).toEqual([at, step, harmless.includes(step)]);
      const expected = result.ok ? movedAfter : movedBefore;
      const files = await world.inside.list();
      const shown =
        step === 'removeFile of a helper' ? files.filter((one) => !isHelper(one)) : files;
      expect([at, step, shown]).toEqual([at, step, expected]);
    }
  });

  it('loses nothing if the application ends at any of its steps, and leaves nothing', async () => {
    const steps = await stepsOf(withFilesToMove, moveThree);
    for (const at of steps.keys()) {
      const { world } = await stoppedAt(at, 'for good', withFilesToMove, moveThree);
      const paths = await pathsIn(world);
      const contents = new Set<string | undefined>();
      for (const name of paths) contents.add(await world.inside.read(name));
      expect([at, contents]).toEqual([at, new Set(movedBefore)]);
      expect(await world.inside.list()).toEqual(paths);
    }
  });
});

describe('keeping the memory', ON_REAL_DISK, () => {
  const index = '.platform/local/files-index.json';
  const artifact = '01MA82GVV8E0EFM5SV2ZTCZ3FA';
  const old = { scan: 1, artifacts: { [artifact]: { seen: 1 } }, rejected: {} };
  const next = { scan: 2, artifacts: { [artifact]: { seen: 2 } }, rejected: {} };
  const withOld = async (): Promise<World> => {
    const world = await begin();
    const folder = await world.open();
    filesValueOf(await folder.read());
    filesValueOf(await folder.remember(old));
    await folder.close();
    return world;
  };
  const keep: Work = (_, folder) => folder.remember(next);
  const rememberedIn = async (world: World) =>
    filesValueOf(await (await world.open()).remembered());

  it('writes beside the old one and forces it to the disk before it takes its place', async () => {
    const steps = await stepsOf(withOld, keep);
    expect(steps.filter((step) => !isLooking(step))).toEqual([
      'removeFile',
      'create',
      'create > write',
      'create > sync',
      'create > close',
      'rename',
    ]);
  });

  it.each(['once', 'for good'] as const)(
    'leaves the old one or the new one, whole, if a step fails (%s)',
    async (how) => {
      const steps = await stepsOf(withOld, keep);
      for (const at of steps.keys()) {
        const { world, result } = await stoppedAt(at, how, withOld, keep);
        expect([at, await rememberedIn(world)]).toEqual([at, result.ok ? next : old]);
        const content = await world.inside.read(index);
        expect(content).toContain('"files/there.step"');
      }
    },
  );

  it('leaves the old one if the application ends in the middle of writing', async () => {
    const world = await withOld();
    const folder = await world.open(async (step, [file = '']) => {
      if (step !== 'create > write') return;
      await fs.writeFile(file, '{\n  "artifacts": {');
      throw systemError('EIO');
    });
    expect((await folder.remember(next)).ok).toBe(false);
    expect(await rememberedIn(world)).toEqual(old);
  });
});

it(
  'the names of everything that was made or moved are forced to the disk',
  ON_REAL_DISK,
  async () => {
    const world = await withFilesToMove();
    const forced = new Set<string>();
    const folder = await world.open((step, [place = '']) => {
      if (step === 'syncFolder') forced.add(path.relative(world.inside.locate(''), place));
    });
    const forcedBy = async (work: () => Promise<FilesResult<unknown>>) => {
      forced.clear();
      filesValueOf(await work());
      return [...forced].map((one) => one.split(path.sep).join('/')).sort();
    };
    const from = 'files/folder/d.step';
    const to = 'files/new/deep/d.step';
    // Where it was, where it is now, and where the new folders are.
    expect(await forcedBy(() => folder.move([{ from, to }]))).toEqual([
      'files',
      'files/folder',
      'files/new',
      'files/new/deep',
    ]);
    expect(await forcedBy(() => folder.createFile('files/made/a.txt'))).toEqual([
      'files',
      'files/made',
    ]);
    expect(await forcedBy(() => folder.createFolder('files/made/b'))).toEqual(['files/made']);
    expect(await forcedBy(() => copyBoth(world, folder))).toEqual(['files', 'files/new']);
  },
);

// On Windows an empty file keeps the place for a folder. The mark beside it is the same file.
describe('an empty file that kept a place when the application ended', ON_REAL_DISK, () => {
  const mark = 'files/1b671a64.place.platform-part';
  const begun = async (): Promise<World> => {
    const world = await begin();
    await world.inside.write(mark, '');
    await fs.link(world.inside.locate(mark), world.inside.locate('files/other'));
    await world.inside.write('files/empty.step', '');
    return world;
  };

  it('is removed at the next start with its mark, and no other empty file', async () => {
    const world = await begun();
    expect(await pathsIn(world)).toEqual(['files/empty.step', 'files/there.step']);
    expect(await world.inside.list()).toEqual(['files/empty.step', 'files/there.step']);
  });

  it('stays if somebody has written into it', async () => {
    const world = await begun();
    await world.inside.write('files/other', 'somebody else');
    expect(await pathsIn(world)).toEqual(['files/empty.step', 'files/other', 'files/there.step']);
    expect(await world.inside.read('files/other')).toBe('somebody else');
    expect(await world.inside.list()).toHaveLength(3);
  });

  it('is not taken for a copy of an empty file that had got its name', async () => {
    const world = await begun();
    const helper = world.inside.locate('files/2c782b75.platform-part');
    await fs.link(world.inside.locate('files/empty.step'), helper);
    expect(await pathsIn(world)).toEqual(['files/empty.step', 'files/there.step']);
  });
});

// As on most memory sticks and some network drives.
describe('on a disk that knows no second name for a file', ON_REAL_DISK, () => {
  const refuseNames: Before = (step) => {
    if (step === 'addName') throw systemError('EPERM');
  };

  it('copies and moves all the same', async () => {
    const world = await withFilesToMove();
    const folder = await world.open(refuseNames);
    filesValueOf(await copyBoth(world, folder));
    filesValueOf(await folder.move([{ from: 'files/a.step', to: 'files/moved.step' }]));
    filesValueOf(await folder.move([{ from: 'files/moved.step', to: 'files/Moved.step' }]));
    expect(await world.inside.read('files/Moved.step')).toBe('files/a.step');
    expect(await world.inside.read('files/large.step')).toBe(large);
    const files = await world.inside.list();
    expect(files).toHaveLength(6);
    expect(files).toContain('files/Moved.step');
  });

  it('replaces nothing that comes there in between', async () => {
    const world = await withFilesToMove();
    const folder = await world.open(async (step, places) => {
      if (step === 'addName' && places[1] === world.inside.locate('files/c.step')) {
        await world.inside.write('files/c.step', 'somebody else');
      }
      await refuseNames(step, places);
    });
    const problem = { code: 'target-exists', paths: ['files/c.step'] };
    expect(filesProblemOf(await moveThree(world, folder))).toEqual(problem);
    expect(await world.inside.read('files/c.step')).toBe('somebody else');
    expect(await world.inside.list()).toEqual([...movedBefore, 'files/c.step'].sort());
  });

  it('does not replace what somebody writes into the file that keeps the place', async () => {
    const world = await withFilesToMove();
    const to = 'files/moved.step';
    let isKept = false;
    const folder = await world.open(async (step, places) => {
      if (isKept && step === 'status') await world.inside.write(to, 'somebody else');
      isKept = step === 'create > close';
      await refuseNames(step, places);
    });
    const problem = { code: 'target-exists', paths: [to] };
    expect(filesProblemOf(await folder.move([{ from: 'files/a.step', to }]))).toEqual(problem);
    expect(await world.inside.read(to)).toBe('somebody else');
    expect(await world.inside.list()).toEqual([...movedBefore, to].sort());
  });

  it('leaves no empty file if the rest fails', async () => {
    const world = await withFilesToMove();
    const to = 'files/moved.step';
    const folder = await world.open((step, places) => {
      if (step === 'rename' && places[1] === world.inside.locate(to)) throw systemError('EIO');
      return refuseNames(step, places);
    });
    const problem = { code: 'disk-failed', system: 'EIO' };
    expect(filesProblemOf(await folder.move([{ from: 'files/a.step', to }]))).toEqual(problem);
    expect(await world.inside.list()).toEqual(movedBefore);
  });
});
