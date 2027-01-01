// What the port calls the identifier of a file: it stays while the file is
// renamed, moved or written, and no later file ever has it. Where that cannot be
// promised there is none, and the comparison with the model rather asks.
//
// The number of the file alone promises nothing: Linux gives one that has become
// free to the next file at once. So the moment at which the file was made belongs
// to it. Windows is the other way round: there the number counts how often it was
// given (the upper 16 bits on NTFS), and the moment is no good, because a file
// that gets a name which has just become free is given the moment of the one that
// had it before ("tunneling").

import { ifPossible, type FileDisk, type Status } from './disk.ts';

/** `known` are the identifiers that a file at this path had before. */
export type Identify = (
  status: Status,
  now: number,
  known: readonly (string | undefined)[],
) => string | undefined;

/** Linux: file systems that keep the number and the moment as long as the file lives. */
const namingOnLinux: ReadonlySet<number> = new Set([
  0xef53, // ext2, ext3, ext4
  0x58465342, // xfs
  0x9123683e, // btrfs
  0xf2f52010, // f2fs
  0x2fc12fc1, // zfs
  0x01021994, // tmpfs
]);

/** Times of a file system move on in steps, on Linux of up to ten milliseconds. */
const STEP_MS = 20;

const withMoment: Identify = ({ number, birthtimeNs }, now, known) => {
  if (birthtimeNs <= 0n) return undefined;
  const identifier = `${number.toString()}-${birthtimeNs.toString()}`;
  // A file made in the same step, after this one is gone, would have the same identifier. So
  // there is none until the step is over.
  const isOver = birthtimeNs <= BigInt(Math.floor(now) - STEP_MS) * 1_000_000n;
  return isOver || known.includes(identifier) ? identifier : undefined;
};
/** FAT has no such count, so its numbers are small. */
const withCount: Identify = ({ number }) => (number >> 48n > 0n ? number.toString() : undefined);
const withNothing: Identify = () => undefined;

export async function identifierAt(
  disk: FileDisk,
  root: string,
  system: typeof process.platform = process.platform,
): Promise<Identify> {
  if (system === 'win32') return withCount;
  let isNaming = false;
  await ifPossible(async () => {
    const here = await disk.fileSystemAt(root);
    // macOS numbers its file systems as it likes, but the one it starts from is always APFS.
    isNaming =
      system === 'darwin' ? here === (await disk.fileSystemAt('/')) : namingOnLinux.has(here);
  });
  return isNaming ? withMoment : withNothing;
}
