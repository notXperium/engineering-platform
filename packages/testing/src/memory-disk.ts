// A file system in memory. Unlike a simple one it knows what has reached the
// disk already and what a power failure would still take away.

import { createHash } from 'node:crypto';
import path from 'node:path';
import type { Disk, DiskEntry, FolderIdentity, SurveyedEntry } from '@platform/store';

interface FileNode {
  content: Uint8Array;
  /** What a power failure leaves of the content. */
  safeContent: Uint8Array;
  revision: number;
  /** The number of the last change to the content. A copy keeps it. */
  modified: number;
}

type Node = FileNode | 'folder';
type Tree = Map<string, Node>;

/** A name that was created, changed or removed and is not safe yet. */
interface NameChange {
  readonly folder: string;
  apply(tree: Tree): void;
}

/** In nanoseconds, like the times of a real disk: every change comes a millisecond later. */
const BETWEEN_CHANGES = 1_000_000;

export class MemoryDisk implements Disk {
  readonly #tree: Tree;
  /** What a power failure leaves. */
  #safeTree: Tree;
  #nameChanges: NameChange[] = [];
  #lastRevision: number;
  /** The last change to the names in a folder. Without an entry nothing has changed there. */
  readonly #folderTimes = new Map<string, number>();

  constructor(tree: Tree = new Map<string, Node>([[path.resolve('/'), 'folder']])) {
    this.#tree = tree;
    this.#safeTree = new Map(tree);
    const times = [...tree.values()].map((node) => (node === 'folder' ? 0 : node.modified));
    this.#lastRevision = Math.max(0, ...times);
  }

  read(file: string): Promise<Uint8Array | undefined> {
    return atOnce(() => {
      const node = this.#tree.get(file);
      if (node === 'folder') throw systemError('EISDIR');
      return node?.content.slice();
    });
  }

  stamp(file: string): Promise<string | undefined> {
    return atOnce(() => {
      const node = this.#tree.get(file);
      return node && node !== 'folder' ? String(node.revision) : undefined;
    });
  }

