// What the path of a file may look like (01-datenschema.md, section 7.9, rule 4).
// The rules are the same on every system, so a project from a Mac also works
// on Windows. Whether there is such a file is not known here.

/** All files of the user stand below this folder of the working copy. */
export const FILES_FOLDER = 'files';

/** In UTF-8. No system takes a longer name. */
const MAX_NAME_BYTES = 255;

export type PathFault =
  /** It does not start with "files/", or nothing follows. */
  | { readonly code: 'path-outside' }
  /** Not in the normal form NFC of Unicode. */
  | { readonly code: 'path-not-normal' }
  | { readonly code: 'path-empty-name' }
  /** "." or "..": a way to another folder, not a name. */
  | { readonly code: 'path-relative'; readonly name: string }
  | { readonly code: 'path-forbidden-character'; readonly name: string; readonly character: string }
  | { readonly code: 'path-space-at-edge'; readonly name: string }
  | { readonly code: 'path-dot-at-end'; readonly name: string }
  /** Windows keeps the name for a device, also with an ending. */
  | { readonly code: 'path-reserved-name'; readonly name: string }
  | { readonly code: 'path-name-too-long'; readonly name: string };

/** The first thing that is wrong with a path, or undefined if it can stay. */
export function pathFault(path: string): PathFault | undefined {
  const [folder, ...names] = path.split('/');
  if (folder !== FILES_FOLDER || names.length === 0 || names.join('') === '') {
    return { code: 'path-outside' };
  }
  if (path !== path.normalize('NFC')) return { code: 'path-not-normal' };
  for (const name of names) {
    const fault = nameFault(name);
    if (fault) return fault;
  }
  return undefined;
}

/** Windows allows none of these in a name. */
const isForbidden = (character: string): boolean =>
  '<>:"|?*\\'.includes(character) || character < ' ' || character === '\u007f';
const reserved = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;

function nameFault(name: string): PathFault | undefined {
  if (name === '') return { code: 'path-empty-name' };
  if (name === '.' || name === '..') return { code: 'path-relative', name };
  const character = [...name].find(isForbidden);
  if (character !== undefined) return { code: 'path-forbidden-character', name, character };
  // Every kind of space: the format has none at the edges of a title (section 12).
  if (name !== name.trim()) return { code: 'path-space-at-edge', name };
  if (name.endsWith('.')) return { code: 'path-dot-at-end', name };
  if (reserved.test(name)) return { code: 'path-reserved-name', name };
  if (utf8Length(name) > MAX_NAME_BYTES) return { code: 'path-name-too-long', name };
  return undefined;
}

function utf8Length(text: string): number {
  let bytes = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/** The last part of a path. It is the title of the file (section 7.9, rule 2). */
export function nameOfPath(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** Everything before the last part. */
export function folderOfPath(path: string): string {
  return path.slice(0, path.length - nameOfPath(path).length - 1);
}

/** What stands after the last period of the name, in small letters. ".pdf" has no ending. */
export function endingOfPath(path: string): string {
  const name = nameOfPath(path);
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}
