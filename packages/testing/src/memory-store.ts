import path from 'node:path';
import type { Clock, ProjectStore } from '@platform/core/ports';
import {
  createProjectStore,
  currentFormat,
  type Disk,
  type Processes,
  type ProjectFormat,
} from '@platform/store';
import { referenceSchema } from './comparison-schema.ts';
import { createFixedClock } from './fixed-ports.ts';
import { MemoryDisk } from './memory-disk.ts';

export interface MemoryStoreOptions {
  /** Default: an empty one. Two stores with the same disk see the same projects. */
  readonly disk?: Disk;
  readonly clock?: Clock;
  /** Default: the format of the application with the reference schema. */
  readonly format?: ProjectFormat;
  readonly processes?: Processes;
}

/** Where the store in memory keeps its projects. */
export const memoryFolder = path.resolve('/data');

/**
 * The storage in memory. It is the real store on a disk that exists only in
 * memory, so it behaves like the one on the disk down to the last file.
 */
export function createMemoryStore(options: MemoryStoreOptions = {}): ProjectStore {
  return createProjectStore({
    folder: memoryFolder,
    disk: options.disk ?? new MemoryDisk(),
    clock: options.clock ?? createFixedClock(),
    format: options.format ?? currentFormat(referenceSchema),
    processes: options.processes ?? fixedProcesses(1),
    pause: () => Promise.resolve(),
  });
}

/** This process has the given number. Besides it only those that are named are running. */
export function fixedProcesses(
  own: number,
  others: Readonly<Record<number, number | 'unknown'>> = {},
): Processes {
  return { own, ownStart: 0, startOf: (number) => Promise.resolve(others[number]) };
}
