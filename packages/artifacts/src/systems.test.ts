// What only one of the systems can do to the files.

import { execFile } from 'node:child_process';
import { constants, existsSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { hashOfContent } from '@platform/testing';
import { filesProblemOf, filesValueOf, quietCopy } from '@platform/testing/files-contract';
import { handsOn } from '@platform/testing/files-on-disk';
import { describeOn } from '@platform/testing/systems';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it } from 'vitest';
import { watchFolder } from './folder-watch.ts';
import { createWorkFiles } from './index.ts';
import { nodeDisk } from './node-disk.ts';
import { realTime } from './time.ts';

const newFolder = temporaryFolders();
const run = promisify(execFile);
/** A minute ahead, so everything is finished. */
const time = { ...realTime, now: () => Date.now() + 60_000 };
const files = createWorkFiles({ time });

/** What libuv calls UV_FS_O_EXLOCK: nobody else may open, rename or delete the file. */
const FOR_ITSELF = 0x10000000;

describeOn(['win32'], 'a file that another program holds for itself', () => {
  it('is there and stays where it is, and says that it is in use', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    await hands.write('files/sub/a.step', 'a');
    await hands.write('files/b.step', 'b');
    const folder = filesValueOf(await files.open(hands.locate('')));
    const held = await fs.open(hands.locate('files/sub/a.step'), constants.O_RDWR | FOR_ITSELF);
    const inUse = { code: 'in-use' };
    const from = 'files/sub/a.step';
    try {
      const found = filesValueOf(await folder.read()).files.map(({ path, hash }) => [path, hash]);
      expect(found).toEqual([
        ['files/b.step', hashOfContent('b')],
        [from, undefined],
      ]);
      const part = { offset: 0, length: 1 };
      expect(filesProblemOf(await folder.readPart(from, part))).toEqual(inUse);
      const both = [
        { from: 'files/b.step', to: 'files/new/b.step' },
        { from, to: 'files/c.step' },
      ];
      expect(filesProblemOf(await folder.move(both))).toEqual(inUse);
      const all = [{ from: 'files/sub', to: 'files/other' }];
      expect(filesProblemOf(await folder.move(all))).toEqual(inUse);
      expect(await hands.list()).toEqual(['files/b.step', from]);
      expect(filesValueOf(await folder.read()).folders).toEqual(['files/sub']);
      const chosen = filesValueOf(await folder.select([hands.locate(from)]));
      expect(chosen).toMatchObject({ files: [], notReadable: ['a.step'] });
    } finally {
      await held.close();
    }
    filesValueOf(await folder.move([{ from, to: 'files/c.step' }]));
    expect(await hands.list()).toEqual(['files/b.step', 'files/c.step']);
    const [, moved] = filesValueOf(await folder.read()).files;
    expect(moved?.hash).toBe(hashOfContent('a'));
  });
});

describeOn(['darwin'], 'a memory stick', () => {
  it('has no identifiers, and everything else works there', ON_REAL_DISK, async () => {
    const aside = await newFolder();
    const image = path.join(aside, 'stick.dmg');
    const place = path.join(aside, 'stick');
    await fs.mkdir(place);
    await run('hdiutil', ['create', '-size', '20m', '-fs', 'ExFAT', '-volname', 'STICK', image]);
    await run('hdiutil', ['attach', image, '-nobrowse', '-mountpoint', place]);
    try {
      await fs.mkdir(path.join(place, 'robot'));
      const hands = handsOn(path.join(place, 'robot'));
      await hands.write('files/a.step', 'a');
      await hands.write('files/b.step', 'b');
      const folder = filesValueOf(await files.open(hands.locate('')));
      const first = filesValueOf(await folder.read()).files;
      expect(first.map(({ path, hash, fileId }) => [path, hash, fileId])).toEqual([
        ['files/a.step', hashOfContent('a'), undefined],
        ['files/b.step', hashOfContent('b'), undefined],
      ]);
      filesValueOf(await folder.remember({ scan: 1, artifacts: {}, rejected: {} }));
      filesValueOf(await folder.move([{ from: 'files/a.step', to: 'files/new/A.step' }]));
      filesValueOf(await folder.move([{ from: 'files/new/A.step', to: 'files/new/a.step' }]));
      const selection = filesValueOf(await folder.select([hands.locate('files/b.step')]));
      const requests = [{ file: 0, to: 'files/copy.step' }];
      const copies = filesValueOf(await folder.prepareCopies(selection, requests, quietCopy));
      filesValueOf(await copies.place());
      const { files: found } = filesValueOf(await folder.read());
      expect(found.map(({ path, from }) => [path, from])).toEqual([
        ['files/b.step', undefined],
        ['files/copy.step', undefined],
        ['files/new/a.step', 'files/a.step'],
      ]);
      await folder.close();
    } finally {
      await run('hdiutil', ['detach', place, '-force']);
    }
  });
});

