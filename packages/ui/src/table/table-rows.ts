// Which rows a table shows, in which order and in which groups. The library
// filters, sorts and groups; what a condition, an order and a group mean for
// each data type stands in "fields" (docs/design.md, 10.3 to 10.5).

import type { Id, ModelObject } from '@platform/core/model';
import { tableTexts, valueTexts } from '@platform/texts';
import {
  columnFilteringFeature,
  columnGroupingFeature,
  createFilteredRowModel,
  createGroupedRowModel,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type Row,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import { valueAt, type Field } from '../fields/field.ts';
import {
  chosenOf,
  compareSortValues,
  meets,
  sortValueOf,
  textOfValue,
  type Condition,
  type ObjectSource,
} from '../fields/value-text.ts';
import type { TableConfig } from './view-config.ts';

export type Line =
  | {
      readonly kind: 'group';
      readonly key: string;
      /** "Priority: Must" */
      readonly title: string;
      readonly count: number;
      readonly isOpen: boolean;
    }
  | { readonly kind: 'object'; readonly key: Id; readonly object: ModelObject };

export interface TableRowsOptions {
  readonly objects: readonly ModelObject[];
  readonly fields: readonly Field[];
  readonly config: TableConfig;
  /** What the user looks for in the columns that are shown. */
  readonly search: string;
  /** Keys of the groups that are closed. */
  readonly closed: ReadonlySet<string>;
  /** Where the titles of objects come from that a field leads to. */
  readonly source: ObjectSource;
}

const features = tableFeatures({
  columnFilteringFeature,
  rowSortingFeature,
  columnGroupingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  groupedRowModel: createGroupedRowModel(),
});
type Features = typeof features;
const noObjects: ObjectSource = { object: () => undefined };

/** Several values are one group: every object stands in the table once. */
export const groupKeyOf = (field: Field, object: ModelObject, source: ObjectSource): string =>
  `group ${groupValueOf(field, object, source)}`;

const groupValueOf = (field: Field, object: ModelObject, source: ObjectSource): string => {
  const value = valueAt(object, field.path) ?? field.default;
  if (value === undefined) return '';
  // Hidden objects cannot be told apart, so what differs only in them is one group.
  const ids = Array.isArray(value) ? (value as readonly unknown[]) : [value];
  const isReference = field.kind === 'object' || field.kind === 'objects';
  if (isReference && ids.some((id) => typeof id === 'string' && source.isHidden?.(id))) {
    return textOfValue(field, value, source);
  }
  if (field.kind === 'choices') return chosenOf(field, value).join(' ');
  return typeof value === 'string' ? value : JSON.stringify(value);
};

function columnOf(field: Field, graph: ObjectSource): ColumnDef<Features, ModelObject> {
  return {
    id: field.path,
    accessorFn: (object) => sortValueOf(field, object, graph),
    sortUndefined: 'last',
    sortFn: (a, b, id) =>
      compareSortValues(a.getValue<string | number>(id), b.getValue<string | number>(id)),
    filterFn: (row, _id, conditions: readonly Condition[]) =>
      conditions.every((condition) => meets(field, condition, row.original, graph)),
    getGroupingValue: (object) => groupValueOf(field, object, graph),
  };
}

export interface TableRows {
  readonly lines: readonly Line[];
  /** All objects that pass, also those in closed groups. */
  readonly shown: ReadonlySet<Id>;
}

export function useTableRows(options: TableRowsOptions): TableRows {
  const { objects, fields, config, search, closed } = options;
  // Only a reference shows something of another object. Without one, a change
  // elsewhere leaves the rows as they are.
  const needsGraph = fields.some(({ kind }) => kind === 'object' || kind === 'objects');
  const source = needsGraph ? options.source : noObjects;
  const columns = useMemo(() => fields.map((field) => columnOf(field, source)), [fields, source]);
  const found = useMemo(() => {
    const wanted = search.trim().toLocaleLowerCase('en');
    if (wanted === '') return objects;
    const visible = fields.filter(({ path }) => config.columns.some(({ field }) => field === path));
    return objects.filter((object) =>
      visible.some((field) =>
        textOfValue(field, valueAt(object, field.path), source)
          .toLocaleLowerCase('en')
          .includes(wanted),
      ),
    );
  }, [objects, fields, config.columns, search, source]);
  const state = useMemo(
    () => ({
      sorting: config.sort.map(({ field, dir }) => ({ id: field, desc: dir === 'desc' })),
      columnFilters: [...new Set(config.filter.map(({ field }) => field))].map((id) => ({
        id,
        value: config.filter.filter(({ field }) => field === id),
      })),
      grouping: config.group === undefined ? [] : [config.group],
    }),
    [config],
  );
  const table = useTable<Features, ModelObject>({
    features,
    columns,
    data: found,
    state,
    getRowId: ({ id }) => id,
  });
  const { rows } = table.getRowModel();

  return useMemo(() => {
    const groupField = fields.find(({ path }) => path === config.group);
    const isDescending = config.sort.some(
      ({ field, dir }) => field === config.group && dir === 'desc',
    );
    // Without any row, the groups say nothing; the table then says why it is empty.
    const lines =
      groupField && rows.length > 0
        ? groupedLines(rows, groupField, closed, isDescending, source)
        : rows.map(({ original }) => lineOf(original));
    const leaves = groupField ? rows.flatMap(({ subRows }) => subRows) : rows;
    return { lines, shown: new Set(leaves.map(({ original }) => original.id)) };
  }, [rows, fields, config, closed, source]);
}

const lineOf = (object: ModelObject): Line => ({ kind: 'object', key: object.id, object });

/** Groups in the order of the choices, empty ones as well; objects without a value at the end. */
function groupedLines(
  groups: readonly Row<Features, ModelObject>[],
  field: Field,
  closed: ReadonlySet<string>,
  isDescending: boolean,
  graph: ObjectSource,
): readonly Line[] {
  const found = new Map(groups.map((group) => [String(group.groupingValue), group.subRows]));
  const first = new Map([...found].map(([key, rows]) => [key, rows[0]?.original]));
  const isChoice = field.kind === 'choice' || field.kind === 'state' || field.kind === 'phase';
  const choices = isChoice ? field.options.map(({ value }) => value) : [];
  const others = [...found.keys()]
    .filter((key) => key !== '' && !choices.includes(key))
    .toSorted((a, b) => {
      const [one, two] = [first.get(a), first.get(b)].map(
        (object) => (object && sortValueOf(field, object, graph)) ?? '',
      );
      return compareSortValues(one ?? '', two ?? '');
    });
  const inOrder = [...choices, ...others];
  const keys = [...(isDescending ? inOrder.toReversed() : inOrder), ...(found.has('') ? [''] : [])];
  return keys.flatMap((key): Line[] => {
    const rows = found.get(key) ?? [];
    const isOpen = !closed.has(`group ${key}`);
    const object = first.get(key);
    const value = object ? (valueAt(object, field.path) ?? field.default) : key;
    const text = key === '' ? valueTexts.none : textOfValue(field, value, graph);
    return [
      {
        kind: 'group',
        key: `group ${key}`,
        title: tableTexts.groupTitle(field.name, text),
        count: rows.length,
        isOpen,
      },
      ...(isOpen ? rows.map(({ original }) => lineOf(original)) : []),
    ];
  });
}
