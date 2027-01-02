// A disk that is only thought of, for the files of the user: it does what
// programs and people do outside of the application, and it keeps account of
// which file has come out of which. Time passes only when a test says so, and
// the numbers of the file system come from a fixed series. "MemoryDisk" is
// another one: it stands for the disk below the store of the projects.
//
// Paths are those of a computer, with "/" between the parts, and written as
// whoever calls wants to have them: no normal form is made here.

import { createHash } from 'node:crypto';
import { systemError } from './memory-disk.ts';

/**
 * One file through all its names and contents. Renaming, moving and saving
 * leave it the same, also when a program puts a new file in its place. A copy
 * is another one.
 */
export interface FileLine {
  readonly number: number;
  readonly copyOf?: FileLine;
}

interface FileNode {
  readonly kind: 'file';
  readonly content: Uint8Array;
  /** In milliseconds since 1970. */
  readonly modified: number;
  readonly fileId: string;
  readonly line: FileLine;
  readonly isBeingWritten: boolean;
  /** false while another program holds it, as on Windows. */
  readonly isReadable: boolean;
}
interface FolderNode {
  readonly kind: 'folder';
  /** By the name as the disk compares it. */
  readonly entries: Map<string, Entry>;
}
/** A symbolic link, to wherever. */
interface LinkNode {
  readonly kind: 'link';
}
type DiskNode = FileNode | FolderNode | LinkNode;
interface Entry {
  readonly name: string;
  readonly node: DiskNode;
}

export type DiskEntryKind = DiskNode['kind'];

export interface FileOnDisk {
  readonly content: Uint8Array;
  readonly modified: number;
  readonly fileId: string;
  readonly line: FileLine;
  readonly isBeingWritten: boolean;
  readonly isReadable: boolean;
}

export interface ImaginaryDiskOptions {
  /** Default: as on Linux. Otherwise as on a Mac: names differ only in more than that. */
  readonly seesCapitals?: boolean;
  /** Default: yes. Some network drives have no numbers for their files. */
  readonly namesFiles?: boolean;
  /** How long each change takes, in milliseconds. Default: no time at all. */
  readonly pace?: number;
}

const START = Date.UTC(2026, 11, 27, 10);

export class ImaginaryDisk {
  readonly #root: FolderNode = { kind: 'folder', entries: new Map() };
  readonly #options: ImaginaryDiskOptions;
  readonly #listeners = new Set<(path: string) => void>();
  #timers: { readonly at: number; readonly run: () => void }[] = [];
  #now = START;
  #lastId = 4_301_000;
  #lastLine = 0;
  /**
   * What the system answers from now on when something is made or renamed, such
   * as "ENOSPC". undefined: nothing is wrong.
   */
  trouble: string | undefined;

  constructor(options: ImaginaryDiskOptions = {}) {
    this.#options = options;
  }

  /** Whether whoever reads the disk is told the identifiers. The account has them anyway. */
  get namesFiles(): boolean {
    return this.#options.namesFiles ?? true;
  }

  get now(): number {
    return this.#now;
  }

  // ---------------------------------------------------------------- looking

  kindOf(path: string): DiskEntryKind | undefined {
    return this.#find(path)?.node.kind;
  }

  /** undefined if there is no file. */
  file(path: string): FileOnDisk | undefined {
    const node = this.#find(path)?.node;
    return node?.kind === 'file' ? node : undefined;
  }

  /** The names in a folder, as they are written. Empty if there is none. */
  list(path: string): readonly string[] {
    const node = this.#find(path)?.node;
    return node?.kind === 'folder' ? [...node.entries.values()].map(({ name }) => name) : [];
  }

  /** The paths of all files below a folder, as they are written, in order. */
  filesBelow(path: string): readonly string[] {
    return this.list(path)
      .flatMap((name) => {
        const inside = `${path}/${name}`;
        return this.kindOf(inside) === 'folder' ? this.filesBelow(inside) : [inside];
      })
      .sort();
  }

  text(path: string): string | undefined {
    const file = this.file(path);
    return file && Buffer.from(file.content).toString('utf8');
  }

  // ------------------------------------------------- what programs and people do

