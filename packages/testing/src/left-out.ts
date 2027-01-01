// The list of exceptions of 06-speicher.md, section 8, for the stand-in of the
// files: names that are never shown, added or copied. The package for the real
// disk has its own; "files-contract.ts" holds both against the document.

const patterns: readonly RegExp[] = [
  /^\.ds_store$/,
  /^\.appledouble$/,
  /^\._/,
  /^\.spotlight-v100$/,
  /^\.fseventsd$/,
  /^\.trashes$/,
  /^(?:eh)?thumbs\.db$/,
  /^desktop\.ini$/,
  /^~\$/,
  /^\.~lock\..*#$/,
  /^~.*\.lck$/,
  /\.kicad_prl$/,
  /^fp-info-cache$/,
  /-bak$/,
  /^_autosave-/,
  /\.fcstd[0-9][0-9]?$/,
  /\.fcbak$/,
  /\.(?:bak|tmp|swp|platform-part)$/,
  /~$/,
];
/** With a "/" at the end in the document. */
const folderPatterns: readonly RegExp[] = [/^\$recycle\.bin$/, /-backups$/, /^\.pio$/];

export function isLeftOut(name: string, isFolder: boolean): boolean {
  const small = name.toLowerCase();
  return (isFolder ? [...patterns, ...folderPatterns] : patterns).some((one) => one.test(small));
}
