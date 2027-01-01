// Files of which the user has said that they are not the one that is looked for
// (01-datenschema.md, section 10, "rejected"). What is rejected is the file, so
// it is followed from run to run, whatever it is called by then.

import { compareText } from '@platform/core/model';
import type { FoundFile, RejectedFile } from './files.ts';
import { groupBy, hasContent } from './groups.ts';

export const describeFile = (file: FoundFile): RejectedFile => ({
  path: file.path,
  ...(file.fileId !== undefined && { fileId: file.fileId }),
  ...(file.hash !== undefined && hasContent(file) && { hash: file.hash }),
});

/** Each of them once, in an order that does not depend on when they were rejected. */
export function joinRejected(files: readonly RejectedFile[]): readonly RejectedFile[] {
  const keyOf = ({ path = '', fileId = '', hash = '' }: RejectedFile) =>
    JSON.stringify([path, fileId, hash]);
  return [...new Map(files.map((file) => [keyOf(file), file]))]
    .sort(([a], [b]) => compareText(a, b))
    .map(([, file]) => file);
}

export interface FoundAgain {
  /** What the rejected files are called now. */
  readonly files: ReadonlySet<FoundFile>;
  /** The same for the next run. Those that are not there are still known. */
  readonly memory: readonly RejectedFile[];
}

/** Gives a function that finds rejected files among all that there are now. */
export function rejectedAmong(all: readonly FoundFile[]) {
  const byPath = groupBy(all, ({ path }) => path);
  const byId = groupBy(all, ({ fileId }) => fileId);
  const byHash = groupBy(all.filter(hasContent), ({ hash }) => hash);

  const find = ({ path, fileId, hash }: RejectedFile): readonly FoundFile[] => {
    // What lies at its path took its place when it was saved, if the file itself is not
    // elsewhere, and if what is there did not lie elsewhere before.
    const atPath = path === undefined ? [] : (byPath.get(path) ?? []);
    const here = atPath.filter(({ from }) => from === undefined);
    if (fileId !== undefined) return byId.get(fileId) ?? here;
    if (here.some((file) => file.hash === hash)) return here;
    // Without an identifier nobody can tell whether it was saved or renamed.
    return [...here, ...(hash === undefined ? [] : (byHash.get(hash) ?? []))];
  };

  return (rejected: readonly RejectedFile[] = []): FoundAgain => {
    const found = rejected.map((one) => ({ one, files: find(one) }));
    return {
      files: new Set(found.flatMap(({ files }) => files)),
      memory: joinRejected(
        found.flatMap(({ one: { fileId, hash }, files }) => {
          if (files.length > 0) return files.map((file) => ({ hash, ...describeFile(file) }));
          const isKnown = fileId !== undefined || hash !== undefined;
          return isKnown ? [{ fileId, hash }] : [];
        }),
      ),
    };
  };
}
