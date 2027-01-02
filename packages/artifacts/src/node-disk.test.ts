// What the numbers of the system say about a file that was opened. Only Windows
// depends on them: the others refuse a link by themselves.

import { constants, type BigIntStats } from 'node:fs';
import * as fs from 'node:fs/promises';
import { handsOn } from '@platform/testing/files-on-disk';
import { ON_REAL_DISK, temporaryFolders } from '@platform/testing/temporary-folder';
import { expect, it, vi } from 'vitest';
import { openItself } from './node-disk.ts';

/** What the system says of the thing at a path, as if it lay somewhere else. */
const said = vi.hoisted(() => new Map<string, { readonly ino: bigint; readonly dev: bigint }>());

vi.mock('node:fs/promises', async (importOriginal) => {
  const real = await importOriginal<typeof fs>();
  const lstat = async (file: string, options: { readonly bigint: true }): Promise<BigIntStats> =>
    Object.assign(await real.lstat(file, options), said.get(file));
  return { ...real, lstat };
});

const newFolder = temporaryFolders();

// Each drive counts for itself, so a file on another one can have the number of the link.
it(
  'a link to another drive is not opened, also if both have the same number',
  ON_REAL_DISK,
  async () => {
    const hands = handsOn(await newFolder());
    await hands.write('elsewhere.txt', 'secret');
    const [link, target] = [hands.locate('link'), hands.locate('elsewhere.txt')];
    await fs.symlink(target, link, 'file');
    const { ino, dev } = await fs.stat(target, { bigint: true });
    said.set(link, { ino, dev: dev + 1n });
    for (const flags of [constants.O_RDONLY, constants.O_RDWR]) {
      await expect(openItself(link, flags, 0)).rejects.toMatchObject({ code: 'ELOOP' });
    }
    // On the same drive it is the file itself.
    said.set(link, { ino, dev });
    await (await openItself(link, constants.O_RDONLY, 0)).close();
  },
);
