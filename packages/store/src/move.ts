// Brings all projects to another folder (06-speicher.md, section 1): copies
// everything, checks the copy, and only then changes the setting that says
// where the projects are. Whatever stops the work, exactly one of the two
// places counts, and it is complete. Nothing is removed here: the result names
// what the caller has to put into the trash.

import path from 'node:path';
import type { MoveControl, MoveProblem, MoveResult } from '@platform/core/ports';
import { UNFINISHED } from './backups.ts';
import { systemCode, type Disk, type SurveyedEntry } from './disk.ts';
import type { ProjectFormat } from './format.ts';
import { isLocked, LOCK_FILE, takeLock, type LockContext } from './lock.ts';
import { LOCAL_FOLDER, MODEL_FOLDER } from './model-files.ts';
import { failureProblem, ifPossible } from './problems.ts';
import { findProjects, type ProjectFolders } from './projects.ts';
import { writeProjectsFolder } from './settings.ts';
import { forEachTogether } from './together.ts';

export interface MoveContext {
  readonly lockContext: LockContext;
  readonly format: ProjectFormat;
  readonly dataFolder: string;
  /** Where the projects are if the user has chosen no other folder. */
  readonly usualFolder: string;
  /** Where they are now, as the settings say it at this moment. */
  readonly findFolders: () => Promise<ProjectFolders>;
}

/** A file, a folder or a link below the folder of the projects. */
interface Item extends Omit<SurveyedEntry, 'name'> {
  /** The names on the way to it, from the folder of the projects on. */
  readonly names: readonly string[];
}

type Reason = Exclude<MoveProblem['code'], 'disk-failed' | 'unexpected'>;

/** Ends the work from any depth. */
class Stopped extends Error {
  readonly problem: MoveProblem;

  constructor(code: Reason) {
    super(code);
    this.problem = { code };
  }
}

function stop(code: Reason): never {
  throw new Stopped(code);
}

/** So many files at the same time. Node does no more than four; one is left for everybody else. */
const TOGETHER = 3;

/** Systems put these into folders without being asked, and nobody sees them. */
const leftBySystem = /^(\.ds_store|\.localized|desktop\.ini|(eh)?thumbs\.db)$/i;
/** On drives of other systems, macOS keeps what it knows about a file in a second one. */
const besideAnother = /^\._/;

export async function moveProjects(
  context: MoveContext,
  target: string,
  control: MoveControl,
): Promise<MoveResult> {
  const begun = new Set<string>();
  try {
    return { ok: true, forTrash: await move(context, target, control, begun) };
  } catch (error) {
    const problem = error instanceof Stopped ? error.problem : failureProblem(error);
    return { ok: false, problem, forTrash: await thoseThere(context, target, begun) };
  }
}

/** Some drives of a Mac write letters with accents in two parts. */
function plain(name: string): string {
  return name.normalize('NFC');
}

/** A file whose copy has failed can be there in part or not at all. */
async function thoseThere(
  { lockContext: { disk } }: MoveContext,
  target: string,
  begun: ReadonlySet<string>,
): Promise<readonly string[]> {
  const named = [...begun].sort();
  if (named.length === 0) return named;
  const entries = await ifPossible(() => disk.survey(target));
  // Without an answer all of them are named: nothing else is in the way of another try.
  if (!entries) return named;
  const there = new Set(entries.map(({ name }) => plain(name)));
  return named.filter((place) => there.has(plain(path.basename(place))));
}

