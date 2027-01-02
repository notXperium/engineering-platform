// What this package needs from a file system. Only node-disk.ts talks to the real
// one, so a test can stop the work, or let something happen, at every single step.
//
// A "place" is a path of the computer, written as the disk writes it. A failure
// throws an error with the "code" of the system.

export type EntryKind =
  | 'file'
  | 'folder'
  /** A symbolic link, or something without content, such as a pipe. */
  | 'other';

export interface Entry {
  readonly name: string;
  readonly kind: EntryKind;
}

export interface Status {
  readonly kind: EntryKind;
  readonly size: number;
  /** In nanoseconds since 1970, as exactly as the system tells it. */
  readonly mtimeNs: bigint;
  /** When it was made. 0 if the system does not tell. */
  readonly birthtimeNs: bigint;
  /** What the file system calls it. */
  readonly number: bigint;
  /** Each file system counts for itself. */
  readonly drive: bigint;
}

export interface Reader {
  status(): Promise<Status>;
  /** Fills as much as there is from this position on, and tells how much. 0: nothing follows. */
  read(into: Uint8Array, position: number): Promise<number>;
  close(): Promise<void>;
}

export interface Writer {
  write(data: Uint8Array): Promise<void>;
  /** The time of the last change, as exactly as Node can set it: to the microsecond. */
  setTime(mtimeNs: bigint): Promise<void>;
  /** Forces the content to the disk, so it survives a power failure. */
  sync(): Promise<void>;
  close(): Promise<void>;
}

export interface FileDisk {
  /**
   * Whether the system still tells that a file was removed if it has once had a second
   * name. A Mac does not, not even after a new start of the watch (measured on
   * 02.01.2027: docs/plan/v0.1b/ap06a-messwerte.md, section 4).
   */
  readonly tellsAfterSecondName: boolean;
  /** Without links on the way, in the one way in which the system writes it. */
  realPlace(path: string): Promise<string>;
  list(folder: string): Promise<readonly Entry[]>;
  /** Of a link itself, not of what it leads to. */
  status(place: string): Promise<Status>;
  /** Of what kind the file system is there. The numbers mean something else on each system. */
  fileSystemAt(place: string): Promise<number>;

  /** Fails with ELOOP for a link. */
  openToRead(file: string): Promise<Reader>;
  /** Fails with EEXIST if anything has the name. */
  create(file: string): Promise<Writer>;
  /**
   * Takes along what the system notes about a file that came out of the network, so it
   * warns of the copy as of the original. Nothing happens where there is no such note.
   */
  copyOrigin(from: string, to: string): Promise<void>;
  /** A file that is there, without changing anything yet. Fails for a link, as "openToRead". */
  openToChange(file: string): Promise<Reader & Writer>;
  /** The folder above has to be there. Fails with EEXIST if anything has the name. */
  makeFolder(folder: string): Promise<void>;
  /** A second name for a file. Fails with EEXIST if anything has the name, and never replaces it. */
  addName(file: string, name: string): Promise<void>;
  /** A file takes the place of one that has the new name. */
  rename(from: string, to: string): Promise<void>;
  /** Takes the name away from a file. */
  removeFile(file: string): Promise<void>;
  /** Fails if there is something in it. */
  removeFolder(folder: string): Promise<void>;
  /** Forces to the disk what was made, renamed or removed in the folder. */
  syncFolder(folder: string): Promise<void>;
}

/** The code of the system or of Node, such as "ENOSPC"; undefined if the error is a mistake here. */
export function systemCode(error: unknown): string | undefined {
  const code = error instanceof Error && 'code' in error ? error.code : undefined;
  return typeof code === 'string' ? code : undefined;
}

/** "ELOOP": a link has taken the place of a file, and links count as nothing. */
const missingCodes: ReadonlySet<string | undefined> = new Set(['ENOENT', 'ENOTDIR', 'ELOOP']);
export const isMissing = (error: unknown): boolean => missingCodes.has(systemCode(error));

export async function unlessMissing<T>(action: Promise<T>): Promise<T | undefined> {
  try {
    return await action;
  } catch (error) {
    if (isMissing(error)) return undefined;
    throw error;
  }
}

/** For what is only tidying up: the work itself has succeeded or failed already. */
export async function ifPossible(action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch (error) {
    if (systemCode(error) === undefined) throw error;
  }
}

/** So many bytes from this position on, or as many as there are. */
export async function readFrom(
  reader: Reader,
  position: number,
  length: number,
): Promise<Uint8Array> {
  const bytes = new Uint8Array(length);
  let filled = 0;
  while (filled < length) {
    const count = await reader.read(bytes.subarray(filled), position + filled);
    if (count === 0) break;
    filled += count;
  }
  return bytes.slice(0, filled);
}
