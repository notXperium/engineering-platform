// The list of exceptions of 06-speicher.md, section 8: names that are never shown,
// copied or given to a file. Capital letters make no difference, because Windows
// and the Mac do not tell such names apart.

import { UNFINISHED_COPY } from './names.ts';

/** One for each line of the document that is about names below "files", but for that of the application. */
const patterns: readonly RegExp[] = [
  // The system
  /^\.ds_store$/,
  /^\.appledouble$/,
  /^\._/,
  /^\.spotlight-v100$/,
  /^\.fseventsd$/,
  /^\.trashes$/,
  /^thumbs\.db$/,
  /^ehthumbs\.db$/,
  /^desktop\.ini$/,
  // Office
  /^~\$/,
  /^\.~lock\..*#$/s,
  // KiCad
  /^~.*\.lck$/s,
  /\.kicad_prl$/,
  /^fp-info-cache$/,
  /-bak$/,
  /^_autosave-/,
  // FreeCAD
  /\.fcstd[0-9]$/,
  /\.fcstd[0-9][0-9]$/,
  /\.fcbak$/,
  // Editors
  /\.bak$/,
  /\.tmp$/,
  /\.swp$/,
  /~$/,
];
/** With a "/" at the end in the document: a file can have such a name. */
const folderPatterns: readonly RegExp[] = [/^\$recycle\.bin$/, /-backups$/, /^\.pio$/];

export function isLeftOut(name: string, isFolder: boolean): boolean {
  const small = name.toLowerCase();
  return (
    small.endsWith(UNFINISHED_COPY) ||
    patterns.some((one) => one.test(small)) ||
    (isFolder && folderPatterns.some((one) => one.test(small)))
  );
}

/** Whether one of the names on the way is on the list. The last one can be that of a file. */
export function leadsThroughLeftOut(path: string, isFolder: boolean): boolean {
  const names = path.split('/');
  return names.some((name, index) => isLeftOut(name, isFolder || index < names.length - 1));
}
