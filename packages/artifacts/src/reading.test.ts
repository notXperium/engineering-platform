// When a file is hashed and when not. The clock is that of the test.

import { constants } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import type { FoundFile, FoundFiles, WorkFolder } from '@platform/core/ports';
import { hashOfContent } from '@platform/testing';
import { filesProblemOf, filesValueOf, quietCopy } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { describe, expect, it } from 'vitest';
import type { FileDisk } from './disk.ts';
import { createWorkFiles } from './index.ts';
import { nodeDisk, openItself } from './node-disk.ts';
import { realTime, type Time } from './time.ts';

const newFolder = temporaryFolders();
const systemError = (code: string): Error => Object.assign(new Error(code), { code });

interface World {
  readonly root: string;
  readonly hands: ReturnType<typeof handsOn>;
  readonly folder: WorkFolder;
  /** How often a file was opened. */
  readonly opened: string[];
  /** What the clock of the application shows, in milliseconds since 1970. */
  now: number;
  readonly again: () => Promise<WorkFolder>;
}

/** The clock stands a minute ahead, so everything that is written now is finished. */
async function begin(change: (disk: FileDisk) => Partial<FileDisk> = () => ({})): Promise<World> {
  const root = await newFolder();
  const opened: string[] = [];
  const disk: FileDisk = {
    ...nodeDisk,
    ...change(nodeDisk),
  };
  const counted: FileDisk = {
    ...disk,
    openToRead: (file) => {
      if (!file.includes('.platform')) opened.push(file);
      return disk.openToRead(file);
    },
  };
  const world = { now: Date.now() + 60_000 };
  const time: Time = { now: () => world.now, after: () => () => undefined };
  const again = async () => filesValueOf(await createWorkFiles({ disk: counted, time }).open(root));
  const folder = await again();
  return Object.assign(world, { root, hands: handsOn(root), folder, opened, again });
}

const read = async (folder: WorkFolder): Promise<FoundFiles> => filesValueOf(await folder.read());
const only = async (folder: WorkFolder): Promise<FoundFile> => {
  const [file, ...others] = (await read(folder)).files;
  if (!file || others.length > 0) throw new Error('There is not exactly one file.');
  return file;
};
const keep = async (folder: WorkFolder): Promise<void> => {
  const memory = filesValueOf(await folder.remembered());
  filesValueOf(await folder.remember({ ...memory, scan: memory.scan + 1 }));
};

describe('a file that is being written', ON_REAL_DISK, () => {
  it('is hashed once it has rested for half a second, not before, and then as a whole', async () => {
    const world = await begin();
    const { hands, folder, opened } = world;
    const place = hands.locate('files/large.step');
    await hands.write('files/large.step', '');
    const writing = await fs.open(place, 'a');
    let content = '';
    for (let piece = 0; piece < 5; piece++) {
      const text = String(piece).repeat(1000);
      await writing.write(text);
      content += text;
      const { mtimeMs } = await fs.stat(place);
      for (const rest of [0, 250, 499]) {
        world.now = mtimeMs + rest;
        expect(await only(folder)).toMatchObject({ size: content.length });
        expect((await only(folder)).hash).toBeUndefined();
      }
    }
    await writing.close();
    expect(opened).toEqual([]);
    world.now = (await fs.stat(place)).mtimeMs + 501;
    expect((await only(folder)).hash).toBe(hashOfContent(content));
    expect(opened).toHaveLength(1);
  });

  it.each<[string, (place: string) => Promise<void>, string]>([
    ['grows', (place) => fs.appendFile(place, 'more'), 'begun, more'],
    ['is written anew, just as long', (place) => fs.writeFile(place, 'other! '), 'other! '],
    [
      'grows, and the program puts its time back',
      async (place) => {
        const { atime, mtime } = await fs.stat(place);
        await fs.appendFile(place, 'more');
        await fs.utimes(place, atime, mtime);
      },
      'begun, more',
    ],
  ])(
    'has no hash if it %s while it is read, and the right one then',
    async (_, change, content) => {
      let isChanging = false;
      const { hands, folder } = await begin((disk) => ({
        openToRead: async (file) => {
          const reader = await disk.openToRead(file);
          return {
            ...reader,
            read: async (into, position) => {
              const length = await reader.read(into, position);
              // The program goes on after the first piece.
              if (isChanging) await change(file);
              isChanging = false;
              return length;
            },
          };
        },
      }));
      await hands.write('files/a.step', 'begun, ');
      // A time that the program can put back to exactly.
      const time = new Date('2026-05-01T10:00:00Z');
      await fs.utimes(hands.locate('files/a.step'), time, time);
      isChanging = true;
      expect((await only(folder)).hash).toBeUndefined();
      expect((await only(folder)).hash).toBe(hashOfContent(content));
    },
  );

  // As after unpacking an archive that was made where clocks are ahead.
  it('with a time that is still to come is hashed after it was seen to rest', async () => {
    const world = await begin();
    const { hands, folder } = world;
    await hands.write('files/a.step', 'a');
    const later = new Date(world.now + 7_200_000);
    await fs.utimes(hands.locate('files/a.step'), later, later);
    expect((await only(folder)).hash).toBeUndefined();
    world.now += 499;
    expect((await only(folder)).hash).toBeUndefined();
    world.now += 1;
    expect((await only(folder)).hash).toBe(hashOfContent('a'));
  });
});

