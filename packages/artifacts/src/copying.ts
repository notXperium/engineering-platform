// Bringing files into the project in two steps (06-speicher.md, section 8). First
// every copy is made completely and forced to the disk, under a name that no reading
// shows. Then all of them get their names, or none does.

import { createHash, randomUUID } from 'node:crypto';
import path from 'node:path';
import type {
  CopyControl,
  CopyRequest,
  FilesResult,
  NewFile,
  PreparedCopies,
} from '@platform/core/ports';
import { ifPossible, type FileDisk } from './disk.ts';
import {
  checkFree,
  claimName,
  giveBack,
  makeFolders,
  missingNow,
  removeEmpty,
  syncFolders,
} from './moving.ts';
import { UNFINISHED_COPY } from './names.ts';
import { checkNewPath, folded, withNumber } from './paths.ts';
import { Places, type Target } from './places.ts';
import { answer, naming, refuse } from './problems.ts';
import { named, PIECE } from './reading.ts';
import type { Source } from './selecting.ts';

export interface Copying {
  readonly disk: FileDisk;
  readonly root: string;
  /** The places of copies that have no names of their own yet, for everybody who reads. */
  readonly inWork: Set<string>;
  /** Refuses if the folder was closed in the meantime. */
  readonly checkOpen: () => void;
}

interface Copy {
  /** Where it is until it gets its name. */
  readonly helper: string;
  readonly target: Target;
  /** As the caller has given it, or with a number. */
  readonly wanted: string;
  readonly file: NewFile;
}

interface Goal {
  /** The number in the selection. */
  readonly file: number;
  readonly wanted: string;
  readonly target: Target;
}

export async function prepareCopies(
  copying: Copying,
  sourceOf: (file: number) => Source,
  requests: readonly CopyRequest[],
  control: CopyControl,
): Promise<PreparedCopies> {
  const { disk, root, inWork, checkOpen } = copying;
  const goals = await chooseGoals(new Places(disk, root), requests);
  const copies: Copy[] = [];
  const made: string[] = [];
  /** Helpers that are there; one can be unfinished and belong to no copy. */
  const helpers = new Set<string>();

  const discard = async (): Promise<void> => {
    for (const helper of helpers) {
      await ifPossible(() => disk.removeFile(helper));
      inWork.delete(helper);
    }
    helpers.clear();
    copies.length = 0;
    await removeEmpty(disk, made.splice(0));
  };
  const check = (): void => {
    checkOpen();
    if (control.isCancelled()) refuse({ code: 'cancelled' });
  };

  let bytes = 0;
  try {
    for (const [index, { wanted, file, target: before }] of goals.entries()) {
      check();
      const source = sourceOf(file);
      const target = await missingNow(disk, root, wanted, before);
      made.push(...(await makeFolders(disk, target)));
      const helper = path.join(path.dirname(target.place), `${randomUUID()}${UNFINISHED_COPY}`);
      helpers.add(helper);
      inWork.add(helper);
      const { size, hash } = await copyFile(disk, source, helper, (length) => {
        check();
        if (length > 0) control.onProgress({ files: index, bytes: bytes + length });
      });
      bytes += size;
      copies.push({ helper, target, wanted, file: { path: target.path, size, hash } });
      control.onProgress({ files: index + 1, bytes });
    }
    check();
  } catch (error) {
    await discard();
    throw error;
  }

  const places = new Places(disk, root);
  const inTheWay: string[] = [];
  for (const [index, { target }] of copies.entries()) {
    if (requests[index]?.ifTaken !== 'replace') continue;
    for (const { path: there } of await places.at(target)) inTheWay.push(there);
  }
  return {
    files: copies.map(({ file }) => file),
    inTheWay,
    place: (): Promise<FilesResult> =>
      answer(async () => {
        checkOpen();
        await placeAll(copying, copies);
        for (const helper of helpers) inWork.delete(helper);
        helpers.clear();
        copies.length = 0;
        made.length = 0;
      }),
    discard,
  };
}

/** Where each copy goes. Refuses if something lies there and nobody has said what then. */
async function chooseGoals(
  places: Places,
  requests: readonly CopyRequest[],
): Promise<readonly Goal[]> {
  const given = new Set<string>();
  const goals: Goal[] = [];
  const taken: string[] = [];
  for (const { file, to, ifTaken = 'refuse' } of requests) {
    checkNewPath(to, false);
    const isGiven = ({ path: one }: Target) => given.has(folded(one));
    const isThere = async (target: Target) => (await places.at(target)).length > 0;
    let goal: Goal = { file, wanted: to, target: await places.targetAt(to) };
    if (ifTaken === 'number') {
      for (let number = 2; isGiven(goal.target) || (await isThere(goal.target)); number++) {
        const wanted = withNumber(to, number);
        checkNewPath(wanted, false);
        goal = { file, wanted, target: await places.targetAt(wanted) };
      }
    } else if (isGiven(goal.target) || (ifTaken === 'refuse' && (await isThere(goal.target)))) {
      taken.push(to);
    }
    given.add(folded(goal.target.path));
    goals.push(goal);
  }
  if (taken.length > 0) refuse({ code: 'target-exists', paths: taken });
  return goals;
}

/** `onPiece` is called before every piece, with how much there is by then. */
async function copyFile(
  disk: FileDisk,
  source: Source,
  to: string,
  onPiece: (length: number) => void,
): Promise<Pick<NewFile, 'size' | 'hash'>> {
  const reader = await source.reading(() => disk.openToRead(source.place));
  try {
    const { mtimeNs } = await source.reading(() => reader.status());
    const writer = await disk.create(to);
    try {
      // Before the time is set: on Windows it changes that.
      await ifPossible(() => disk.copyOrigin(source.place, to));
      const hash = createHash('sha256');
      const piece = Buffer.allocUnsafe(PIECE);
      let size = 0;
      for (;;) {
        onPiece(size);
        const length = await source.reading(() => reader.read(piece, size));
        if (length === 0) break;
        const data = piece.subarray(0, length);
        hash.update(data);
        await writer.write(data);
        size += length;
      }
      // A file is as old as its content, whoever copies it.
      await ifPossible(() => writer.setTime(mtimeNs));
      await writer.sync();
      return { size, hash: named(hash.digest('hex')) };
    } finally {
      await writer.close();
    }
  } finally {
    await reader.close();
  }
}

async function placeAll({ disk, root }: Copying, copies: readonly Copy[]): Promise<void> {
  await checkFree(
    new Places(disk, root),
    copies.map(({ target, wanted, helper }) => ({
      // Its folder is there by now.
      target: { ...target, missing: [] },
      wanted,
      from: helper,
    })),
  );
  /** Those that have their names, and whether they have the one of the helper as well. */
  const placed: { readonly copy: Copy; readonly hasBoth: boolean }[] = [];
  try {
    for (const copy of copies) {
      const { helper, target, wanted } = copy;
      const hasBoth = await naming(wanted, () => claimName(disk, helper, target.place));
      placed.unshift({ copy, hasBoth });
    }
  } catch (error) {
    for (const { copy, hasBoth } of placed) {
      const { helper, target } = copy;
      await ifPossible(async () => {
        if (hasBoth) await giveBack(disk, helper, target.place);
        else await claimName(disk, target.place, helper);
      });
    }
    throw error;
  }
  for (const { copy, hasBoth } of placed) {
    // If that fails, no reading shows the second name, and the next start removes it.
    if (hasBoth) await ifPossible(() => disk.removeFile(copy.helper));
  }
  await syncFolders(
    disk,
    copies.map(({ target }) => target.place),
  );
}
