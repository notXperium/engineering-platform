import type { PackedFile } from '@platform/host';
import { zipSync } from 'fflate';

/** A ZIP archive with these files. The time in it is the one that is given. */
export function pack(files: readonly PackedFile[], time: Date): Uint8Array {
  const contents = Object.fromEntries(files.map(({ name, content }) => [name, content]));
  return zipSync(contents, { mtime: time });
}