it(
  'a file has no hash if another one took its place before it was read',
  ON_REAL_DISK,
  async () => {
    const time = new Date('2026-05-01T10:00:00Z');
    const put = async (place: string, content: string) => {
      await fs.writeFile(place, content);
      await fs.utimes(place, time, time);
    };
    let isReplacing = true;
    const { hands, folder } = await begin((disk) => ({
      openToRead: async (file) => {
        if (isReplacing && file.endsWith('a.step')) {
          isReplacing = false;
          // As long and as old as the one that was listed. Only its number is another one.
          await put(`${file}.tmp`, 'two');
          await fs.rename(`${file}.tmp`, file);
        }
        return disk.openToRead(file);
      },
    }));
    await hands.write('files/a.step', 'one');
    await put(hands.locate('files/a.step'), 'one');
    expect((await only(folder)).hash).toBeUndefined();
    expect((await only(folder)).hash).toBe(hashOfContent('two'));
  },
);

describe('a file that was hashed before', ON_REAL_DISK, () => {
  it('is not read again as long as it is the same, also after a restart', async () => {
    const { hands, folder, opened, again } = await begin();
    for (const name of ['a', 'b', 'c']) await hands.write(`files/${name}.step`, name);
    const first = await read(folder);
    expect(opened).toHaveLength(3);
    expect(await read(folder)).toEqual(first);
    await keep(folder);
    await folder.close();
    expect(await read(await again())).toEqual(first);
    expect(opened).toHaveLength(3);
  });

  it('is read again if anything of it is different, and no other one', async () => {
    const { hands, folder, opened } = await begin();
    for (const name of ['longer', 'later', 'replaced', 'same']) {
      await hands.write(`files/${name}.step`, 'content');
    }
    const time = new Date('2026-05-01T10:00:00Z');
    for (const name of ['longer', 'later', 'replaced']) {
      await fs.utimes(hands.locate(`files/${name}.step`), time, time);
    }
    await read(folder);
    await keep(folder);
    opened.length = 0;
    await hands.write('files/longer.step', 'content and more');
    await fs.utimes(hands.locate('files/longer.step'), time, time);
    const after = new Date(time.getTime() + 1);
    await fs.utimes(hands.locate('files/later.step'), after, after);
    // Of the same size and with the same time. Only its identifier says that it is another one.
    await hands.write('files/other', 'CONTENT');
    await fs.utimes(hands.locate('files/other'), time, time);
    await hands.rename('files/other', 'files/replaced.step');
    const { files } = await read(folder);
    expect(opened.toSorted()).toEqual(
      ['later', 'longer', 'replaced'].map((name) => hands.locate(`files/${name}.step`)),
    );
    expect(files.find(({ path }) => path === 'files/replaced.step')?.hash).toBe(
      hashOfContent('CONTENT'),
    );
  });
});

it('a folder that is named twice is read once', ON_REAL_DISK, async () => {
  const { hands, folder } = await begin();
  await hands.write('files/a/b/c.step', 'c');
  const all = await read(folder);
  const twice = ['files/a', 'files/a/b', 'files/a', 'files/a/b'];
  expect(filesValueOf(await folder.read(twice))).toEqual(all);
});

// A Mac takes both for the same folder.
it('two folders with the same name in two normal forms are both read', ON_REAL_DISK, async () => {
  const { hands, folder } = await begin();
  await hands.write('files/a\u0308/one.step', '1');
  await hands.write('files/\u00e4/two.step', '2');
  const all = await read(folder);
  expect(all.files.map(({ path }) => path)).toEqual(['one', 'two'].map(withUmlaut));
  expect(filesValueOf(await folder.read(['files/\u00e4']))).toEqual(all);
});
const withUmlaut = (name: string): string => `files/\u00e4/${name}.step`;

