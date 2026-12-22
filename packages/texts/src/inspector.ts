// Texts of the inspector (docs/design.md, sections 8.9, 11, 15.3 and 17).

import { countOf, typeInText, typeTexts } from './object-types.ts';
import { quoted } from './text.ts';

export const inspectorTexts = {
  moreActions: 'More actions',
  properties: 'Properties',
  links: 'Links',

  // A field (11.3)
  /** "Add manufacturer": an empty value says what can be entered (17.4). */
  add: (field: string) => `Add ${field.toLowerCase()}`,
  /** Several objects are selected, and their values differ. */
  mixed: 'Mixed values',
  replace: 'Replace',
  clear: 'Clear',

  // Links (11.5)
  addLink: 'Add link',
  deleteLink: 'Delete link',
  noLinks: 'No links',
  showMore: (count: number) => `Show ${String(count)} more`,
  /** On the row of a link that has fields of its own, only read aloud: "ESP32 module: Port, Role" */
  linkFields: (name: string, fields: readonly string[]) => `${name}: ${fields.join(', ')}`,
  deletedLink: (name: string) => `Deleted the link to ${quoted(name)}.`,
  undo: 'Undo',
  /** Why the "Undo" of an older message does nothing. */
  newerChanges: 'There are newer changes. Undo them first.',

  // Notes (11.6)
  writeNote: 'Write a note',
  addNote: 'Add note',
  cancel: 'Cancel',

  // Several objects (11.6)
  /** "3 elements selected" */
  selected: (counted: string) => `${counted} selected`,
  /** A link is no object and has no type of its own to be counted by. */
  linkCount: (count: number) => `${String(count)} ${count === 1 ? 'link' : 'links'}`,
} as const;

/** What a rule of a module has found, below the title (section 13). */
export const stateTexts = { notPlaced: 'Not placed', incomplete: 'Incomplete' } as const;

/** Words that are offered where any text is allowed (17.4). */
export const suggestionTexts = {
  label: ['System', 'Subsystem', 'Assembly', 'Component', 'Firmware'],
  role: ['source', 'sink', 'controller', 'peripheral', 'host', 'device'],
} as const;

/** "Elements and functions": what can stand at the other end of a link. */
function typesIn(types: readonly string[]): string {
  const known: Readonly<Record<string, { readonly other: string }>> = typeTexts;
  const names = types.map((type) => (Object.hasOwn(known, type) ? known[type]?.other : undefined));
  const [first, second] = names;
  if (first === undefined || names.length > 2) return typeTexts.object.other;
  return second === undefined ? first : `${first} and ${second.toLowerCase()}`;
}

type Phrase = (own: string) => string;

/** What the other end of each link does or can be, seen from "this element". */
const phrases: Readonly<Record<string, { readonly out: Phrase; readonly in: Phrase }>> = {
  contains: {
    out: (own) => `that ${own} can contain`,
    in: (own) => `that can contain ${own}`,
  },
  realizes: {
    out: (own) => `that ${own} can realize`,
    in: (own) => `that can realize ${own}`,
  },
  connects: {
    out: (own) => `that ${own} can connect`,
    in: (own) => `that can connect ${own}`,
  },
  'runs-on': {
    out: (own) => `that ${own} can run on`,
    in: (own) => `that can run on ${own}`,
  },
  satisfies: {
    out: (own) => `that ${own} can satisfy`,
    in: (own) => `that can satisfy ${own}`,
  },
  'derives-from': {
    out: (own) => `that ${own} can be derived from`,
    in: (own) => `that can refine ${own}`,
  },
  'depends-on': {
    out: (own) => `that ${own} can depend on`,
    in: (own) => `that can require ${own}`,
  },
  'relates-to': {
    out: (own) => `that ${own} can relate to`,
    in: (own) => `that ${own} can relate to`,
  },
  concerns: {
    out: (own) => `that ${own} can be about`,
    in: (own) => `that can be about ${own}`,
  },
};

/**
 * What is looked for when a link is added (8.9): "Elements and functions that
 * can satisfy this requirement". `types` can stand at the other end; `own` is
 * the type of the object itself, `count` how many of them are selected.
 */
export function linkSearchText(
  relation: string,
  direction: 'out' | 'in',
  types: readonly string[],
  own: string,
  count = 1,
): string {
  const phrase = Object.hasOwn(phrases, relation) ? phrases[relation] : undefined;
  const self = count === 1 ? `this ${typeInText(own)}` : `these ${countOf(own, count)}`;
  return `${typesIn(types)} ${phrase ? phrase[direction](self) : 'that this link allows'}`;
}