async function move(
  context: MoveContext,
  target: string,
  control: MoveControl,
  begun: Set<string>,
): Promise<readonly string[]> {
  const { disk } = context.lockContext;
  const { usualFolder } = context;
  const folders = await context.findFolders();
  const from = folders.projects;
  const wasThere = (await disk.identify(from)) !== undefined;
  // The usual folder comes with the first project.
  if (!wasThere && from !== usualFolder) stop('projects-folder-missing');
  const look = async (): Promise<readonly Item[]> =>
    wasThere || (await disk.identify(from)) ? survey(disk, from, 'projects-changed') : [];
  if (!path.isAbsolute(target)) stop('folder-not-usable');
  const to = path.resolve(target);
  await requireApart(context, from, to);
  await requireEmpty(disk, to);

  const release = await lockAll(context, folders);
  try {
    const madeIn = await requireWritable(disk, to, begun);
    const items = await look();
    await copy(disk, { from, to, items, control, begun });
    await check(disk, { from, to, items, control, look });
    if (control.isCancelled()) stop('cancelled');
    const isNameSafe = await forceFoldersAbove(disk, to, madeIn);
    const isSettingSafe = await letCount(context, to, begun);
    const old = new Set(items.map(({ names }) => path.join(from, names[0] ?? '')));
    // If a power failure could still take the new folder or the setting, the old ones have to stay.
    return isNameSafe && isSettingSafe ? [...old].sort() : [];
  } finally {
    await release();
  }
}

// Before anything is written

/** The folder with links resolved, also if it is not there yet, and all those above it. */
async function wayTo(disk: Disk, folder: string): Promise<readonly string[]> {
  const above = path.dirname(folder);
  const found = await disk.identify(folder);
  if (found) return foldersAbove(found.path);
  if (above === folder) return [folder];
  const [nearest = above, ...others] = await wayTo(disk, above);
  return [path.join(nearest, path.basename(folder)), nearest, ...others];
}

function foldersAbove(folder: string): readonly string[] {
  const above = path.dirname(folder);
  return above === folder ? [folder] : [folder, ...foldersAbove(above)];
}

/** Also if it is the same folder. Two ways to write a path can mean the same folder. */
async function liesIn(disk: Disk, inner: string, outer: string): Promise<boolean> {
  const [realOuter] = await wayTo(disk, outer);
  const number = (await disk.identify(outer))?.number;
  for (const folder of await wayTo(disk, inner)) {
    if (folder === realOuter) return true;
    if (number !== undefined && (await disk.identify(folder))?.number === number) return true;
  }
  return false;
}

async function requireApart(context: MoveContext, from: string, to: string): Promise<void> {
  const { disk } = context.lockContext;
  const { dataFolder, usualFolder } = context;
  if ((await liesIn(disk, to, from)) || (await liesIn(disk, from, to))) stop('folder-overlaps');
  // The way back to the usual folder is open. Everything beside it belongs to the application.
  if (to !== usualFolder && (await liesIn(disk, to, dataFolder))) stop('folder-overlaps');
}

async function requireEmpty(disk: Disk, folder: string): Promise<void> {
  const entries = (await disk.survey(folder)) ?? [];
  if (!entries.every(isLeftBySystem)) stop('folder-not-empty');
}

function isLeftBySystem({ name, kind }: SurveyedEntry): boolean {
  return kind === 'file' && leftBySystem.test(name);
}

/** Makes a folder and those above it. Gives the folders in which it had to make one. */
async function makeMissing(disk: Disk, folder: string): Promise<readonly string[]> {
  const above = path.dirname(folder);
  let madeIn: readonly string[] = [];
  let isNew: boolean;
  try {
    isNew = await disk.makeFolder(folder);
  } catch (error) {
    if (systemCode(error) !== 'ENOENT' || above === folder) throw error;
    madeIn = await makeMissing(disk, above);
    isNew = await disk.makeFolder(folder);
  }
  return isNew ? [...madeIn, above] : madeIn;
}

/**
 * Makes the folder if it is not there, and tries it out. Gives the folders in
 * which a new name stands. They are forced to the disk before the folder counts.
 */
