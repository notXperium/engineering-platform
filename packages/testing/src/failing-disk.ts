import path from 'node:path';
import type { Disk } from '@platform/store';

/** A disk that refuses some of the steps that change it, for as long as a test wants. */
export interface FailingDisk {
  readonly disk: Disk;
  /**
   * From now on asked before every step, by its name and number: "rename
   * elements.jsonl.next", 0. An error makes the step fail; undefined lets it pass.
   */
  failWith(choose: (step: string, number: number) => Error | undefined): void;
  /** Everything works again. */
  repair(): void;
  /** The steps since the last "failWith" or "repair". */
  readonly steps: readonly string[];
}

export interface FailingDiskOptions {
  /** Steps that only look at the disk count as well: "read", "list", "is link" and the like. */
  readonly withLooking?: boolean;
}

export function createFailingDisk(disk: Disk, options: FailingDiskOptions = {}): FailingDisk {
  let choose: (step: string, number: number) => Error | undefined = () => undefined;
  let steps: string[] = [];
  const step = async <T>(name: string, file: string, action: () => Promise<T>): Promise<T> => {
    const what = `${name} ${path.basename(file)}`;
    const error = choose(what, steps.length);
    steps.push(what);
    if (error) throw error;
    return action();
  };
  const look: typeof step = (name, file, action) =>
    options.withLooking ? step(name, file, action) : action();
  return {
    disk: {
      read: (file) => look('read', file, () => disk.read(file)),
      readThroughLink: (file) => look('read', file, () => disk.readThroughLink(file)),
      stamp: (file) => look('stamp', file, () => disk.stamp(file)),
      list: (folder) => look('list', folder, () => disk.list(folder)),
      links: (folder) => look('links', folder, () => disk.links(folder)),
      isLink: (place) => look('is link', place, () => disk.isLink(place)),
      survey: (folder) => look('survey', folder, () => disk.survey(folder)),
      identify: (folder) => look('identify', folder, () => disk.identify(folder)),
      makeFolder: (folder) => step('make folder', folder, () => disk.makeFolder(folder)),
      write: (file, content) => step('write', file, () => disk.write(file, content)),
      create: (file, content) => step('create', file, () => disk.create(file, content)),
      copyFile: (from, to) => step('copy', from, () => disk.copyFile(from, to)),
      rename: (from, to) => step('rename', from, () => disk.rename(from, to)),
      remove: (target) => step('remove', target, () => disk.remove(target)),
      syncFile: (file) => step('force', file, () => disk.syncFile(file)),
      syncFolder: (folder) => step('force folder', folder, () => disk.syncFolder(folder)),
    },
    failWith(next) {
      choose = next;
      steps = [];
    },
    repair() {
      choose = () => undefined;
      steps = [];
    },
    get steps() {
      return steps;
    },
  };
}
