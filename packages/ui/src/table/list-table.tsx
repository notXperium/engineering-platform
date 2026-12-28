import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { classes } from '../components/classes.ts';
import { ContextMenu, type MenuItem } from '../components/menu.tsx';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { compareSortValues } from '../fields/value-text.ts';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { nextSort } from './table-head.tsx';
import type { SortConfig } from './view-config.ts';

export interface ListColumn<Item> {
  readonly id: string;
  /** The head. Without one, nothing can be sorted by this column. */
  readonly label?: string;
  /** Numbers and their head stand at the right (docs/design.md, 10.7). */
  readonly align?: 'start' | 'end';
  /** In pixels. Default: `size.table.column-width`; `rest` takes what is left over. */
  readonly width?: number | 'rest';
  readonly content: (item: Item) => ReactNode;
  /** What the column is sorted by; undefined for a cell without a value. */
  readonly sortBy?: (item: Item) => string | number | undefined;
  /** Shown only under the pointer and in the selected row, such as the actions of a project. */
  readonly onlyActive?: boolean;
}

export interface ListTableProps<Item> {
  /** Read aloud. */
  readonly label: string;
  readonly items: readonly Item[];
  readonly idOf: (item: Item) => string;
  readonly columns: readonly ListColumn<Item>[];
  /** The order at the start. Default: as the items come. */
  readonly sort?: { readonly column: string; readonly dir: 'asc' | 'desc' };
  /** Enter and a double click on a row. */
  readonly onOpen?: (item: Item) => void;
  /** The context menu of a row. */
  readonly menuFor?: (item: Item) => readonly MenuItem[];
  /** In the place of the rows, if there are none. */
  readonly empty?: ReactNode;
}

const ROW = tokens['size.table.row-height'];
const IN_HEAD = 'head';

/**
 * The table for a list whose cells cannot be edited and which has no saved
 * view, such as the projects (docs/design.md, 7.7 and 10). It knows nothing of
 * the model and needs no open project.
 */