async function requireWritable(
  disk: Disk,
  folder: string,
  begun: Set<string>,
): Promise<readonly string[]> {
  const trial = path.join(folder, `${UNFINISHED}trial`);
  try {
    const madeIn = await makeMissing(disk, folder);
    if (!(await disk.create(trial, new Uint8Array()))) stop('folder-not-empty');
    begun.add(trial);
    await disk.remove(trial);
    begun.delete(trial);
    return madeIn;
  } catch (error) {
    if (systemCode(error) === undefined) throw error;
    return stop('folder-not-usable');
  }
}

/**
 * Keeps everybody from opening a project until the new folder counts. Gives the
 * function that lets go of them.
 */
async function lockAll(
  { lockContext, format }: MoveContext,
  folders: ProjectFolders,
): Promise<() => Promise<void>> {
  const { disk } = lockContext;
  const localIn = (folder: string): string => path.join(folder, MODEL_FOLDER, LOCAL_FOLDER);
  const letGo: (() => Promise<void>)[] = [];
  const release = async (): Promise<void> => {
    for (const action of letGo) await ifPossible(action);
  };
  try {
    // A project this version cannot open can be open in another one, or just be created.
    for (const { name } of (await disk.survey(folders.projects)) ?? []) {
      const folder = path.join(folders.projects, name);
      if (await isLocked(lockContext, localIn(folder))) stop('project-open');
    }
    for (const { folder, problem } of await findProjects(disk, folders, format)) {
      // Nothing is written into a project that cannot be opened.
      if (problem) continue;
      const lock = await takeLock(lockContext, localIn(folder));
      if (!lock) stop('project-open');
      letGo.push(() => lock.release(localIn(folder)));
    }
  } catch (error) {
    await release();
    throw error;
  }
  return release;
}

// Copying

/**
 * Everything in the folder of the projects, each folder before what is in it.
 * A folder that is gone is never taken for an empty one: its drive can be away.
 */
async function survey(disk: Disk, root: string, whenGone: Reason): Promise<readonly Item[]> {
  const items: Item[] = [];
  const visit = async (above: readonly string[]): Promise<void> => {
    const entries = (await disk.survey(path.join(root, ...above))) ?? stop(whenGone);
    for (const { name, ...entry } of entries) {
      const names = [...above, name];
      if (isLock(names) || (above.length === 0 && isLeftBySystem({ name, ...entry }))) continue;
      items.push({ names, ...entry });
      if (entry.kind === 'folder') await visit(names);
    }
  };
  await visit([]);
  return items;
}

/** At this point nobody but this function has a project locked, and the copies are free. */
function isLock([, ...names]: readonly string[]): boolean {
  return names.join('/') === `${MODEL_FOLDER}/${LOCAL_FOLDER}/${LOCK_FILE}`;
}

interface Work {
  readonly from: string;
  readonly to: string;
  readonly items: readonly Item[];
  readonly control: MoveControl;
}

async function copy(disk: Disk, work: Work & { readonly begun: Set<string> }): Promise<void> {
  const { from, to, items, control, begun } = work;
  const folders = items.filter(({ kind }) => kind === 'folder');
  const others = items.filter(({ kind }) => kind !== 'folder');
  const totalFiles = others.length;
  const totalBytes = others.reduce((sum, { size }) => sum + size, 0);
  let [files, bytes] = [0, 0];
  const tell = (): void => {
    control.onProgress({ files, bytes, totalFiles, totalBytes });
  };

  tell();
  for (const { names } of folders) {
    if (control.isCancelled()) stop('cancelled');
    const folder = path.join(to, ...names);
    // Somebody else has just made it, and it is not for the trash.
    if (!(await disk.makeFolder(folder))) stop('folder-not-empty');
    if (names.length === 1) begun.add(folder);
  }
  await forEachTogether(others, TOGETHER, async ({ names, size }) => {
    if (control.isCancelled()) stop('cancelled');
    const place = path.join(to, ...names);
    try {
      if (names.length === 1) begun.add(place);
      await disk.copyFile(path.join(from, ...names), place);
    } catch (error) {
      if (systemCode(error) === 'EEXIST') begun.delete(place);
      throw error;
    }
    files += 1;
    bytes += size;
    tell();
  });
  await forEachTogether([[], ...folders.map(({ names }) => names)], TOGETHER, (names) =>
    disk.syncFolder(path.join(to, ...names)),
  );
}

