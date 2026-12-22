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

export function createFailingDisk(disk: Disk): FailingDisk {
  let choose: (step: string, number: number) => Error | undefined = () => undefined;
  let steps: string[] = [];
  const step = async <T>(name: string, file: string, action: () => Promise<T>): Promise<T> => {
    const what = `${name} ${path.basename(file)}`;
    const error = choose(what, steps.length);
    steps.push(what);
    if (error) throw error;
    return action();
  };
  return {
    disk: {
      read: (file) => disk.read(file),
      stamp: (file) => disk.stamp(file),
      list: (folder) => disk.list(folder),
      makeFolder: (folder) => step('make folder', folder, () => disk.makeFolder(folder)),
      write: (file, content) => step('write', file, () => disk.write(file, content)),
      create: (file, content) => step('create', file, () => disk.create(file, content)),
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
