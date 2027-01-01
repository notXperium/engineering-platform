// Many files of a project, to measure their comparison with the model: always
// the same ones. What a file is called and where it lies is as mixed as in a
// real project; what is in it is only a hash.

import type { Id } from '@platform/core/model';
import type { FoundFile, RememberedFiles } from '@platform/core/ports';
import { fixedId } from './fixed-ports.ts';
import { hashOfContent } from './imaginary-disk.ts';

/** An artifact as the comparison wants to have it. */
export interface KnownSampleFile {
  readonly id: Id;
  readonly title: string;
  readonly path: string;
  readonly size: number;
  readonly hash: string;
}

export interface ManyFiles {
  readonly known: readonly KnownSampleFile[];
  readonly found: readonly FoundFile[];
  /** As after a run in which every file was where it belongs. */
  readonly memory: RememberedFiles;
}

const IN_A_FOLDER = 200;
const endings = ['step', 'kicad_sch', 'kicad_pcb', 'pdf', 'stl', 'png', 'md', 'csv', 'FCStd'];
const words = ['case', 'holder', 'mainboard', 'battery', 'lid', 'datasheet', 'plan', 'bracket'];

/** Every file lies where the model says, unchanged. One of fifty has an equal one. */
export function createManyFiles(count: number): ManyFiles {
  const known = Array.from({ length: count }, (_, index): KnownSampleFile => {
    const original = index % 50 === 49 ? index - 1 : index;
    const word = words[(index * 7) % words.length] ?? '';
    const ending = endings[(index * 5) % endings.length] ?? '';
    const title = `${word}-${String(index)}.${ending}`;
    return {
      id: fixedId(1 + ((index * 7919) % count)),
      title,
      path: `files/folder-${String(Math.floor(index / IN_A_FOLDER))}/${title}`,
      size: 1000 + ((original * 7907) % 90_000),
      hash: hashOfContent(`file ${String(original)}`),
    };
  });
  return {
    known,
    found: known.map(({ path, size, hash }, index) => ({
      path,
      size,
      hash,
      modified: '2026-12-27T10:15:00Z',
      fileId: String(4_301_000 + index),
      first: 1,
    })),
    memory: {
      scan: 1,
      artifacts: Object.fromEntries(
        known.map(({ id }, index) => [id, { seen: 1, fileId: String(4_301_000 + index) }]),
      ),
      rejected: {},
    },
  };
}

/** Moves every file for which `to` gives another path. */
export function withMoved(
  files: ManyFiles,
  to: (path: string, index: number) => string,
): ManyFiles {
  return {
    ...files,
    found: files.found.map((file, index) => {
      const path = to(file.path, index);
      return path === file.path ? file : { ...file, path, first: files.memory.scan + 1 };
    }),
  };
}

/**
 * So many files were saved as new files, and as many new ones with the same
 * endings came to the same folders: every one of the saved ones is asked about.
 */
export function withSavedAndNew(files: ManyFiles, count: number): ManyFiles {
  const first = files.memory.scan + 1;
  return {
    ...files,
    found: files.found.flatMap((file, index) => {
      if (index >= count) return [file];
      const saved = {
        ...file,
        hash: hashOfContent(`saved ${String(index)}`),
        fileId: `s${String(index)}`,
      };
      const path = file.path.replace(/\.[^.]+$/, '-new$&');
      const added = {
        ...file,
        path,
        hash: hashOfContent(path),
        fileId: `n${String(index)}`,
        first,
      };
      return [saved, added];
    }),
  };
}