  list(folder: string): Promise<readonly DiskEntry[]> {
    return atOnce(() =>
      [...this.#tree]
        .filter(([name]) => path.dirname(name) === folder && name !== folder)
        .map(([name, node]) => ({ name: path.basename(name), isFolder: node === 'folder' })),
    );
  }

  /** There are no links on this disk. */
  readThroughLink(file: string): Promise<Uint8Array | undefined> {
    return this.read(file);
  }

  links(): Promise<readonly string[]> {
    return Promise.resolve([]);
  }

  isLink(): Promise<boolean> {
    return Promise.resolve(false);
  }

  survey(folder: string): Promise<readonly SurveyedEntry[] | undefined> {
    return atOnce(() => {
      if (this.#tree.get(folder) !== 'folder') return undefined;
      return [...this.#tree]
        .filter(([name]) => path.dirname(name) === folder && name !== folder)
        .map(([place, node]): SurveyedEntry => {
          const name = path.basename(place);
          const time = node === 'folder' ? (this.#folderTimes.get(place) ?? 0) : node.modified;
          const modified = String(time * BETWEEN_CHANGES);
          if (node === 'folder') return { name, kind: 'folder', size: 0, modified };
          return { name, kind: 'file', size: node.content.length, modified };
        });
    });
  }

  identify(folder: string): Promise<FolderIdentity | undefined> {
    const isFolder = this.#tree.get(folder) === 'folder';
    return Promise.resolve(isFolder ? { path: folder, number: folder } : undefined);
  }

  makeFolder(folder: string): Promise<boolean> {
    return atOnce(() => {
      if (this.#tree.has(folder)) return false;
      this.#change([path.dirname(folder)], (tree) => tree.set(folder, 'folder'));
      return true;
    });
  }

  write(file: string, content: Uint8Array): Promise<void> {
    return atOnce(() => {
      this.#write(file, content);
    });
  }

  #write(file: string, content: Uint8Array): void {
    const node = this.#tree.get(file);
    if (node === 'folder') throw systemError('EISDIR');
    const revision = ++this.#lastRevision;
    if (node) {
      node.content = content.slice();
      node.revision = revision;
      node.modified = revision;
      return;
    }
    const created = {
      content: content.slice(),
      safeContent: new Uint8Array(),
      revision,
      modified: revision,
    };
    this.#change([path.dirname(file)], (tree) => tree.set(file, created));
  }

  create(file: string, content: Uint8Array): Promise<boolean> {
    return atOnce(() => {
      if (this.#tree.has(file)) return false;
      this.#write(file, content);
      return true;
    });
  }

  copyFile(from: string, to: string): Promise<void> {
    return atOnce(() => {
      const node = this.#tree.get(from);
      if (!node) throw systemError('ENOENT');
      if (node === 'folder') throw systemError('EISDIR');
      if (this.#tree.has(to)) throw systemError('EEXIST');
      this.#write(to, node.content);
      const copied = this.#tree.get(to);
      if (!copied || copied === 'folder') return;
      copied.modified = node.modified;
      copied.safeContent = copied.content;
    });
  }

  rename(from: string, to: string): Promise<void> {
    return atOnce(() => {
      const node = this.#tree.get(from);
      const target = this.#tree.get(to);
      if (!node) throw systemError('ENOENT');
      if (node === 'folder' && target !== undefined) throw systemError('ENOTEMPTY');
      if (node !== 'folder' && target === 'folder') throw systemError('EISDIR');
      if (node !== 'folder') node.revision = ++this.#lastRevision;
      this.#change([path.dirname(from), path.dirname(to)], (tree) => {
        for (const [name, moved] of namesIn(tree, from)) {
          tree.delete(name);
          tree.set(to + name.slice(from.length), moved);
        }
        tree.set(to, node);
      });
    });
  }

  remove(target: string): Promise<void> {
    return atOnce(() => {
      if (!this.#tree.has(target)) return;
      this.#change([path.dirname(target)], (tree) => {
        for (const [name] of namesIn(tree, target)) tree.delete(name);
      });
    });
  }

  syncFile(file: string): Promise<void> {
    return atOnce(() => {
      const node = this.#tree.get(file);
      if (!node) throw systemError('ENOENT');
      if (node === 'folder') throw systemError('EISDIR');
      node.safeContent = node.content;
    });
  }

  syncFolder(folder: string): Promise<void> {
    return atOnce(() => {
      this.#requireFolder(folder);
      const isHere = (change: NameChange): boolean => change.folder === folder;
      for (const change of this.#nameChanges.filter(isHere)) change.apply(this.#safeTree);
      this.#nameChanges = this.#nameChanges.filter((change) => !isHere(change));
    });
  }

  /** Everything written so far is safe from a power failure. */
  syncAll(): void {
    for (const node of this.#tree.values()) {
      if (node !== 'folder') node.safeContent = node.content;
    }
    this.#safeTree = new Map(this.#tree);
    this.#nameChanges = [];
  }

  /** Another disk with the same folders and files, all of them safe. */
  copy(): MemoryDisk {
    return new MemoryDisk(remains(this.#tree, 1));
  }

  /** The same for two disks with the same folders and files. */
  get fingerprint(): string {
    const hash = createHash('sha256');
    for (const name of [...this.#tree.keys()].sort()) {
      const node = this.#tree.get(name);
      const content = node === 'folder' || !node ? new Uint8Array() : node.content;
      hash.update(JSON.stringify([name, node === 'folder', content.length])).update(content);
    }
    return hash.digest('hex');
  }

  /**
   * The states in which a power failure at this moment could leave the disk.
   * Of the names that are not safe any selection can have arrived, and of the
   * contents that are not safe nothing, a part or everything.
   */
  *afterPowerFailure(): Generator<MemoryDisk> {
    const changes = this.#nameChanges;
    for (const hasArrived of selections(changes.length)) {
      const tree = new Map(this.#safeTree);
      changes.forEach((change, index) => {
        if (hasArrived(index)) change.apply(tree);
      });
      const isAllSafe = [...tree.values()].every((node) => node === 'folder' || isSafe(node));
      for (const arrived of isAllSafe ? [1] : [0, 0.5, 1]) {
        yield new MemoryDisk(remains(tree, arrived));
      }
    }
  }

  #requireFolder(folder: string): void {
    const node = this.#tree.get(folder);
    if (node !== 'folder') throw systemError(node ? 'ENOTDIR' : 'ENOENT');
  }

  #change(folders: readonly string[], apply: (tree: Tree) => void): void {
    for (const folder of folders) this.#requireFolder(folder);
    apply(this.#tree);
    for (const folder of folders) this.#folderTimes.set(folder, ++this.#lastRevision);
    // A file that moves to another folder needs both of them to be forced.
    for (const folder of new Set(folders)) this.#nameChanges.push({ folder, apply });
  }
}

const ALL_SELECTIONS_UP_TO = 5;

/** All of them for a few changes. For many: none, the first ones, one alone, all but one. */
function selections(count: number): ((index: number) => boolean)[] {
  if (count <= ALL_SELECTIONS_UP_TO) {
    return Array.from({ length: 2 ** count }, (_, bits) => (index) => ((bits >> index) & 1) === 1);
  }
  const each = Array.from({ length: count }, (_, number) => number);
  return [
    () => false,
    ...each.map((number) => (index: number) => index <= number),
    ...each.map((number) => (index: number) => index === number),
    ...each.map((number) => (index: number) => index !== number),
  ];
}

/** Each step happens as a whole, and an error arrives the way it does from a real disk. */
function atOnce<T>(action: () => T): Promise<T> {
  return new Promise((resolve) => {
    resolve(action());
  });
}

function isSafe(node: FileNode): boolean {
  return node.safeContent === node.content;
}

/** The path itself and, if it is a folder, everything in it. */
function namesIn(tree: Tree, target: string): [string, Node][] {
  return [...tree].filter(([name]) => name === target || name.startsWith(target + path.sep));
}

function remains(tree: Tree, arrived: number): Tree {
  const isReachable = (name: string): boolean => {
    const above = path.dirname(name);
    return above === name || (tree.get(above) === 'folder' && isReachable(above));
  };
  const nodes = [...tree].filter(([name]) => isReachable(name));
  return new Map(
    nodes.map(([name, node]): [string, Node] => {
      if (node === 'folder') return [name, node];
      const part = node.content.slice(0, Math.floor(node.content.length * arrived));
      const content = isSafe(node) ? node.content : arrived === 0 ? node.safeContent : part;
      return [name, { content, safeContent: content, revision: 0, modified: node.modified }];
    }),
  );
}

/** An error like the ones of the real file system. */
export function systemError(code: string): Error {
  return Object.assign(new Error(code), { code });
}