// Checking

async function check(
  disk: Disk,
  work: Work & { readonly look: () => Promise<readonly Item[]> },
): Promise<void> {
  const { from, to, items, control, look } = work;
  let isComplete = areSame(items, await survey(disk, to, 'copy-incomplete'), describe);
  if (isComplete) {
    await forEachTogether(items.filter(isDataFile), TOGETHER, async ({ names }) => {
      if (control.isCancelled()) stop('cancelled');
      const original = await disk.read(path.join(from, ...names));
      const copied = await disk.read(path.join(to, ...names));
      if (!original || !copied || Buffer.compare(original, copied) !== 0) isComplete = false;
    });
  }
  // Last, because a file can change until then. It also explains why the copy differs.
  if (!areSame(items, await look(), describeWithTime)) stop('projects-changed');
  if (!isComplete) stop('copy-incomplete');
}

/** What the application itself has written. */
function isDataFile({ names, kind }: Item): boolean {
  return kind === 'file' && names[1] === MODEL_FOLDER;
}

function describe({ names, kind, size }: Item): string {
  return JSON.stringify([names.map(plain), kind, size]);
}

/** The time of a folder tells nothing: it also changes with files that are not compared. */
function describeWithTime(item: Item): string {
  return item.kind === 'folder' ? describe(item) : `${describe(item)} ${item.modified}`;
}

function areSame(
  some: readonly Item[],
  others: readonly Item[],
  text: (item: Item) => string,
): boolean {
  const listOf = (items: readonly Item[]): string[] =>
    items.filter(({ names }) => !isUnimportant(names.at(-1) ?? '')).map(text);
  const [a, b] = [listOf(some).sort(), listOf(others).sort()];
  return a.length === b.length && a.every((line, index) => line === b[index]);
}

/** These come and go while somebody only looks at a folder. They are copied all the same. */
function isUnimportant(name: string): boolean {
  return leftBySystem.test(name) || besideAnother.test(name);
}

// Letting the new folder count

/** What a system says about a folder that belongs to itself. */
const notAllowedCodes: ReadonlySet<string | undefined> = new Set(['EPERM', 'EACCES']);

/**
 * The user can have made the folder a moment ago, and its name need not be safe
 * yet. true once a power failure cannot take it away any more.
 */
async function forceFoldersAbove(
  disk: Disk,
  folder: string,
  madeIn: readonly string[],
): Promise<boolean> {
  const direct = path.dirname(folder);
  let isSafe = true;
  for (const above of foldersAbove(direct)) {
    try {
      await disk.syncFolder(above);
    } catch (error) {
      // Windows does not let most people force the topmost folder of a drive. Where no new name
      // is known to stand, that must not keep the old folders from the trash every time.
      const isHarmless =
        above !== direct && !madeIn.includes(above) && notAllowedCodes.has(systemCode(error));
      if (!isHarmless) isSafe = false;
    }
  }
  return isSafe;
}

/** Changes the setting. true once not even a power failure can bring the old one back. */
async function letCount(
  { lockContext: { disk }, dataFolder, usualFolder, findFolders }: MoveContext,
  to: string,
  begun: Set<string>,
): Promise<boolean> {
  try {
    await writeProjectsFolder(disk, dataFolder, to === usualFolder ? undefined : to);
  } catch (error) {
    // The file can have got its place all the same. What counts must never go to the trash.
    const counting = await ifPossible(findFolders);
    if (!counting) begun.clear();
    if (counting?.projects !== to) throw error;
  }
  const forced = await ifPossible(async () => {
    await disk.syncFolder(dataFolder);
    return true;
  });
  return forced ?? false;
}
