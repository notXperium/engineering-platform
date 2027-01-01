// What the user has chosen or dropped. The caller gets numbers and names; the
// places on the computer stay here.

import path from 'node:path';
import { compareText } from '@platform/core/model';
import type { SelectedFile, Selection } from '@platform/core/ports';
import { isMissing, systemCode, type FileDisk } from './disk.ts';
import { isLeftOut } from './left-out.ts';
import { normal } from './paths.ts';
import { refuse } from './problems.ts';
import { forEachTogether } from './together.ts';

export interface Source {
  readonly place: string;
  /** Carries out what reads the file, and names the file if that fails. */
  reading<T>(action: () => Promise<T>): Promise<T>;
}

/** So many files are opened at the same time, to find out whether they can be read. */
const TOGETHER = 16;

export class Selections {
  readonly #disk: FileDisk;
  /** Where the files of each selection lie, by their numbers. */
  readonly #places = new WeakMap<Selection, readonly string[]>();

  constructor(disk: FileDisk) {
    this.#disk = disk;
  }

  async select(sources: readonly string[]): Promise<Selection> {
    const found: { readonly place: string; readonly name: string }[] = [];
    const closed = new Set<string>();
    let skipped = 0;
    const look = async (place: string, name: string): Promise<'folder' | undefined> => {
      let kind;
      try {
        ({ kind } = await this.#disk.status(place));
      } catch (error) {
        if (systemCode(error) === undefined) throw error;
        closed.add(place);
        found.push({ place, name });
        return undefined;
      }
      if (kind === 'other' || isLeftOut(path.basename(place), kind === 'folder')) {
        skipped += 1;
        return undefined;
      }
      if (kind === 'file') {
        found.push({ place, name });
        return undefined;
      }
      try {
        const entries = [...(await this.#disk.list(place))];
        entries.sort((a, b) => compareText(a.name, b.name));
        for (const entry of entries) {
          await look(path.join(place, entry.name), `${name}/${normal(entry.name)}`);
        }
      } catch (error) {
        if (systemCode(error) === undefined) throw error;
        closed.add(place);
        found.push({ place, name });
      }
      return 'folder';
    };

    let last: 'folder' | undefined;
    for (const source of sources) last = await look(source, normal(path.basename(source)));

    const sizes = new Map<string, number>();
    await forEachTogether(new Set(found.map(({ place }) => place)), TOGETHER, async (place) => {
      const size = closed.has(place) ? undefined : await this.#sizeOf(place);
      if (size !== undefined) sizes.set(place, size);
    });
    const files: SelectedFile[] = [];
    const places: string[] = [];
    const notReadable: string[] = [];
    for (const { place, name } of found) {
      const size = sizes.get(place);
      if (size === undefined) notReadable.push(name);
      else files.push({ number: places.push(place) - 1, name, size });
    }
    const [only = '', ...others] = sources;
    const isFolder = last === 'folder' && others.length === 0;
    const selection = {
      files,
      skipped,
      notReadable,
      ...(isFolder && { folder: normal(path.basename(only)) }),
    };
    this.#places.set(selection, places);
    return selection;
  }

  /** undefined if it cannot be read. Only opening it tells that on every system. */
  async #sizeOf(place: string): Promise<number | undefined> {
    try {
      const reader = await this.#disk.openToRead(place);
      try {
        return (await reader.status()).size;
      } finally {
        await reader.close();
      }
    } catch (error) {
      if (systemCode(error) === undefined) throw error;
      return undefined;
    }
  }

  sourceOf(selection: Selection, number: number): Source {
    const name = selection.files.find((file) => file.number === number)?.name ?? '';
    const place = this.#places.get(selection)?.[number];
    if (place === undefined) return refuse({ code: 'source-missing', name });
    return {
      place,
      reading: async (action) => {
        try {
          return await action();
        } catch (error) {
          if (systemCode(error) === undefined) throw error;
          const code = isMissing(error) ? 'source-missing' : 'source-not-readable';
          return refuse({ code, name });
        }
      },
    };
  }
}
