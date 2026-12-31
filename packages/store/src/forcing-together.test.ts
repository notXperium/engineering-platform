// The new files of a write are forced to the disk at the same time, because
// that takes longest. All of them have to be safe before "pending.json" comes
// into being, whatever order they get ready in (06-speicher.md, section 4).

import path from 'node:path';
import { MemoryDisk, memoryFolder, systemError } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { findState, writeFiles } from './atomic-write.ts';
import { contentOfText } from './content.ts';
import { makeFolders } from './disk.ts';

const root = path.join(memoryFolder, 'projects', 'one', '.platform');
const names = ['data/elements.jsonl', 'data/links.jsonl', 'project.json'];
const forced = names.map((name) => `${path.basename(name)}.next`);
const oldText = (name: string): string => `old ${name}`;
const newText = (name: string): string => `the new ${name}`;

/** Lets everything go on that waits for nothing but its turn. */
const quiet = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** Forces a new file only when the test says so. "pending.json" does not wait. */
class HeldDisk extends MemoryDisk {
  readonly steps: string[] = [];
  readonly held = new Map<string, (error?: Error) => void>();

  override async write(file: string, content: Uint8Array): Promise<void> {
    this.steps.push(`write ${path.basename(file)}`);
    await super.write(file, content);
  }

  override async syncFile(file: string): Promise<void> {
    const name = path.basename(file);
    if (forced.includes(name)) {
      await new Promise<void>((resolve, reject) => {
        this.held.set(name, (error) => {
          this.held.delete(name);
          if (error) reject(error);
          else resolve();
        });
      });
    }
    await super.syncFile(file);
  }
}

/** A write that has come as far as it can. */
async function begin() {
  const disk = new HeldDisk();
  await makeFolders(disk, path.join(root, 'data'));
  for (const name of names) {
    await MemoryDisk.prototype.write.call(disk, path.join(root, name), Buffer.from(oldText(name)));
  }
  disk.syncAll();
  let outcome = 'under way';
  const changes = new Map(names.map((name) => [name, contentOfText(newText(name))]));
  const writing = writeFiles(disk, root, changes).then(
    () => (outcome = 'done'),
    (error: unknown) => (outcome = (error as Error).message),
  );
  await quiet();
  return { disk, writing, outcome: () => outcome };
}

async function textsOn(disk: MemoryDisk): Promise<string[]> {
  const { places } = await findState(disk, root);
  const read = names.map(async (name) => {
    const bytes = await disk.read(places.get(name) ?? '');
    return Buffer.from(bytes ?? []).toString();
  });
  return Promise.all(read);
}

const orders = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
].map((order) => order.map((index) => forced[index] ?? ''));

describe('the new files of a write', () => {
  it('are forced to the disk at the same time', async () => {
    const { disk, writing } = await begin();
    expect([...disk.held.keys()]).toEqual(forced);
    for (const letGo of [...disk.held.values()]) letGo();
    expect(await writing).toBe('done');
    expect(await textsOn(disk)).toEqual(names.map(newText));
  });

  it.each(orders)('are all safe before "pending.json" is begun: %s, %s, %s', async (...order) => {
    const { disk, writing, outcome } = await begin();
    for (const name of order) {
      expect(outcome()).toBe('under way');
      expect(disk.steps).toEqual(forced.map((file) => `write ${file}`));
      // Some of the new files are safe, some are not: the old ones count.
      for (const state of disk.afterPowerFailure()) {
        expect(await textsOn(state)).toEqual(names.map(oldText));
      }
      disk.held.get(name)?.();
      await quiet();
    }
    expect(await writing).toBe('done');
    expect(disk.steps.at(-1)).toBe('write pending.json.next');
  });

  it.each(forced)('leave the old ones in force if %s cannot be forced', async (name) => {
    const { disk, writing, outcome } = await begin();
    disk.held.get(name)?.(systemError('EIO'));
    await quiet();
    // Whoever puts things in order afterwards must not meet a file that is still being forced.
    expect(outcome()).toBe('under way');
    for (const letGo of [...disk.held.values()]) letGo();
    expect(await writing).toBe('EIO');
    expect(disk.steps).not.toContain('write pending.json.next');
    expect(await textsOn(disk)).toEqual(names.map(oldText));
  });

  it('wait for each other as well if one of them cannot be written', async () => {
    const disk = new HeldDisk();
    await makeFolders(disk, path.join(root, 'data'));
    const { write } = disk;
    disk.write = (file, content) =>
      file.endsWith('links.jsonl.next')
        ? Promise.reject(systemError('ENOSPC'))
        : write.call(disk, file, content);
    let outcome = 'under way';
    const changes = new Map(names.map((name) => [name, contentOfText(newText(name))]));
    const writing = writeFiles(disk, root, changes).catch((error: unknown) => {
      outcome = (error as Error).message;
    });
    await quiet();
    expect([...disk.held.keys()]).toEqual(['elements.jsonl.next']);
    expect(outcome).toBe('under way');
    disk.held.get('elements.jsonl.next')?.();
    await writing;
    expect(outcome).toBe('ENOSPC');
  });
});
