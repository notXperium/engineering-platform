// Where on the disk something lies that has a path of the project. The names there
// can have another normal form, and a disk can keep names apart that are the same
// for the application. So it is always the disk that says how a name is written.

import path from 'node:path';
import { unlessMissing, type Entry, type EntryKind, type FileDisk } from './disk.ts';
import { isLeftOut } from './left-out.ts';
import { FILES } from './names.ts';
import { checkPath, folded, folderOf, nameOf, normal } from './paths.ts';
import { refuse } from './problems.ts';

export interface Place {
  /** The path of the computer. */
  readonly place: string;
  readonly kind: EntryKind;
  /** The path of the project. */
  readonly path: string;
}

/** Where something new goes. */
export interface Target extends Omit<Place, 'kind'> {
  /** The folders on the way that are not there yet, the outer one first. */
  readonly missing: readonly string[];
}

/** What is in a folder, by the names as no disk tells them apart. */
type Names = ReadonlyMap<string, readonly Entry[]>;

/** What is known of the folders is kept, so there is one of these for each piece of work. */
export class Places {
  readonly #disk: FileDisk;
  readonly #root: string;
  readonly #lists = new Map<string, Promise<Names>>();

  constructor(disk: FileDisk, root: string) {
    this.#disk = disk;
    this.#root = root;
  }

  /** "files" itself. undefined if it is not there, or no folder. */
  async top(): Promise<Place | undefined> {
    const place = path.join(this.#root, FILES);
    const kind = (await unlessMissing(this.#disk.status(place)))?.kind;
    // Without the working copy, as when its drive is away, this fails: nobody must think that
    // all files are gone.
    if (kind === undefined) await this.#disk.status(this.#root);
    return kind === 'folder' ? { place, kind, path: FILES } : undefined;
  }

  /** A file or a folder that a reading shows. undefined if there is none. */
  async find(wanted: string): Promise<Place | undefined> {
    const [found, ...others] = await this.findAll(wanted);
    return others.length > 0 ? refuse({ code: 'twin', path: wanted }) : found;
  }

  /** More than one if the disk keeps names apart that are the same in the normal form. */
  async findAll(wanted: string): Promise<readonly Place[]> {
    const top = await this.top();
    let found = top ? [top] : [];
    for (const part of namesBelow(wanted)) {
      const inside: Place[] = [];
      for (const folder of found) {
        if (folder.kind === 'folder') inside.push(...(await this.#calledLike(folder, part)));
      }
      found = inside.filter(
        ({ path: one, kind }) =>
          nameOf(one) === part && kind !== 'other' && !isLeftOut(part, kind === 'folder'),
      );
    }
    return found;
  }

  async need(wanted: string): Promise<Place> {
    checkPath(wanted);
    return (await this.find(wanted)) ?? refuse({ code: 'not-found', path: wanted });
  }

  /**
   * The place for something new. A folder on the way that is there counts also if
   * its name has other capital letters, and gives its name to the path.
   */
  async targetAt(wanted: string): Promise<Target> {
    const names = namesBelow(wanted);
    const last = names.pop() ?? '';
    const top = await this.top();
    let above = { place: path.join(this.#root, FILES), path: FILES };
    const missing = top ? [] : [above.place];
    for (const name of names) {
      const there: readonly Place[] = missing.length > 0 ? [] : await this.#calledLike(above, name);
      const exact = there.filter((one) => nameOf(one.path) === name);
      const [found, ...others] = exact.length > 0 ? exact : there;
      const asked = wanted
        .split('/')
        .slice(0, above.path.split('/').length + 1)
        .join('/');
      if (others.length > 0) refuse({ code: 'twin', path: asked });
      if (found && found.kind !== 'folder') refuse({ code: 'target-exists', paths: [asked] });
      above = found ?? { place: path.join(above.place, name), path: `${above.path}/${name}` };
      if (!found) missing.push(above.place);
    }
    return { place: path.join(above.place, last), path: `${above.path}/${last}`, missing };
  }

  /** Everything that is in the way of something new: also links and what no reading shows. */
  async at({ place, path: wanted, missing }: Target): Promise<readonly Place[]> {
    if (missing.length > 0) return [];
    return this.#calledLike({ place: path.dirname(place), path: folderOf(wanted) }, nameOf(wanted));
  }

  async #calledLike(
    folder: Pick<Place, 'place' | 'path'>,
    name: string,
  ): Promise<readonly Place[]> {
    const entries = (await this.#list(folder.place)).get(folded(name)) ?? [];
    return entries.map((entry) => ({
      place: path.join(folder.place, entry.name),
      kind: entry.kind,
      path: `${folder.path}/${normal(entry.name)}`,
    }));
  }

  #list(folder: string): Promise<Names> {
    let list = this.#lists.get(folder);
    if (!list) {
      list = this.#disk.list(folder).then(byName);
      this.#lists.set(folder, list);
    }
    return list;
  }
}

function byName(entries: readonly Entry[]): Names {
  const names = new Map<string, Entry[]>();
  for (const entry of entries) {
    const same = names.get(folded(entry.name));
    if (same) same.push(entry);
    else names.set(folded(entry.name), [entry]);
  }
  return names;
}

/** The names of a path after "files". */
const namesBelow = (wanted: string): string[] => wanted.split('/').slice(1);