// Windows has no such way to open a file. There, hardly anybody may make a link to one.
describeOn(['linux', 'darwin'], 'a link that takes the place of a file at the last moment', () => {
  it('leads nowhere: nothing of what it means is read or copied', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    const secret = path.join(await newFolder(), 'secret.txt');
    await fs.writeFile(secret, 'secret');
    const swap = async (file: string) => {
      await fs.rm(file);
      await fs.symlink(secret, file);
    };
    let isSwapping = false;
    const disk = {
      ...nodeDisk,
      openToRead: async (file: string) => {
        if (isSwapping) await swap(file);
        return nodeDisk.openToRead(file);
      },
    };
    const folder = filesValueOf(await createWorkFiles({ disk, time }).open(hands.locate('')));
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

/** What Windows notes about a file that came out of the network, in a stream beside its content. */
const note = '[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=https://example.com/case.step\r\n';

describeOn(['win32'], 'a file that came out of the network', () => {
  it('is still known as such when it was copied, and as old as it was', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    const desk = handsOn(await newFolder());
    await desk.write('case.step', 'case');
    await desk.write('own.step', 'own');
    await fs.writeFile(`${desk.locate('case.step')}:Zone.Identifier`, note);
    const made = new Date('2026-05-01T10:00:00Z');
    await fs.utimes(desk.locate('case.step'), made, made);
    const folder = filesValueOf(await files.open(hands.locate('')));
    const sources = ['case.step', 'own.step'].map((name) => desk.locate(name));
    const selection = filesValueOf(await folder.select(sources));
    const requests = [0, 1].map((file) => ({ file, to: `files/${String(file)}.step` }));
    const copies = filesValueOf(await folder.prepareCopies(selection, requests, quietCopy));
    filesValueOf(await copies.place());
    const noteAt = (name: string) =>
      fs.readFile(`${hands.locate(name)}:Zone.Identifier`, 'utf8').catch(() => undefined);
    expect(await noteAt('files/0.step')).toBe(note);
    expect(await noteAt('files/1.step')).toBeUndefined();
    // It also goes along when the application renames the file.
    filesValueOf(await folder.move([{ from: 'files/0.step', to: 'files/new/case.step' }]));
    expect(await noteAt('files/new/case.step')).toBe(note);
    const found = filesValueOf(await folder.read()).files;
    expect(found.map(({ path, hash }) => [path, hash])).toEqual([
      ['files/1.step', hashOfContent('own')],
      ['files/new/case.step', hashOfContent('case')],
    ]);
    expect(found.at(-1)?.modified).toBe('2026-05-01T10:00:00Z');
  });
});

describeOn(['linux'], 'the library', () => {
  it('does not look for the program "watchman", which it would start', async () => {
    const folder = await newFolder();
    const started = path.join(folder, 'started');
    const program = path.join(folder, 'watchman');
    await fs.writeFile(program, `#!/bin/sh\ntouch '${started}'\n`, { mode: 0o755 });
    const before = process.env['PATH'];
    process.env['PATH'] = `${folder}:${before ?? ''}`;
    try {
      await (
        await watchFolder(folder, [], () => undefined)
      )();
    } finally {
      process.env['PATH'] = before;
    }
    expect(existsSync(started)).toBe(false);
  });
});
