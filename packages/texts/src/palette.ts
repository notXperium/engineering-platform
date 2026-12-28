// Texts of the command palette, the search in it and the context menu of an
// object (docs/design.md, sections 8.10, 8.18, 8.19 and 17.6).

import { appName } from './app-name.ts';
import { typeTexts } from './object-types.ts';
import { quoted } from './text.ts';

export const paletteTexts = {
  /** Read aloud for the list */
  title: 'Commands',
  goTo: 'Go to',
  create: 'Create',
  commands: 'Commands',
  /** What the keys at the foot do */
  move: 'move',
  run: 'run',
  close: 'close',
  /** The name of the key, the same on every system */
  escape: 'Esc',
  open: 'open',
  showInGraph: 'show in graph',
  noResults: (text: string) =>
    `No results for ${quoted(text)}. The search covers keys, titles, descriptions and notes.`,
  /** An entry of a menu inside of a menu: "Theme: Dark" */
  inside: (menu: string, entry: string) => `${menu}: ${entry}`,
  /** On a Mac, the system names this entry of its menu. */
  quitOnMac: `Quit ${appName}`,
} as const;

/** The heading above the objects of a type that were found: "Elements". */
export function foundTitle(type: string): string {
  const known: Readonly<Record<string, { readonly other: string }>> = typeTexts;
  return (Object.hasOwn(known, type) ? known[type] : undefined)?.other ?? typeTexts.object.other;
}

export const objectMenuTexts = {
  open: 'Open',
  keyCopied: 'Key copied.',
  deriveRequirement: 'Derive requirement',
  /** The title of a new requirement until the user has overwritten it. */
  newRequirement: 'New requirement',
} as const;