it('a path of more than 260 characters is no trouble, also on Windows', ON_REAL_DISK, async () => {
  const { hands, folder } = await begin();
  const deep = `files/${Array.from({ length: 8 }, () => 'a folder with a long name'.repeat(2)).join('/')}`;
  expect(hands.locate(deep).length).toBeGreaterThan(400);
  await hands.write(`${deep}/a.step`, 'a');
  const before = await only(folder);
  expect(before).toMatchObject({ path: `${deep}/a.step`, hash: hashOfContent('a') });
  filesValueOf(await folder.createFile(`${deep}/new folder/b.step`));
  filesValueOf(await folder.move([{ from: before.path, to: `${deep}/new folder/c.step` }]));
  const part = await folder.readPart(`${deep}/new folder/c.step`, { offset: 0, length: 9 });
  expect(Buffer.from(filesValueOf(part).data).toString()).toBe('a');
  expect((await read(folder)).files.map(({ path }) => path.slice(deep.length))).toEqual([
    '/new folder/b.step',
    '/new folder/c.step',
  ]);
});

it('closing ends the reading of a large file', ON_REAL_DISK, async () => {
  const closing: { now?: () => void } = {};
  let pieces = 0;
  const { hands, folder } = await begin((disk) => ({
    openToRead: async (file) => {
      const reader = await disk.openToRead(file);
      return {
        ...reader,
        read: (into, position) => {
          pieces += 1;
          closing.now?.();
          return reader.read(into, position);
        },
      };
    },
  }));
  await hands.write('files/large.step', 'x'.repeat(5_000_000));
  pieces = 0;
  let closed: Promise<void> | undefined;
  closing.now = () => {
    closed ??= folder.close();
  };
  expect(filesProblemOf(await folder.read())).toEqual({ code: 'not-open' });
  await closed;
  expect(pieces).toBe(1);
});

describe('what the system gives no answer for', ON_REAL_DISK, () => {
  it('a file that nobody may read is there, without a hash, until somebody may', async () => {
    const refused = new Set<string>();
    const { hands, folder } = await begin((disk) => ({
      openToRead: (file) =>
        refused.has(file) ? Promise.reject(systemError('EBUSY')) : disk.openToRead(file),
    }));
    await hands.write('files/a.step', 'a');
    refused.add(hands.locate('files/a.step'));
    expect(await only(folder)).toMatchObject({ path: 'files/a.step', size: 1 });
    expect((await only(folder)).hash).toBeUndefined();
    refused.clear();
    expect((await only(folder)).hash).toBe(hashOfContent('a'));
  });

  it.each(['now', 'after a restart'])(
    'the files of a folder that nobody may look into are not gone (%s)',
    async (when) => {
      const refused = new Set<string>();
      const { hands, folder, again } = await begin((disk) => ({
        list: (place) =>
          refused.has(place) ? Promise.reject(systemError('EACCES')) : disk.list(place),
      }));
      await hands.write('files/open/a.step', 'a');
      await hands.write('files/shut/inside/b.step', 'b');
      const before = await read(folder);
      await keep(folder);
      refused.add(hands.locate('files/shut'));
      const next = when === 'now' ? folder : await again();
      const { files, folders } = await read(next);
      expect(files.map(({ path, hash }) => [path, hash])).toEqual([
        ['files/open/a.step', hashOfContent('a')],
        ['files/shut/inside/b.step', undefined],
      ]);
      expect(folders).toContain('files/shut');
      refused.clear();
      expect(await read(next)).toEqual(before);
    },
  );

  it.each(['the working copy is gone', 'nobody may look into "files"'])(
    'nothing is said at all if %s',
    async (what) => {
      let isRefused = false;
      const { root, hands, folder } = await begin((disk) => ({
        list: (place) =>
          isRefused && place === hands.locate('files')
            ? Promise.reject(systemError('EACCES'))
            : disk.list(place),
      }));
      await hands.write('files/a.step', 'a');
      await read(folder);
      if (what.includes('gone')) await fs.rename(root, `${root}-away`);
      else isRefused = true;
      const problem = filesProblemOf(await folder.read());
      expect(problem).toEqual(
        isRefused ? { code: 'not-permitted' } : { code: 'disk-failed', system: 'ENOENT' },
      );
      if (!isRefused) await fs.rename(`${root}-away`, root);
    },
  );
});

