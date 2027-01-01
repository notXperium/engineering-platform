// What only one of the systems can do to the files.

import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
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
import { realTime } from './time.ts';

const newFolder = temporaryFolders();
const run = promisify(execFile);
/** A minute ahead, so everything is finished. */
const files = createWorkFiles({ time: { ...realTime, now: () => Date.now() + 60_000 } });

/** Another program opens the file and lets nobody else near it, as Office and CAD programs do. */
async function hold(file: string): Promise<() => Promise<void>> {
  const command =
    `$held = [IO.File]::Open('${file.replaceAll("'", "''")}', 'Open', 'Read', 'None'); ` +
    `'held'; [Console]::In.ReadLine() | Out-Null`;
  const program = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', command], {
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const ended = once(program, 'exit');
  const [text] = (await Promise.race([
    once(program.stdout, 'data'),
    ended.then(() => ['']),
  ])) as unknown[];
  expect(String(text)).toContain('held');
  return async () => {
    program.stdin.end('\n');
    await ended;
  };
}

describeOn(['win32'], 'a file that another program holds', () => {
  it('is there and stays where it is, and says that it is in use', ON_REAL_DISK, async () => {
    const hands = handsOn(await newFolder());
    await hands.write('files/sub/a.step', 'a');
    await hands.write('files/b.step', 'b');
    const folder = filesValueOf(await files.open(hands.locate('')));
    const letGo = await hold(hands.locate('files/sub/a.step'));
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
      await letGo();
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
