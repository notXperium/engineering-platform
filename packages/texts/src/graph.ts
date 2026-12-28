// Texts of the system graph and of deleting (docs/design.md, sections 9, 15 and
// 17). Names of actions that also stand in the menu come from "actions.ts".

import { countOf, typeInText, typeTexts } from './object-types.ts';
import { quoted } from './text.ts';

const some = (count: number, one: string, other: string) => (count === 1 ? one : other);

export const graphTexts = {
  layers: 'Layers',
  filter: 'Filter',
  clearFilter: 'Clear filter',
  disciplines: 'Disciplines',
  relations: 'Relations',
  more: 'More',

  find: 'Find in graph',
  /** "2 of 5" */
  match: (place: number, count: number) => `${String(place)} of ${String(count)}`,

  arrange: 'Arrange',
  arranging: 'Arranging…',
  notSaved: 'The new arrangement is not saved yet.',
  revert: 'Revert',
  keepArrangement: 'Keep arrangement',
  arrangingStopped:
    'Arranging took longer than 5 seconds and was stopped. Collapse some subsystems and try again.',

  zoom: (percent: number) => `${String(percent)} %`,
  zoomToSelection: 'Zoom to selection',

  views: 'Views',
  newView: 'New view',
  renameView: 'Rename',
  deleteView: 'Delete view',
  deleteViewTitle: 'Delete this view?',
  deleteViewText: (name: string) =>
    `The view ${quoted(name)} will be deleted. The objects it shows are not affected.`,

  collapse: 'Collapse',
  expand: 'Expand',
  expandBoth: 'Expand both',
  resize: 'Resize box',
  notPlaced: 'Not placed',
  quantity: (count: number) => `×${String(count)}`,

  onlyDevice: 'Only the device so far',
  onlyDeviceHint: 'Double-click the canvas to add the first element.',
  nothingMatches: 'Nothing matches the filter',
  nothingMatchesHint: 'No element meets the condition.',

  linksBetween: (count: number, from: string, to: string) =>
    `${String(count)} ${some(count, 'link', 'links')} between ${from} and ${to}`,
  /** The two ends of a link in a row. */
  ends: (from: string, to: string) => `${from} – ${to}`,
  /** Above the relations to choose from. */
  connect: (from: string, to: string) => `${from} to ${to}`,
  newInterface: 'New interface',
} as const;

/** The choice of an object to link to (section 8.9). */
export const pickerTexts = {
  /** `type`: what can be chosen; "object" if there is more than one type. */
  allowed: (type: string) => `${typesOf(type)} that this link allows`,
} as const;

function typesOf(type: string): string {
  const known: Readonly<Record<string, { readonly other: string }>> = typeTexts;
  return (Object.hasOwn(known, type) ? known[type] : undefined)?.other ?? typeTexts.object.other;
}

/** What deleting says before and after (section 15.3). */
export const deleteTexts = {
  title: (name: string) => `Delete ${quoted(name)}?`,
  titleMany: (type: string, count: number) => `Delete ${countOf(type, count)}?`,
  affects: 'This also affects:',
  childElements: (count: number) => some(count, 'child element', 'child elements'),
  links: (count: number) => some(count, 'link', 'links'),
  interfaces: (count: number) =>
    `${some(count, 'interface', 'interfaces')} that would have fewer than two ends`,
  withChildren: 'Delete the child elements too',
  withChildrenHint: (count: number) =>
    some(
      count,
      'The child element is deleted.',
      `All ${String(count)} child elements are deleted.`,
    ),
  keepChildren: 'Keep the child elements',
  keepChildrenHint: (count: number, parent: string) =>
    `${some(count, 'It moves', 'They move')} up one level, into ${quoted(parent)}.`,
  /** The deleted element has no parent that they could move to. */
  keepUnplacedHint: (count: number) =>
    `${some(count, 'It is', 'They are')} no longer placed in the structure.`,
  /** Several elements with different parents are deleted. */
  keepChildrenSomewhereHint: (count: number) =>
    `${some(count, 'It moves', 'They move')} up one level.`,
  undoHint: 'You can undo this with one step.',
  action: (type: string) => `Delete ${typeInText(type)}`,
  actionMany: (type: string, count: number) => `Delete ${countOf(type, count)}`,

  deleted: (name: string) => `Deleted ${quoted(name)}.`,
  deletedWithChildren: (name: string, count: number) =>
    `Deleted ${quoted(name)} and ${String(count)} ${some(count, 'child element', 'child elements')}.`,
  deletedMany: (type: string, count: number) => `Deleted ${countOf(type, count)}.`,
  /** Seen from one of its ends, in the inspector. */
  deletedLinkTo: (name: string) => `Deleted the link to ${quoted(name)}.`,
  deletedLinkBetween: (from: string, to: string) =>
    `Deleted the link between ${quoted(from)} and ${quoted(to)}.`,
  deletedLinks: (count: number) => `Deleted ${String(count)} links.`,
  undo: 'Undo',
  /** The reason why the "Undo" of an older message does nothing. */
  newerChanges: 'There are newer changes. Undo them first.',
} as const;