describe('links', ON_REAL_DISK, () => {
  // Windows lets everybody make this kind of link to a folder.
  const linkTo = (target: string, place: string) => fs.symlink(target, place, 'junction');

  it('lead nowhere, whatever is asked', async () => {
    const { hands, folder } = await begin();
    const secret = handsOn(await newFolder());
    await secret.write('deep/secret.txt', 'secret');
    await hands.write('files/a.step', 'a');
    await linkTo(secret.locate(''), hands.locate('files/link'));
    expect((await read(folder)).folders).toEqual([]);
    expect(filesValueOf(await folder.read(['files/link', 'files/link/deep'])).files).toHaveLength(
      1,
    );
    const inside = 'files/link/deep/secret.txt';
    const notFound = { code: 'not-found', path: inside };
    const part = { offset: 0, length: 9 };
    expect(filesProblemOf(await folder.readPart(inside, part))).toEqual(notFound);
    expect(filesProblemOf(await folder.pathOnDisk(inside))).toEqual(notFound);
    const link = { code: 'not-found', path: 'files/link' };
    expect(filesProblemOf(await folder.pathOnDisk('files/link'))).toEqual(link);
    const away = [{ from: 'files/link', to: 'files/away' }];
    expect(filesProblemOf(await folder.move(away))).toEqual(link);
    const taken = { code: 'target-exists', paths: ['files/link'] };
    for (const path of ['files/link/new.txt', 'files/link']) {
      expect(filesProblemOf(await folder.createFile(path))).toEqual(taken);
      expect(filesProblemOf(await folder.createFolder(path))).toEqual(taken);
      expect(filesProblemOf(await folder.move([{ from: 'files/a.step', to: path }]))).toEqual(
        taken,
      );
    }
    expect(filesProblemOf(await folder.move([{ from: inside, to: 'files/b.txt' }]))).toEqual(
      notFound,
    );
    expect(await secret.list()).toEqual(['deep/secret.txt']);
  });

  it('are left out of a selection, and counted', async () => {
    const { folder } = await begin();
    const desk = handsOn(await newFolder());
    await desk.write('Bracket/a.step', 'a');
    await desk.write('elsewhere/b.step', 'b');
    await linkTo(desk.locate('elsewhere'), desk.locate('Bracket/link'));
    const selection = filesValueOf(await folder.select([desk.locate('Bracket')]));
    expect(selection).toMatchObject({ files: [{ name: 'Bracket/a.step' }], skipped: 1 });
  });
});

describe('a link that takes the place of a file at the last moment', () => {
  // As on Windows, where the system has no flag that refuses a link.
  it('is not opened where only the numbers tell it', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    await hands.write('secret.txt', 'secret');
    await fs.symlink(hands.locate('secret.txt'), hands.locate('link'), 'file');
    for (const flags of [constants.O_RDONLY, constants.O_RDWR]) {
      await expect(openItself(hands.locate('link'), flags, 0)).rejects.toMatchObject({
        code: 'ELOOP',
      });
      await (await openItself(hands.locate('secret.txt'), flags, 0)).close();
    }
  });

  it('leads nowhere: nothing of what it means is read or copied', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    const secret = path.join(await newFolder(), 'secret.txt');
    await fs.writeFile(secret, 'secret');
    const swap = async (file: string) => {
      await fs.rm(file);
      await fs.symlink(secret, file, 'file');
    };
    const aheadOfTime = { ...realTime, now: () => Date.now() + 60_000 };
    let isSwapping = false;
    const disk = {
      ...nodeDisk,
      openToRead: async (file: string) => {
        if (isSwapping) await swap(file);
        return nodeDisk.openToRead(file);
      },
    };
    const folder = filesValueOf(
      await createWorkFiles({ disk, time: aheadOfTime }).open(hands.locate('')),
    );
    for (const name of ['a', 'b', 'c']) await hands.write(`files/${name}.step`, 'public');
    const selection = filesValueOf(await folder.select([hands.locate('files/b.step')]));
    isSwapping = true;
    const part = await folder.readPart('files/a.step', { offset: 0, length: 9 });
    expect(filesProblemOf(part)).toEqual({ code: 'not-found', path: 'files/a.step' });
    const requests = [{ file: 0, to: 'files/copy.step' }];
    const copies = await folder.prepareCopies(selection, requests, quietCopy);
    expect(filesProblemOf(copies)).toEqual({ code: 'source-missing', name: 'b.step' });
    expect(filesValueOf(await folder.read()).files).toEqual([]);
  });
});

describe('folders with other capital letters', ON_REAL_DISK, () => {
  it('are the same for something new, and give their names to its path', async () => {
    const { hands, folder } = await begin();
    await hands.write('files/Parts/a.step', 'a');
    const made = filesValueOf(await folder.createFile('files/parts/new.txt'));
    expect(made.path).toBe('files/Parts/new.txt');
    filesValueOf(await folder.move([{ from: 'files/Parts/a.step', to: 'files/PARTS/b.step' }]));
    const found = await read(folder);
    expect(found.folders).toEqual(['files/Parts']);
    expect(found.files.map(({ path }) => path)).toEqual([
      'files/Parts/b.step',
      'files/Parts/new.txt',
    ]);
  });
});