export function ListTable<Item>(props: ListTableProps<Item>) {
  const { label, items, idOf, columns, onOpen, menuFor, empty } = props;
  const gridId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [sort, setSort] = useState<readonly SortConfig[]>(
    props.sort ? [{ field: props.sort.column, dir: props.sort.dir }] : [],
  );
  /** The selected row, and whether the cursor stands in the head above the rows. */
  const [chosen, setChosen] = useState<string>();
  const [headColumn, setHeadColumn] = useState<string>();
  const [hasKeys, setHasKeys] = useState(false);

  const shown = inOrder(items, columns, sort);
  const place = shown.findIndex((item) => idOf(item) === chosen);
  const active = shown[place];
  const sortable = columns.filter(({ sortBy }) => sortBy !== undefined).map(({ id }) => id);
  const turn = (column: string) => {
    if (sortable.includes(column)) setSort((now) => nextSort(now, column));
  };
  const goTo = (at: number) => {
    const target = shown[Math.max(0, Math.min(at, shown.length - 1))];
    if (!target) return;
    setHeadColumn(undefined);
    setChosen(idOf(target));
    document.getElementById(`${gridId}-${idOf(target)}`)?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Buttons in a row keep their own keys.
    if (event.target !== event.currentTarget) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    setHasKeys(true);
    const { key } = event;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[key];
    if (key === 'ArrowDown') goTo(headColumn === undefined ? place + 1 : 0);
    else if (key === 'ArrowUp') {
      if (place <= 0 && sortable.length > 0) setHeadColumn((now) => now ?? sortable[0]);
      else if (headColumn === undefined) goTo(place - 1);
    } else if (key === 'Home') goTo(0);
    else if (key === 'End') goTo(shown.length - 1);
    else if (step !== undefined && headColumn !== undefined) {
      setHeadColumn(sortable[sortable.indexOf(headColumn) + step] ?? headColumn);
    } else if (key === 'Enter' && headColumn !== undefined) turn(headColumn);
    else if (key === 'Enter' && active !== undefined && onOpen) onOpen(active);
    else return;
    event.preventDefault();
  };
  const itemAt = (event: MouseEvent): Item | undefined => {
    const { target } = event;
    if (!(target instanceof Element)) return undefined;
    const id = target.closest<HTMLElement>('[data-row]')?.dataset['row'];
    return shown.find((item) => idOf(item) === id);
  };
  const choose = (event: MouseEvent): Item | undefined => {
    const item = itemAt(event);
    if (item !== undefined) {
      setHeadColumn(undefined);
      setChosen(idOf(item));
    }
    return item;
  };

  const widths = columns.map(({ width = tokens['size.table.column-width'] }) =>
    width === 'rest' ? 'minmax(var(--size-table-column-width), 1fr)' : `${String(width)}px`,
  );
  const activeId =
    headColumn === undefined
      ? active === undefined
        ? undefined
        : `${gridId}-${idOf(active)}`
      : `${gridId}-${IN_HEAD}-${headColumn}`;
  const table = (
    <ScrollArea
      viewportRef={viewport}
      className={classes(
        'table',
        'table--list',
        hasKeys && 'table--keys',
        activeId === undefined && 'table--without-cursor',
      )}
      role="grid"
      tabIndex={0}
      aria-label={label}
      aria-readonly="true"
      aria-rowcount={shown.length + 1}
      aria-colcount={columns.length}
      aria-activedescendant={activeId}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        setHasKeys(false);
        choose(event);
      }}
      onDoubleClick={(event) => {
        // A button in the row has had its two clicks.
        if (event.target instanceof Element && event.target.closest('button')) return;
        const item = itemAt(event);
        if (item !== undefined) onOpen?.(item);
      }}
      onContextMenu={(event) => {
        // With the keys, the event comes from the table itself.
        const isAtRow = choose(event) !== undefined;
        const isByKeys = event.target === event.currentTarget && active !== undefined;
        if (!isAtRow && !isByKeys) event.preventDefault();
      }}
    >
      <div
        className="table__content"
        style={{ '--table-columns': widths.join(' ') } as CSSProperties}
      >
        <div className="table__head" role="row" aria-rowindex={1}>
          {columns.map(({ id, label: name, align, sortBy }) => {
            const dir = sort.find(({ field }) => field === id)?.dir;
            return (
              <div
                key={id}
                id={`${gridId}-${IN_HEAD}-${id}`}
                role="columnheader"
                aria-sort={dir && (dir === 'asc' ? 'ascending' : 'descending')}
                className={classes(
                  'table__cell',
                  align === 'end' && 'table__cell--number',
                  dir !== undefined && 'table__cell--sorted',
                  headColumn === id && 'table__cell--focus',
                )}
                onClick={
                  sortBy &&
                  (() => {
                    turn(id);
                  })
                }
              >
                {name !== undefined && <Shortened text={name} />}
                {dir !== undefined && <Icon name={dir === 'asc' ? 'sort-up' : 'sort-down'} />}
              </div>
            );
          })}
        </div>
        <div className="table__rows" role="rowgroup" style={{ height: shown.length * ROW }}>
          {shown.map((item, index) => {
            const id = idOf(item);
            const isActive = id === chosen;
            return (
              <div
                key={id}
                id={`${gridId}-${id}`}
                role="row"
                aria-rowindex={index + 2}
                aria-selected={isActive}
                data-row={id}
                className={classes(
                  'table__row',
                  isActive && 'table__row--selected',
                  isActive && headColumn === undefined && 'table__row--focus',
                )}
                style={{ top: index * ROW }}
              >
                {columns.map((column) => (
                  <div
                    key={column.id}
                    role="gridcell"
                    className={classes(
                      'table__cell',
                      column.align === 'end' && 'table__cell--number',
                      column.onlyActive && 'table__cell--only-active',
                    )}
                  >
                    {column.content(item)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        {shown.length === 0 && empty !== undefined && <div className="table__empty">{empty}</div>}
      </div>
    </ScrollArea>
  );
  if (!menuFor) return table;
  return <ContextMenu items={active === undefined ? [] : menuFor(active)}>{table}</ContextMenu>;
}

/** Cells without a value stand at the end in both directions, as in every table. */
function inOrder<Item>(
  items: readonly Item[],
  columns: readonly ListColumn<Item>[],
  sort: readonly SortConfig[],
): readonly Item[] {
  const [order] = sort;
  const sortBy = columns.find(({ id }) => id === order?.field)?.sortBy;
  if (!sortBy || !order) return items;
  return items.toSorted((a, b) => {
    const [one, two] = [sortBy(a), sortBy(b)];
    if (one === undefined || two === undefined) {
      return Number(one === undefined) - Number(two === undefined);
    }
    return compareSortValues(one, two) * (order.dir === 'asc' ? 1 : -1);
  });
}