  /** Writes into the file that is there, or makes one, with the folders above it. */
  write(path: string, content: string | Uint8Array, isBeingWritten = false): void {
    const old = this.file(path);
    this.#put(path, {
      kind: 'file',
      content: typeof content === 'string' ? Buffer.from(content) : content,
      modified: this.#now,
      fileId: old?.fileId ?? this.#newId(),
      line: old?.line ?? { number: ++this.#lastLine },
      isBeingWritten,
      isReadable: true,
    });
  }

  /** As whoever copies a file with the time of its last change. */
  setModified(path: string, modified: number): void {
    this.#put(path, { ...this.#need(path), modified });
  }

  /** Nobody writes it any more. */
  finish(path: string): void {
    this.#put(path, { ...this.#need(path), modified: this.#now, isBeingWritten: false });
  }

  /** Another program holds the file, or lets go of it. Its name and its size can be seen anyway. */
  hold(path: string, isHeld: boolean): void {
    this.#put(path, { ...this.#need(path), isReadable: !isHeld });
  }

  /** As most programs save: a new file, which then takes the place of the old one. */
  saveSafely(path: string, content: string): void {
    this.#put(path, {
      kind: 'file',
      content: Buffer.from(content),
      modified: this.#now,
      fileId: this.#newId(),
      line: this.#need(path).line,
      isBeingWritten: false,
      isReadable: true,
    });
  }

  /** What the file calls its own goes along. A copy is as new as it is made, or keeps the time. */
  copy(from: string, to: string, keepsTime = false): void {
    const { content, modified, line } = this.#need(from);
    this.#put(to, {
      kind: 'file',
      content,
      modified: keepsTime ? modified : this.#now,
      fileId: this.#newId(),
      line: { number: ++this.#lastLine, copyOf: line },
      isBeingWritten: false,
      isReadable: true,
    });
  }

  /** A file or a folder. A file that lies there already is gone then. */
  rename(from: string, to: string): void {
    const moved = this.#find(from);
    if (!moved) throw systemError('ENOENT');
    const there = this.#find(to);
    const isFolder = there?.node.kind === 'folder' || moved.node.kind === 'folder';
    if (there && there !== moved && isFolder) throw systemError('ENOTEMPTY');
    this.#fail();
    this.#parentOf(from).entries.delete(this.#key(nameOf(from)));
    this.#put(to, moved.node, from);
  }

  /** A file, a link or a folder with everything in it. */
  remove(path: string): void {
    if (!this.#find(path)) throw systemError('ENOENT');
    this.#parentOf(path).entries.delete(this.#key(nameOf(path)));
    this.#changed(path);
  }

  /** With the folders above it. Nothing happens if it is there. */
  makeFolder(path: string): void {
    if (this.#find(path)) return;
    this.#put(path, { kind: 'folder', entries: new Map() });
  }

  makeLink(path: string): void {
    this.#put(path, { kind: 'link' });
  }

  // -------------------------------------------------------------- time and hints

  /** Lets time pass. Whoever waits for a moment in it is called. */
  wait(milliseconds: number): void {
    const end = this.#now + milliseconds;
    for (;;) {
      const next = this.#timers.filter(({ at }) => at <= end).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      this.#timers = this.#timers.filter((timer) => timer !== next);
      this.#now = Math.max(this.#now, next.at);
      next.run();
    }
    this.#now = end;
  }

  /** Calls after so many milliseconds. Gives a function that calls it off. */
  after(milliseconds: number, run: () => void): () => void {
    const timer = { at: this.#now + milliseconds, run };
    this.#timers.push(timer);
    return () => {
      this.#timers = this.#timers.filter((other) => other !== timer);
    };
  }

  /** Tells the path of everything that is made, changed or gone. */
  onChange(listener: (path: string) => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  // -------------------------------------------------------------------- inside

  #key(name: string): string {
    const sees = this.#options.seesCapitals ?? true;
    return sees ? name : name.normalize('NFC').toLowerCase();
  }

  #find(path: string): Entry | undefined {
    let entry: Entry | undefined = { name: '', node: this.#root };
    for (const name of partsOf(path)) {
      entry = entry?.node.kind === 'folder' ? entry.node.entries.get(this.#key(name)) : undefined;
    }
    return entry;
  }

  #need(path: string): FileNode {
    const node = this.#find(path)?.node;
    if (node?.kind !== 'file') throw systemError(node ? 'EISDIR' : 'ENOENT');
    return node;
  }

  #parentOf(path: string): FolderNode {
    const node = this.#find(folderOf(path))?.node;
    if (node?.kind !== 'folder') throw systemError(node ? 'ENOTDIR' : 'ENOENT');
    return node;
  }

  #put(path: string, node: DiskNode, from?: string): void {
    this.#fail();
    const above = folderOf(path);
    if (!this.#find(above)) this.makeFolder(above);
    const { entries } = this.#parentOf(path);
    const name = nameOf(path);
    const old = entries.get(this.#key(name));
    // A disk that does not see capitals keeps the name that was there first.
    const isNamedAnew = from !== undefined;
    entries.set(this.#key(name), { name: old && !isNamedAnew ? old.name : name, node });
    if (from !== undefined) this.#tell(from);
    this.#changed(path);
  }

  #changed(path: string): void {
    this.#tell(path);
    this.#now += this.#options.pace ?? 0;
  }

  /** Systems tell the names as they are written, whoever has called them otherwise. */
  #tell(path: string): void {
    let node: DiskNode | undefined = this.#root;
    const names = partsOf(path).map((name) => {
      const entry: Entry | undefined =
        node?.kind === 'folder' ? node.entries.get(this.#key(name)) : undefined;
      node = entry?.node;
      return entry?.name ?? name;
    });
    const written = `${path.startsWith('/') ? '/' : ''}${names.join('/')}`;
    for (const listener of this.#listeners) listener(written);
  }

  #fail(): void {
    if (this.trouble !== undefined) throw systemError(this.trouble);
  }

  #newId(): string {
    return String(++this.#lastId);
  }
}

const partsOf = (path: string): readonly string[] => path.split('/').filter((name) => name !== '');
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);
/** "" for what has nothing above it, such as "C:\\projects\\robot": one name for this disk. */
const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf('/')));

/** As the model names the content of a file. */
export const hashOfContent = (content: string | Uint8Array): string =>
  `sha256:${createHash('sha256').update(content).digest('hex')}`;
