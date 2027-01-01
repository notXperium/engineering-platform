import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { describeDiskContract } from './disk-contract.ts';
import { interruptDisk } from './interrupted-disk.ts';
import { MemoryDisk } from './memory-disk.ts';

const folder = path.resolve('/data');
const file = path.join(folder, 'file');
const text = (value: string): Uint8Array => Buffer.from(value);

async function newDisk(): Promise<MemoryDisk> {
  const disk = new MemoryDisk();
  await disk.makeFolder(folder);
  disk.syncAll();
  return disk;
}

/** What can be read from the file after a power failure at this moment. */
async function possible(disk: MemoryDisk): Promise<(string | undefined)[]> {
  const found = new Set<string | undefined>();
  for (const state of disk.afterPowerFailure()) {
    const bytes = await state.read(file);
    found.add(bytes && Buffer.from(bytes).toString());
  }
  return [...found].sort();
}

describeDiskContract('in memory', async () => ({ disk: await newDisk(), folder }));

describe('the time of a folder in memory', () => {
  it('changes with the names in it, as on a real disk, and with nothing else', async () => {
    const disk = await newDisk();
    const above = path.dirname(folder);
    const time = async (): Promise<string | undefined> =>
      (await disk.survey(above))?.find(({ name }) => name === path.basename(folder))?.modified;
    const times = [await time()];
    await disk.write(file, text('new'));
    times.push(await time());
    await disk.remove(file);
    times.push(await time());
    expect(new Set(times).size).toBe(3);
    await disk.write(file, text('once more'));
    const last = await time();
    await disk.write(file, text('another content'));
    await disk.makeFolder(path.join(above, 'beside'));
    expect(await time()).toBe(last);
  });
});

describe('a power failure in memory', () => {
  it('can take away what was not forced to the disk', async () => {
    const disk = await newDisk();
    await disk.write(file, text('1234'));
    expect(await possible(disk)).toEqual(['', '12', '1234', undefined]);
    await disk.syncFile(file);
    expect(await possible(disk)).toEqual(['1234', undefined]);
    await disk.syncFolder(folder);
    expect(await possible(disk)).toEqual(['1234']);
  });

  it('can bring back what was changed, renamed or removed', async () => {
    const disk = await newDisk();
    await disk.write(file, text('old'));
    disk.syncAll();
    await disk.write(`${file}.next`, text('new'));
    await disk.syncFile(`${file}.next`);
    await disk.rename(`${file}.next`, file);
    expect(await possible(disk)).toEqual(['new', 'old']);
    await disk.syncFolder(folder);
    await disk.remove(file);
    expect(await possible(disk)).toEqual(['new', undefined]);
  });
});

describe('an interruption', () => {
  it('lets nothing through from the given step on', async () => {
    const work = async (when: 'before' | 'halfway' | 'after'): Promise<string | undefined> => {
      const disk = await newDisk();
      const interrupted = interruptDisk(disk, { step: 1, when });
      await interrupted.write(file, text('one'));
      await expect(interrupted.write(file, text('second'))).rejects.toThrow();
      await expect(interrupted.write(file, text('third'))).rejects.toThrow();
      await expect(interrupted.read(file)).rejects.toThrow();
      expect(interrupted.steps).toEqual(['write file', 'write file']);
      return Buffer.from((await disk.read(file)) ?? []).toString();
    };
    expect(await work('before')).toBe('one');
    expect(await work('halfway')).toBe('sec');
    expect(await work('after')).toBe('second');
  });
});
