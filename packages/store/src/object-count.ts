import { dataFileName, LINKS_FILE } from '@platform/core/model';
import type { Disk } from './disk.ts';

const LINE_FEED = 0x0a;
/** Tab, carriage return, space. A line of nothing else is empty (01-datenschema.md, section 3). */
const blanks = new Set([0x09, 0x0d, 0x20]);
const byteOrderMark = [0xef, 0xbb, 0xbf];

/** The lines of all data files except the links, damaged ones as well. Counted, never stored. */
export async function countObjects(
  disk: Disk,
  places: ReadonlyMap<string, string>,
): Promise<number> {
  const counts = [...places].map(async ([name, place]) => {
    const dataFile = dataFileName(name);
    if (dataFile === undefined || dataFile === LINKS_FILE) return 0;
    return countLines((await disk.read(place)) ?? new Uint8Array());
  });
  return (await Promise.all(counts)).reduce((sum, count) => sum + count, 0);
}

function countLines(bytes: Uint8Array): number {
  let count = 0;
  let isEmpty = true;
  for (let index = startOfContent(bytes); index < bytes.length; index++) {
    const byte = bytes[index] ?? LINE_FEED;
    if (byte === LINE_FEED) isEmpty = true;
    else if (isEmpty && !blanks.has(byte)) {
      isEmpty = false;
      count++;
    }
  }
  return count;
}

function startOfContent(bytes: Uint8Array): number {
  return byteOrderMark.every((byte, index) => bytes[index] === byte) ? byteOrderMark.length : 0;
}
