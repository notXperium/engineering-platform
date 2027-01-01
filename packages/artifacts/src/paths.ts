// Paths of the project: "files/mechanical/case.step", with "/" between the names
// and in the normal form NFC, whatever the disk writes.

import { leadsThroughLeftOut } from './left-out.ts';
import { refuse } from './problems.ts';

/** All files of the user stand below this folder of the working copy. */
export const FILES = 'files';
/** The name of a copy until it is complete and has its own. */
export const UNFINISHED_COPY = '.platform-part';
/** The name of the mark for an empty file that keeps a place (moving.ts). */
export const PLACE_MARK = `.place${UNFINISHED_COPY}`;

export const normal = (name: string): string => name.normalize('NFC');
/** Equal for names that a disk which does not see capital letters takes for the same. */
export const folded = (path: string): string => normal(normal(path).toLowerCase());
export const isInside = (path: string, folder: string): boolean =>
  path === folder || path.startsWith(`${folder}/`);
/** "" for a path that has nothing above it. */
export const folderOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf('/')));
export const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

const LONGEST_NAME = 255;
/** Windows would take these for something else: a stream of another file, a device, another name. */
const notOnWindows = /[<>:"|?*\\]|[. ]$|^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;

function isPossible(name: string, system: typeof process.platform): boolean {
  if (name === '' || name === '.' || name === '..' || name.includes('\0')) return false;
  if (Buffer.byteLength(name) > LONGEST_NAME) return false;
  return system !== 'win32' || !notOnWindows.test(name);
}

/** Refuses what does not lead to something below "files". */
export function checkPath(path: string, system: typeof process.platform = process.platform): void {
  const [first, ...names] = path.split('/');
  if (first !== FILES || names.length === 0 || !names.every((name) => isPossible(name, system))) {
    refuse({ code: 'name-not-possible', path });
  }
}

/** Something new never gets a name that no reading would show. */
export function checkNewPath(path: string, isFolder: boolean): void {
  checkPath(path);
  if (leadsThroughLeftOut(path, isFolder)) refuse({ code: 'name-not-possible', path });
}

/** "case.step" becomes "case-2.step". */
export function withNumber(path: string, number: number): string {
  const name = nameOf(path);
  const dot = name.lastIndexOf('.');
  const end = dot > 0 ? dot : name.length;
  return `${folderOf(path)}/${name.slice(0, end)}-${String(number)}${name.slice(end)}`;
}
