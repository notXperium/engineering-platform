// What the port tells of the files that were read: which of them nobody can tell
// apart by their paths, and where a file lay in the last run that was kept.

import { basename } from 'node:path';
import { compareText } from '@platform/core/model';
import type { FoundFile, FoundFiles } from '@platform/core/ports';
import type { FilesIndex, IndexedFile } from './files-index.ts';
import { FILES } from './names.ts';
import { folded, nameOf } from './paths.ts';
import type { Known, KnownFile } from './reading.ts';

export function foundFiles({ files, folders }: Known, index: FilesIndex): FoundFiles {
  const counts = new Map<string, number>();
  for (const { path } of files) counts.set(folded(path), (counts.get(folded(path)) ?? 0) + 1);
  const lastPathOf = cameFrom(files, index.files);
  return {
    files: files
      .map((file): FoundFile => {
        const { path, size, hash, fileId, first } = file;
        const from = lastPathOf(file);
        return {
          ...{ path, size, modified: inSeconds(file.mtimeNs), first },
          ...(hash !== undefined && { hash }),
          ...(fileId !== undefined && { fileId }),
          ...(from !== undefined && { from }),
          ...((counts.get(folded(path)) ?? 0) > 1 && { twin: true }),
        };
      })
      .sort((a, b) => compareText(a.path, b.path)),
    folders: [...new Set(folders.map(({ path }) => path))]
      .filter((path) => path !== FILES)
      .sort(compareText),
  };
}

/** What the index keeps of them. */
export const indexedFiles = (files: readonly KnownFile[]): ReadonlyMap<string, IndexedFile> =>
  new Map(
    files.map(({ path, place, first, size, mtimeNs, hash, fileId }) => {
      const onDisk = basename(place);
      const name = onDisk === nameOf(path) ? undefined : onDisk;
      return [path, { first, size, mtimeNs: String(mtimeNs), hash, fileId, name }];
    }),
  );

const LAST_MOMENT = 8_640_000_000_000;

/** "2026-12-27T10:15:00Z". A file can have any time, also one that no date can hold. */
function inSeconds(mtimeNs: bigint): string {
  const seconds = Number(mtimeNs / 1_000_000_000n);
  const shown = Math.min(LAST_MOMENT, Math.max(-LAST_MOMENT, seconds));
  return new Date(shown * 1000).toISOString().replace(/\.\d+Z$/, 'Z');
}

/**
 * Where a file lay in the last run that was kept, finished, if that was another path:
 * the one with the same identifier. Without identifiers it is the one with the same
 * content, if it has any and is gone from there, and was not what lay here.
 */
function cameFrom(files: readonly KnownFile[], before: FilesIndex['files']) {
  const finished = [...before].filter(([, { hash }]) => hash !== undefined);
  const byId = new Map(finished.map(([path, { fileId }]) => [fileId, path]));
  const now = new Map(files.map(({ path, hash }) => [path, hash]));
  const gone = new Map(
    finished
      .filter(([path, { size, hash }]) => size > 0 && now.get(path) !== hash)
      .map(([path, { hash }]) => [hash, path]),
  );
  return ({ path, hash, fileId }: KnownFile): string | undefined => {
    const here = before.get(path);
    if (fileId === undefined) return here?.hash === hash ? undefined : gone.get(hash);
    // A file can have two names. Then it lay here as well.
    return here?.hash !== undefined && here.fileId === fileId ? undefined : byId.get(fileId);
  };
}
