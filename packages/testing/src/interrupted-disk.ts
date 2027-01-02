import path from 'node:path';
import type { Disk } from '@platform/store';

export interface Interruption {
  /** The number of the step, starting at 0. */
  readonly step: number;
  /** "halfway" leaves half of a file that is written or copied; other steps know no half. */
  readonly when: 'before' | 'halfway' | 'after';
}

/** The application has ended in the middle of its work. */
export class Interrupted extends Error {}

export interface InterruptedDisk extends Disk {
  /** Every step so far that changes the disk or forces something to it. */
  readonly steps: readonly string[];
}

/**
 * Counts the steps that change the disk. At the given one the work ends as if
 * the application had crashed: from then on nothing reaches the disk.
 */
export function interruptDisk(disk: Disk, interruption?: Interruption): InterruptedDisk {
  const steps: string[] = [];
  let hasEnded = false;
  const alive = <T>(action: () => Promise<T>): Promise<T> =>
    hasEnded ? Promise.reject(new Interrupted()) : action();

  const step = <T>(
    name: string,
    file: string,
    action: () => Promise<T>,
    half?: () => Promise<unknown>,
  ): Promise<T> =>
    alive(async () => {
      const isTheOne = steps.length === interruption?.step;
      steps.push(`${name} ${path.basename(file)}`);
      if (!isTheOne) return action();
      hasEnded = true;
      if (interruption?.when === 'halfway') await half?.();
      if (interruption?.when === 'after') await action();
      throw new Interrupted();
    });

  const halfOf = (content: Uint8Array): Uint8Array => content.slice(0, content.length >> 1);
  return {
    steps,
    read: (file) => alive(() => disk.read(file)),
    readThroughLink: (file) => alive(() => disk.readThroughLink(file)),
    stamp: (file) => alive(() => disk.stamp(file)),
    list: (folder) => alive(() => disk.list(folder)),
    links: (folder) => alive(() => disk.links(folder)),
    isLink: (place) => alive(() => disk.isLink(place)),
    survey: (folder) => alive(() => disk.survey(folder)),
    identify: (folder) => alive(() => disk.identify(folder)),
    makeFolder: (folder) => step('make folder', folder, () => disk.makeFolder(folder)),
    write: (file, content) =>
      step(
        'write',
        file,
        () => disk.write(file, content),
        () => disk.write(file, halfOf(content)),
      ),
    create: (file, content) =>
      step(
        'create',
        file,
        () => disk.create(file, content),
        () => disk.create(file, halfOf(content)),
      ),
    copyFile: (from, to) =>
      step(
        'copy',
        from,
        () => disk.copyFile(from, to),
        async () => disk.write(to, halfOf((await disk.read(from)) ?? new Uint8Array())),
      ),
    rename: (from, to) => step('rename', from, () => disk.rename(from, to)),
    remove: (target) => step('remove', target, () => disk.remove(target)),
    syncFile: (file) => step('force', file, () => disk.syncFile(file)),
    syncFolder: (folder) => step('force folder', folder, () => disk.syncFolder(folder)),
  };
}
