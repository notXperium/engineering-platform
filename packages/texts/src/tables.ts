// Texts of the tables, the structure tree and the fields for each data type
// (docs/design.md, sections 8.24, 10, 11.4, 13, 15.2 and 17).

import { typeTexts } from './object-types.ts';
import { refused } from './notices.ts';
import { quoted } from './text.ts';

const formsOf = (type: string): { readonly one: string; readonly other: string } => {
  const known: Readonly<Record<string, { readonly one: string; readonly other: string }>> =
    typeTexts;
  return (Object.hasOwn(known, type) ? known[type] : undefined) ?? typeTexts.object;
};

/** "New element": the button, the last row of the table and the menu. */
export const newText = (type: string): string => `New ${formsOf(type).one.toLowerCase()}`;

export const tableTexts = {
  // The bar above the table (10.4 to 10.6)
  views: 'Views',
  newView: 'New view',
  createView: 'Create view',
  rename: 'Rename',
  renameView: 'Rename view',
  deleteView: 'Delete view',
  deleteViewQuestion: 'Delete this view?',
  deleteViewText: (name: string) =>
    `The view ${quoted(name)} will be deleted. The objects it shows are not affected.`,
  viewName: 'Name',
  addFilter: 'Add filter',
  /** The button of the form when it changes a condition that is there. */
  changeFilter: 'Change filter',
  filter: 'Filter',
  field: 'Field',
  condition: 'Condition',
  value: 'Value',
  removeFilter: 'Remove filter',
  clearFilter: 'Clear filter',
  moreFilters: (count: number) => `+${String(count)}`,
  group: 'Group',
  columns: 'Columns',
  more: 'More',
  find: 'Find in this table',
  /** On the grip of a column in the list of columns, only read aloud */
  moveColumn: (name: string) => `Move ${name}`,
  /** On the edge of the head of a column, only read aloud */
  resizeColumn: (name: string) => `Resize ${name}`,

  // In the table
  /** "Priority: Must" */
  groupTitle: (field: string, value: string) => `${field}: ${value}`,
  moreValues: (count: number) => `+${String(count)}`,
  notPlaced: 'Not placed',
  clear: 'Clear',

  // Nothing to show (15.2)
  empty: (type: string) => `No ${formsOf(type).other.toLowerCase()} yet`,
  emptyHint: 'Type a title in the last row to add one.',
  noMatch: 'Nothing matches the filter',
  noMatchText: (type: string, conditions: number) =>
    `No ${formsOf(type).one.toLowerCase()} meets ${
      conditions === 1 ? 'the condition' : `all ${String(conditions)} conditions`
    }.`,
  notFound: 'Nothing found',
  notFoundText: (type: string, text: string) =>
    `No ${formsOf(type).one.toLowerCase()} contains ${quoted(text)} in the columns shown.`,
  created: (title: string) => `Created ${quoted(title)}.`,
  /** The title of a new object was refused after its row had gone. */
  notCreated: (type: string, reason: string) =>
    refused(`create the ${formsOf(type).one.toLowerCase()}`)(reason),
} as const;

/** What stands in and at a field, by its data type (11.4). */
export const valueTexts = {
  /** An empty value of a choice */
  none: 'None',
  total: 'Total',
  yes: 'Yes',
  no: 'No',
  unit: 'Unit',
  /**
   * "5,000" looks like the way thousands are shown, "5.000" like the way they
   * are written in German, but both signs count as the decimal point. `parts`
   * are the digits between them.
   */
  thousands: (
    sign: string,
    parts: readonly string[],
    mark: ',' | '.',
    canBeFraction: boolean,
  ): string => {
    const [whole = '', digits = ''] = parts;
    const isOneMark = parts.length === 2;
    const fraction = digits.replace(/0+$/, '');
    // With three digits it would look like thousands again; one zero more says the same.
    const other = `${whole}.${fraction.length === digits.length ? `${fraction}0` : fraction || '0'}`;
    const instead = isOneMark && canBeFraction ? ` or ${sign}${other}` : '';
    const reason =
      mark === ','
        ? ' A comma counts as a decimal point.'
        : isOneMark
          ? ` “${sign}${parts.join(mark)}” can be read both ways.`
          : '';
    return `Enter ${sign}${parts.join('')}${instead}.${reason}`;
  },
  /** An input was lost with its field, because its value was refused. `name`: of the object. */
  notChanged: (field: string, reason: string, name = '') =>
    refused(`change ${quoted(field)}${name === '' ? '' : ` of ${quoted(name)}`}`)(reason),
  notANumber: 'Enter a number.',
  /** "Choose priority" (17.4) */
  choose: (field: string) => `Choose ${field.toLowerCase()}`,
  noObjects: 'No matching objects. Only objects that this link allows are listed.',
  /** What is wrong with a value that stands in the file (11.3) */
  faulty: {
    string: 'This value is not text.',
    integer: 'This value is not a whole number.',
    number: 'This value is not a number.',
    boolean: 'This value is neither yes nor no.',
    date: 'This value is not a date.',
    datetime: 'This value is not a date.',
    list: 'This value is not a list of choices.',
    quantity: 'This value is not a number with a unit.',
    other: 'This value does not fit.',
  },
} as const;

/** Heads of narrow columns that are shorter than the name of the field (10.7). */
export const columnTexts: Readonly<Record<string, string>> = { 'props.quantity': 'Qty' };
