// What every disk has to do, function by function, with the codes of its
// failures. The disk of the computer and the one in memory go through the same
// tests: whatever a test of the store or of the service provokes in memory
// looks the way it would on a real computer.

import path from 'node:path';
import type { Disk } from '@platform/store';
import { describe, expect, it } from 'vitest';

export interface DiskPlace {
  readonly disk: Disk;
  /** An empty folder on it. */
  readonly folder: string;
}

const text = (value: string): Uint8Array => Buffer.from(value);

/**
 * How far the time of a copy can be from that of the original, in nanoseconds.
 * Node sets whole microseconds, and a number in seconds is not exact either.
 */
export const TIME_TOLERANCE = 2_000n;

export function describeDiskContract(
  name: string,
  makePlace: () => Promise<DiskPlace>,
  options: { readonly timeout?: number } = {},
): void {
  /** A folder with the file "file" ("old") and the folder "folder" with "inside" in it. */
  const begin = async () => {
    const { disk, folder } = await makePlace();
    const at = (...names: string[]): string => path.join(folder, ...names);
    const contentOf = async (...names: string[]): Promise<string | undefined> => {
      const bytes = await disk.read(at(...names));
      return bytes && Buffer.from(bytes).toString();
    };
    const names = async (...inside: string[]): Promise<string[]> =>
      (await disk.list(at(...inside))).map((entry) => entry.name).sort();
    await disk.write(at('file'), text('old'));
    await disk.makeFolder(at('folder'));
    await disk.write(at('folder', 'inside'), text('in'));
    return { disk, at, contentOf, names };
  };

  /** Systems name the same failure differently, but it is always one of these. */
  const failsWith = async (action: Promise<unknown>, ...codes: string[]): Promise<void> => {
    const code = await action.then(
      () => 'no failure',
      (error: unknown) => (error as { code?: unknown }).code,
    );
    expect(codes).toContain(code);
  };

  describe(`a disk (${name})`, options, () => {
    it('reads a file, tells that there is none, and fails for a folder', async () => {
      const { disk, at, contentOf } = await begin();
      expect(await contentOf('file')).toBe('old');
      expect(await contentOf('none')).toBeUndefined();
      expect(await contentOf('none', 'none')).toBeUndefined();
      expect(await contentOf('file', 'none')).toBeUndefined();
      await failsWith(disk.read(at('folder')), 'EISDIR');
    });

    it('stamps files, and only files', async () => {
      const { disk, at } = await begin();
      const stamp = await disk.stamp(at('file'));
      expect(stamp).toBeTypeOf('string');
      expect(await disk.stamp(at('file'))).toBe(stamp);
      await disk.write(at('file'), text('longer than before'));
      expect(await disk.stamp(at('file'))).not.toBe(stamp);
      expect(await disk.stamp(at('none'))).toBeUndefined();
      expect(await disk.stamp(at('folder'))).toBeUndefined();
      expect(await disk.stamp(at('file', 'none'))).toBeUndefined();
    });

    it('lists files and folders, and nothing where there is no folder', async () => {
      const { disk, at } = await begin();
      const entries = [...(await disk.list(at()))].sort((a, b) => (a.name < b.name ? -1 : 1));
      expect(entries).toEqual([
        { name: 'file', isFolder: false },
        { name: 'folder', isFolder: true },
      ]);
      expect(await disk.list(at('none'))).toEqual([]);
      expect(await disk.list(at('file'))).toEqual([]);
    });

    it('surveys a folder, and tells that there is none', async () => {
      const { disk, at } = await begin();
      const entries = [...((await disk.survey(at())) ?? [])];
      entries.sort((a, b) => (a.name < b.name ? -1 : 1));
      expect(entries).toEqual([
        { name: 'file', kind: 'file', size: 3, modified: expect.any(String) as string },
        { name: 'folder', kind: 'folder', size: 0, modified: expect.any(String) as string },
      ]);
      expect(await disk.survey(at('none'))).toBeUndefined();
      expect(await disk.survey(at('file'))).toBeUndefined();
      await disk.makeFolder(at('empty'));
      expect(await disk.survey(at('empty'))).toEqual([]);
    });

    it('knows a folder again, and only folders', async () => {
      const { disk, at } = await begin();
      const identity = await disk.identify(at('folder'));
      expect(identity?.path).toBe(at('folder'));
      expect(await disk.identify(at('folder', '..', 'folder'))).toEqual(identity);
      expect((await disk.identify(at()))?.number).not.toBe(identity?.number);
      expect(await disk.identify(at('file'))).toBeUndefined();
      expect(await disk.identify(at('none'))).toBeUndefined();
    });

    it('copies a file with its time, and only where nothing is', async () => {
      const { disk, at, contentOf } = await begin();
      const modifiedIn = async (folder: string, name: string): Promise<string | undefined> =>
        (await disk.survey(folder))?.find((entry) => entry.name === name)?.modified;
      const modified = await modifiedIn(at(), 'file');
      const difference = (copied: string | undefined): bigint => {
        const number = BigInt(copied ?? 0) - BigInt(modified ?? 0);
        return number < 0n ? -number : number;
      };
      await disk.write(at('other'), text('later'));
      await disk.copyFile(at('file'), at('folder', 'copy'));
      expect(await contentOf('folder', 'copy')).toBe('old');
      expect(await contentOf('file')).toBe('old');
      const copied = await modifiedIn(at('folder'), 'copy');
      expect(difference(copied)).toBeLessThanOrEqual(TIME_TOLERANCE);
      await failsWith(disk.copyFile(at('other'), at('folder', 'copy')), 'EEXIST');
      expect(await contentOf('folder', 'copy')).toBe('old');
      await failsWith(disk.copyFile(at('none'), at('new')), 'ENOENT');
      await failsWith(disk.copyFile(at('file'), at('none', 'new')), 'ENOENT');
      await disk.write(at('file'), text('new'));
      expect(await contentOf('folder', 'copy')).toBe('old');
      expect(await modifiedIn(at(), 'file')).not.toBe(modified);
    });

    it('makes one folder, in a folder that is there', async () => {
      const { disk, at, names } = await begin();
      expect(await disk.makeFolder(at('new'))).toBe(true);
      expect(await disk.makeFolder(at('new'))).toBe(false);
      expect(await disk.makeFolder(at('file'))).toBe(false);
      await failsWith(disk.makeFolder(at('none', 'new')), 'ENOENT');
      await failsWith(disk.makeFolder(at('file', 'new')), 'ENOTDIR', 'ENOENT');
      expect(await names()).toEqual(['file', 'folder', 'new']);
    });

    it('writes and replaces files, in a folder that is there', async () => {
      const { disk, at, contentOf } = await begin();
      await disk.write(at('file'), text('new'));
      expect(await contentOf('file')).toBe('new');
      await failsWith(disk.write(at('none', 'new'), text('x')), 'ENOENT');
      await failsWith(disk.write(at('file', 'new'), text('x')), 'ENOTDIR', 'ENOENT');
      await failsWith(disk.write(at('folder'), text('x')), 'EISDIR', 'EPERM');
    });

    it('creates a file only where nothing is', async () => {
      const { disk, at, contentOf } = await begin();
      expect(await disk.create(at('new'), text('first'))).toBe(true);
      expect(await disk.create(at('new'), text('second'))).toBe(false);
      expect(await disk.create(at('folder'), text('x'))).toBe(false);
      expect(await contentOf('new')).toBe('first');
      await failsWith(disk.create(at('none', 'new'), text('x')), 'ENOENT');
    });

    it('renames files, also to a name that is taken', async () => {
      const { disk, at, contentOf, names } = await begin();
      await disk.rename(at('file'), at('folder', 'inside'));
      expect(await contentOf('folder', 'inside')).toBe('old');
      expect(await names()).toEqual(['folder']);
      await failsWith(disk.rename(at('file'), at('other')), 'ENOENT');
      await failsWith(disk.rename(at('folder', 'inside'), at('none', 'x')), 'ENOENT');
      expect(await contentOf('folder', 'inside')).toBe('old');
    });

    it('renames folders with everything in them, but not to a name that is taken', async () => {
      const { disk, at, contentOf, names } = await begin();
      await disk.rename(at('folder'), at('moved'));
      expect(await contentOf('moved', 'inside')).toBe('in');
      expect(await names()).toEqual(['file', 'moved']);
      await disk.makeFolder(at('other'));
      await disk.write(at('other', 'inside'), text('x'));
      await failsWith(disk.rename(at('moved'), at('other')), 'ENOTEMPTY', 'EPERM', 'EEXIST');
      await failsWith(disk.rename(at('file'), at('other')), 'EISDIR', 'EPERM', 'EEXIST');
      expect(await contentOf('other', 'inside')).toBe('x');
      expect(await contentOf('file')).toBe('old');
    });

    it('removes files, and folders with everything in them', async () => {
      const { disk, at, names } = await begin();
      await disk.remove(at('file'));
      await disk.remove(at('folder'));
      await disk.remove(at('folder', 'inside'));
      await disk.remove(at('none'));
      expect(await names()).toEqual([]);
    });

    it('forces what is there to the disk, and fails for what is not', async () => {
      const { disk, at } = await begin();
      await disk.syncFile(at('file'));
      await disk.syncFolder(at('folder'));
      await failsWith(disk.syncFile(at('none')), 'ENOENT');
      await failsWith(disk.syncFolder(at('none')), 'ENOENT');
    });
  });
}
