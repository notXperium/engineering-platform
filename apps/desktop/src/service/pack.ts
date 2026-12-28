import type { PackedFile } from '@platform/host';
// The entry for Node declares a "require" of its own, and electron-vite adds another one with
// that name: together they do not even load. This entry is the same without worker threads.
import { zipSync } from 'fflate/browser';

/** A ZIP archive with these files. The time in it is the one that is given. */
export function pack(files: readonly PackedFile[], time: Date): Uint8Array {
  const contents = Object.fromEntries(files.map(({ name, content }) => [name, content]));
  return zipSync(contents, { mtime: time });
}
