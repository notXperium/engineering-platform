import { titleOf, type Id, type JsonValue, type ModelObject } from '@platform/core/model';
import { tableTexts, valueTexts } from '@platform/texts';
import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { classes } from '../components/classes.ts';
import { ScrollArea } from '../components/scroll-area.tsx';
import { patchOf, valueAt, type Field } from '../fields/field.ts';
import type { FieldEndedBy } from '../fields/field-input.tsx';
import { tagsWidth } from '../fields/tag-room.ts';
import { chosenOf, labelOf } from '../fields/value-text.ts';
import { useVisibleRows } from '../fields/visible-rows.ts';
import { useApp, useSelection, useSession, useSessionState } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { tokens } from '../tokens/values.ts';
import { objectArea } from '../window/reach.ts';
import { CursorTooltip } from './cursor-tooltip.tsx';
import { nextSort, TableHead, type ShownColumn } from './table-head.tsx';
import {
  GroupRow,
  NEW,
  NewRow,
  ObjectRow,
  type Editing,
  type EditingActions,
  type NewRowProps,
} from './table-row.tsx';
import type { Line } from './table-rows.ts';
import { widthOf, type ConfigChange, type TableConfig } from './view-config.ts';

/** Whether the object was made, and otherwise why its title was refused. */
export type Created =
  | { readonly ok: true; readonly id: Id }
  | { readonly ok: false; readonly sentence?: string | undefined };

/** What the bar above the table and the menu ask of it. */
export interface TableHandle {
  readonly focus: () => void;
  /** Puts the cursor into the title of a new object. */
  readonly create: () => void;
  /** Puts it into the title of the object that is selected. */
  readonly rename: () => void;
}

export interface TableGridProps {
  readonly ref?: Ref<TableHandle>;
  readonly type: string;
  /** Read aloud. */
  readonly label: string;
  readonly fields: readonly Field[];
  readonly config: TableConfig;
  readonly lines: readonly Line[];
  readonly onChange: (make: (now: TableConfig) => ConfigChange) => Promise<void>;
  readonly onToggle: (group: string, isOpen: boolean) => void;
  /** An object was selected elsewhere that lies in a closed group. */
  readonly onReveal: (id: Id) => void;
  readonly onCreate: (title: string) => Promise<Created>;
  /** In the place of the rows, if there are none. */
  readonly empty: ReactNode;
}

const ROW = tokens['size.table.row-height'];
const HEAD = tokens['size.table.header-height'];
/** How far one key press moves the edge of a column, as with the panels (7.8). */
const STEP = tokens['space.4'];
const IN_HEAD = 'head';

interface Cursor {
  /** Key of a line, or one of the two rows that are always there. */
  readonly row: string;
  readonly field: string;
  /** What was selected when the cursor came here. Another selection takes it along. */
  readonly selection: readonly Id[];
}

export function TableGrid(props: TableGridProps) {
  const { ref, type, label, fields, config, lines, empty } = props;
  const { onChange, onToggle, onReveal, onCreate } = props;
  const { system, messages } = useApp();
  const session = useSession();
  const selection = useSelection();
  const graph = useSessionState((state) => state.graph);
  const gridId = useId();
  const viewport = useRef<HTMLDivElement>(null);

  const [cursor, setCursor] = useState<Cursor>();
  const [editing, setEditing] = useState<Editing>();
  const [creating, setCreating] = useState<NewRowProps['creating']>();
  /** The width of a column while its edge is moved, and until the view has it. */
  const [draft, setDraft] = useState<{
    readonly field: string;
    readonly width: number;
    readonly isSent: boolean;
  }>();
  /** The ring appears only for whoever uses the keyboard (docs/design.md, 14.1). */
  const [hasKeys, setHasKeys] = useState(false);
  /** Where a range began that Shift extends. */
  const anchor = useRef<Id>(undefined);
  /** Where the cursor was, for when its row goes away. */
  const lastPlace = useRef(0);
  const isBusy = useRef(false);

  const columns = useMemo(
    () =>
      config.columns.flatMap(({ field: path, ...column }): ShownColumn[] => {
        const field = fields.find((one) => one.path === path);
        if (!field) return [];
        const width =
          draft?.field === path ? draft.width : widthOf({ field: path, ...column }, field);
        return [{ field, width }];
      }),
    [config.columns, fields, draft],
  );
  const places = useMemo(
    () => new Map(lines.map((line, index) => [line.key, index] as const)),
    [lines],
  );
  const selected = useMemo(() => new Set(selection), [selection]);

  // ---------------------------------------------------------------- the cursor

  const isMoved = cursor !== undefined && cursor.selection !== selection;
  const firstSelected = selection.find((id) => places.has(id));
  const row = cursor && !isMoved ? cursor.row : firstSelected;
  const field = columns.find((column) => column.field.path === cursor?.field) ?? columns[0];
  const column = field ? columns.indexOf(field) : 0;
  const newPlace = lines.length;
  const placeOf = (key: string | undefined): number | undefined => {
    if (key === IN_HEAD) return -1;
    if (key === NEW) return newPlace;
    return key === undefined ? undefined : places.get(key);
  };
  const place = placeOf(row);
  const line = place === undefined ? undefined : lines[place];

  const visible = useVisibleRows({ count: lines.length + 1, viewport, rowHeight: ROW, head: HEAD });
  const cellId = useMemo(
    () => (at: number, inColumn: number) => `${gridId}-${String(at)}-${String(inColumn)}`,
    [gridId],
  );

  /** Moves the content so far that the cell can be seen. */
  const reveal = (at: number, inColumn: number) => {
    if (at >= 0) visible.scrollTo(at);
    const { current } = viewport;
    const target = columns[inColumn];
    if (!current || !target) return;
    const left = columns.slice(0, inColumn).reduce((sum, { width }) => sum + width, 0);
    const right = left + target.width;
    if (left < current.scrollLeft) current.scrollTo({ left });
    else if (right > current.scrollLeft + current.clientWidth) {
      current.scrollTo({ left: right - current.clientWidth });
    }
  };
  const latest = useRef({ place, column, reveal, onReveal, editing });
  useLayoutEffect(() => {
    latest.current = { place, column, reveal, onReveal, editing };
    if (place !== undefined && place >= 0) lastPlace.current = place;
  });
  // Wherever the cursor comes from, its cell can be seen.
  const cursorField = field?.field.path;
  useEffect(() => {
    const now = latest.current;
    if (now.place !== undefined) now.reveal(now.place, now.column);
  }, [row, cursorField]);
  // An object that was selected elsewhere can lie in a closed group.
  const [onlySelected] = selection.length === 1 ? selection : [];
  useEffect(() => {
    if (onlySelected !== undefined) latest.current.onReveal(onlySelected);
  }, [onlySelected]);

  const setPlace = (key: string, path: string, ids: readonly Id[] = selection) => {
    if (ids !== selection) session.select(ids);
    setCursor({ row: key, field: path, selection: ids });
  };
  /** Selects the object of this row, or everything from where the range began. */
  const goTo = (key: string, path: string, extend = false) => {
    const target = placeOf(key);
    const object = target === undefined ? undefined : lines[target];
    if (object?.kind !== 'object') {
      setPlace(key, path);
      return;
    }
    const from = extend && anchor.current !== undefined ? places.get(anchor.current) : undefined;
    if (from === undefined || target === undefined) {
      anchor.current = object.key;
      setPlace(key, path, [object.key]);
      return;
    }
    const between = lines.slice(Math.min(from, target), Math.max(from, target) + 1);
    setPlace(
      key,
      path,
      between.flatMap((one) => (one.kind === 'object' ? [one.key] : [])),
    );
  };
  const keyAt = (at: number): string =>
    at < 0 ? IN_HEAD : (lines[Math.min(at, newPlace)]?.key ?? NEW);

  // ---------------------------------------------------------------- the editing

  const focus = () => {
    viewport.current?.focus({ preventScroll: true });
  };
  /** Whether what hangs below the cell would lie outside of the table. */
  const isAbove = (at: number, lineCount: number): boolean => {
    const { current } = viewport;
    if (!current) return false;
    const top = HEAD + at * ROW - current.scrollTop;
    return top + (1 + lineCount) * ROW > current.clientHeight && top - lineCount * ROW > HEAD;
  };
  /** Whether the cell lies in the right half of what can be seen. */
  const isAtEnd = (inColumn: number): boolean => {
    const { current } = viewport;
    const target = columns[inColumn];
    if (!current || !target) return false;
    const left = columns.slice(0, inColumn).reduce((sum, { width }) => sum + width, 0);
    return left + target.width / 2 - current.scrollLeft > current.clientWidth / 2;
  };
  const edit = (key: Id, path: string, start?: string) => {
    const target = fields.find((one) => one.path === path);
    const at = places.get(key);
    if (!target || target.readOnly || at === undefined) return;
    const inColumn = columns.findIndex((one) => one.field.path === path);
    reveal(at, inColumn);
    setCreating(undefined);
    setEditing({
      row: key,
      field: path,
      start,
      isAbove: isAbove(at, TALL),
      isAtEnd: isAtEnd(inColumn),
    });
  };

  /** The table can go away while the service still thinks about a value. */
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);
  const isSameCell = (one: Editing | undefined, other: Editing) =>
    one?.row === other.row && one.field === other.field;
  const save = async (now: Editing, value: JsonValue | null): Promise<boolean> => {
    const object = session.store.getState().graph.object(now.row);
    if (!object) return true;
    const patch = patchOf(object, now.field, value);
    const outcome = await session.execute('object.update', { id: now.row, patch }, [now.field]);
    if (outcome.ok) return true;
    const sentence = outcome.atFields[now.field];
    // Its field is no longer there to say it.
    if (sentence !== undefined && (isGone.current || !isSameCell(latest.current.editing, now))) {
      const name = fields.find(({ path }) => path === now.field)?.name ?? now.field;
      const text = valueTexts.notChanged(name, sentence, titleOf(object));
      messages.toast({ kind: 'refusal', text });
    }
    setEditing((one) => (one && isSameCell(one, now) ? { ...one, sentence } : one));
    return false;
  };
  const finish = async (now: Editing, by: FieldEndedBy, value: JsonValue | null | undefined) => {
    if (by === 'gone') {
      setEditing((one) => (isSameCell(one, now) ? undefined : one));
      if (value !== undefined) await save(now, value);
      return;
    }
    if (isBusy.current) return;
    // Where to go is decided before the value moves the row to another place.
    const at = places.get(now.row) ?? 0;
    const below = lines.slice(at + 1).find((one) => one.kind === 'object')?.key ?? now.row;
    const step = by === 'tab' ? 1 : by === 'back-tab' ? -1 : 0;
    const beside = columns[columns.findIndex((one) => one.field.path === now.field) + step];
    if (value !== undefined) {
      isBusy.current = true;
      const isSaved = await save(now, value);
      isBusy.current = false;
      if (!isSaved) return;
    }
    setEditing((one) => (isSameCell(one, now) ? undefined : one));
    if (by === 'leave') return;
    focus();
    goTo(by === 'enter' ? below : now.row, beside?.field.path ?? now.field);
  };
  const cancel = () => {
    setEditing(undefined);
    focus();
  };
  const cellActions: EditingActions = {
    finish: (by, value) => {
      if (editing) leave(finish(editing, by, value));
    },
    cancel,
    tell: (sentence) => {
      setEditing((one) => one && { ...one, sentence });
    },
  };

  // ------------------------------------------------------------ a new object

  const titleColumn = columns.findIndex((one) => one.field.path === 'title');
  const create = (start?: string) => {
    setEditing(undefined);
    reveal(newPlace, titleColumn);
    setPlace(NEW, 'title');
    setCreating((now) => ({
      count: (now?.count ?? 0) + 1,
      start,
      isAbove: isAbove(newPlace, 1),
    }));
  };
  const tellNotCreated = (sentence: string | undefined) => {
    if (sentence === undefined) return;
    messages.toast({ kind: 'refusal', text: tableTexts.notCreated(type, sentence) });
  };
  const add = async (by: FieldEndedBy, title: string) => {
    if (by === 'gone') {
      const created = await onCreate(title);
      if (!created.ok) tellNotCreated(created.sentence);
      return;
    }
    // The next one can be typed at once; if this one is refused, it comes back.
    const count = (creating?.count ?? 0) + 1;
    if (by === 'enter') {
      setCreating({ count, isAbove: creating?.isAbove ?? false });
    } else setCreating(undefined);
    const created = await onCreate(title);
    if (!created.ok && isGone.current) tellNotCreated(created.sentence);
    if (isGone.current) return;
    if (!created.ok) {
      const refused = { start: title, sentence: created.sentence };
      setCreating({ count: count + 1, ...refused, isAbove: isAbove(newPlace, 1) });
      return;
    }
    if (by === 'tab' || by === 'back-tab') {
      focus();
      const beside = columns[columns.findIndex((one) => one.field.path === 'title') + 1];
      anchor.current = created.id;
      setPlace(created.id, (by === 'tab' ? beside?.field.path : undefined) ?? 'title', [
        created.id,
      ]);
    } else if (by === 'enter') latest.current.reveal(newPlace + 1, titleColumn);
  };
  const newActions: EditingActions = {
    finish: (by, value) => {
      if (typeof value === 'string') leave(add(by, value));
      else if (by !== 'gone') {
        setCreating(undefined);
        if (by !== 'leave') focus();
      }
    },
    cancel: () => {
      setCreating(undefined);
      focus();
    },
    tell: (sentence) => {
      setCreating((now) => now && { ...now, sentence });
    },
  };

  // The tab was opened before the table could be drawn. The focus waits in the
  // view around it, and belongs here (docs/design.md, 14.2).
  useEffect(() => {
    const { current } = viewport;
    const view = current?.closest('[role="tabpanel"]');
    if (view && document.activeElement === view) current?.focus({ preventScroll: true });
  }, []);

  useImperativeHandle(ref, () => ({
    focus,
    create: () => {
      create();
    },
    rename: () => {
      if (line?.kind === 'object') edit(line.key, 'title');
    },
  }));

  // ---------------------------------------------------------------- the columns

  const resize = (path: string, width: number, isDone: boolean) => {
    const next = { field: path, width, isSent: isDone };
    setDraft(next);
    if (!isDone) return;
    const sent = onChange((now) => ({
      columns: now.columns.map((one) => (one.field === path ? { ...one, width } : one)),
    }));
    leave(
      sent.then(() => {
        setDraft((now) => (now === next ? undefined : now));
      }),
    );
  };
  const fit = (path: string) => {
    const target = columns.find((one) => one.field.path === path);
    const table = viewport.current?.querySelector<HTMLElement>('.table__content');
    if (target && table) resize(path, contentWidth(table, target.field, columns, lines), true);
  };
  const move = (path: string, to: number) => {
    const sent = onChange((now) => {
      const from = now.columns.findIndex((one) => one.field === path);
      const moved = now.columns[from];
      if (!moved) return {};
      const others = now.columns.filter((one) => one !== moved);
      return { columns: others.toSpliced(to > from ? to - 1 : to, 0, moved) };
    });
    leave(sent);
  };
  const sort = (path: string) => {
    leave(onChange((now) => ({ sort: nextSort(now.sort, path) })));
  };

  // ---------------------------------------------------------------- the keyboard

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // What stands in a cell has its own keys.
    if (event.target !== event.currentTarget || event.nativeEvent.isComposing) return;
    setHasKeys(true);
    const path = cursorField ?? 'title';
    const { key, shiftKey, altKey } = event;
    const main = system === 'mac' ? event.metaKey : event.ctrlKey;
    const isPlain = !(event.metaKey || event.ctrlKey || altKey);
    const page = Math.max(1, Math.floor(((viewport.current?.clientHeight ?? 0) - HEAD) / ROW) - 1);
    const toRow = (at: number) => {
      goTo(keyAt(Math.max(-1, Math.min(at, newPlace))), path, shiftKey);
    };
    const toColumn = (at: number) => {
      const target = columns[Math.max(0, Math.min(at, columns.length - 1))];
      if (target) setPlace(row ?? keyAt(0), target.field.path);
    };
    const take = () => {
      event.preventDefault();
    };

    if (isPlain && shiftKey && row === IN_HEAD && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      take();
      const by = key === 'ArrowRight' ? STEP : -STEP;
      const width = Math.max(tokens['size.table.column-min-width'], (field?.width ?? 0) + by);
      setDraft({ field: path, width, isSent: false });
      return;
    }
    if (isPlain && (key === 'ArrowDown' || key === 'ArrowUp')) {
      take();
      // If its row has gone, the cursor goes on with the one that took its place.
      if (place === undefined) toRow(cursor ? lastPlace.current : 0);
      else toRow(place + (key === 'ArrowDown' ? 1 : -1));
    } else if (isPlain && !shiftKey && (key === 'ArrowLeft' || key === 'ArrowRight')) {
      take();
      if (line?.kind === 'group') onToggle(line.key, key === 'ArrowRight');
      else if (row === undefined) toRow(0);
      else toColumn(column + (key === 'ArrowRight' ? 1 : -1));
    } else if (isPlain && !shiftKey && (key === 'Home' || key === 'End')) {
      take();
      toColumn(key === 'Home' ? 0 : columns.length - 1);
    } else if (isPlain && (key === 'PageDown' || key === 'PageUp')) {
      take();
      toRow(Math.max(0, (place ?? 0) + (key === 'PageDown' ? page : -page)));
    } else if (main && !altKey && isEnd(key, system)) {
      take();
      toRow(key === 'ArrowUp' || key === 'Home' ? 0 : newPlace - 1);
    } else if (main && !altKey && !shiftKey && key.toLowerCase() === 'a') {
      take();
      const ids = lines.flatMap((one) => (one.kind === 'object' ? [one.key] : []));
      setPlace(row ?? keyAt(0), path, ids);
    } else if (isPlain && (key === 'Enter' || key === 'F2')) {
      take();
      if (row === IN_HEAD) sort(path);
      else if (row === NEW) create();
      else if (line?.kind === 'group') onToggle(line.key, !line.isOpen);
      else if (line) edit(line.key, path);
    } else if (isPlain && key === 'Escape' && editing) {
      take();
      setEditing(undefined);
    } else if (isPlain && key === ' ') {
      take();
      if (line?.kind === 'object' && hasList(field?.field)) edit(line.key, path);
      else if (line?.kind === 'group') onToggle(line.key, !line.isOpen);
    } else if (isPlain && key.length === 1) {
      take();
      if (row === NEW) create(key);
      else if (line?.kind === 'object') edit(line.key, path, key);
    }
  };
  /** Many key presses in a row are one change of the width. */
  const endResize = () => {
    if (draft && !draft.isSent && row === IN_HEAD) resize(draft.field, draft.width, true);
  };

  // ----------------------------------------------------------------- the pointer

  const onClick = (event: MouseEvent<HTMLElement>) => {
    setHasKeys(false);
    const hit = hitOf(event);
    if (!hit) return;
    const { key, path = cursorField ?? 'title' } = hit;
    const target = lines[places.get(key) ?? -1];
    if (key === NEW) {
      if (!creating) create();
    } else if (target?.kind === 'group') {
      setPlace(key, path);
      onToggle(key, !target.isOpen);
    } else if (target) {
      const isAdded = system === 'mac' ? event.metaKey : event.ctrlKey;
      if (isAdded) {
        anchor.current = key;
        const ids = selected.has(key) ? selection.filter((id) => id !== key) : [...selection, key];
        setPlace(key, path, ids);
      } else goTo(key, path, event.shiftKey);
    }
  };

  // --------------------------------------------------------------------- drawing

  const editingPlace = editing && places.get(editing.row);
  const shownRows = visible.rows.map(({ index }) => index);
  // A field that is being edited stays, even if its row is moved out of sight.
  for (const kept of [editingPlace, creating && newPlace]) {
    if (kept !== undefined && !shownRows.includes(kept)) shownRows.push(kept);
  }
  const isEmpty = lines.length === 0;
  const total = columns.reduce((sum, { width }) => sum + width, 0);
  const ringAt = (key: string): boolean => row === key;
  const onObject = line?.kind === 'object';

  const activeCell =
    place === undefined ? undefined : cellId(place, onObject || row === IN_HEAD ? column : 0);

  return (
    <>
      <ScrollArea
        // Its keys mean the object of the row; in the head and in the last row there is none.
        {...objectArea(...(onObject ? ['object.delete'] : []))}
        viewportRef={viewport}
        className={classes(
          'table',
          hasKeys && 'table--keys',
          // The list of a choice has the focus, but it belongs to the cell.
          editing && 'table--editing',
          (row === undefined || place === undefined) && 'table--without-cursor',
        )}
        role="grid"
        tabIndex={0}
        aria-label={label}
        aria-multiselectable="true"
        aria-rowcount={lines.length + 2}
        aria-colcount={columns.length}
        aria-activedescendant={activeCell}
        onKeyDown={onKeyDown}
        onKeyUp={endResize}
        onBlur={endResize}
        onClick={onClick}
        onDoubleClick={(event) => {
          const hit = hitOf(event);
          if (hit?.path !== undefined && hit.key !== NEW) edit(hit.key, hit.path);
        }}
        onContextMenu={(event) => {
          // The menu is about what lies under the pointer.
          const hit = hitOf(event);
          const target = hit && lines[places.get(hit.key) ?? -1];
          if (hit && target?.kind === 'object' && !selected.has(hit.key)) {
            goTo(hit.key, hit.path ?? 'title');
          }
        }}
      >
        <div
          className="table__content"
          style={
            {
              '--table-columns': columns.map(({ width }) => `${String(width)}px`).join(' '),
              '--table-width': `${String(total)}px`,
            } as CSSProperties
          }
        >
          <TableHead
            columns={columns}
            sort={config.sort}
            cursor={row === IN_HEAD ? cursorField : undefined}
            cellId={(inColumn) => cellId(-1, inColumn)}
            onSort={(path) => {
              setPlace(IN_HEAD, path);
              sort(path);
            }}
            onResize={resize}
            onFit={fit}
            onMove={move}
          />
          <div className="table__rows" role="rowgroup" style={{ height: visible.height }}>
            {shownRows.map((index) => {
              const one = lines[index];
              const placed = { index, top: index * ROW, cellId };
              if (!one) {
                return (
                  <NewRow
                    key={NEW}
                    {...placed}
                    type={type}
                    columns={columns}
                    isCursor={ringAt(NEW)}
                    creating={creating}
                    actions={newActions}
                  />
                );
              }
              if (one.kind === 'group') {
                return (
                  <GroupRow
                    key={one.key}
                    {...placed}
                    group={one}
                    columnCount={columns.length}
                    isCursor={ringAt(one.key)}
                  />
                );
              }
              return (
                <ObjectRow
                  key={one.key}
                  {...placed}
                  object={one.object}
                  columns={columns}
                  isSelected={selected.has(one.key)}
                  isIndented={config.group !== undefined}
                  cursor={ringAt(one.key) ? cursorField : undefined}
                  editing={editing?.row === one.key ? editing : undefined}
                  actions={editing?.row === one.key ? cellActions : noActions}
                  graph={graph}
                />
              );
            })}
          </div>
          {isEmpty && <div className="table__empty">{empty}</div>}
        </div>
      </ScrollArea>
      <CursorTooltip target={activeCell} isOn={hasKeys && !editing} />
    </>
  );
}

/** Rows that a text with several lines needs below its cell. */
const TALL = Math.ceil(tokens['size.editor.min-height'] / ROW);

/** The same for all rows without an input, so that they are not drawn again. */
const noActions: EditingActions = {
  finish: () => undefined,
  cancel: () => undefined,
  tell: () => undefined,
};

const hasList = (field: Field | undefined): boolean =>
  field !== undefined &&
  ['choice', 'state', 'phase', 'choices', 'boolean', 'object'].includes(field.kind);

/** First and last row, by the keys of the system (docs/design.md, 14.4). */
const isEnd = (key: string, system: 'mac' | 'windows'): boolean =>
  (system === 'mac' ? ['ArrowUp', 'ArrowDown'] : ['Home', 'End']).includes(key);

/** Row and field that an event is about. Inputs and the head are not meant. */
function hitOf(event: MouseEvent): { readonly key: string; readonly path?: string } | undefined {
  const { target, currentTarget } = event;
  // React passes on what happens in lists that lie elsewhere in the page.
  if (!(target instanceof Element) || !currentTarget.contains(target)) return undefined;
  if (target.closest('.table__cell--editing, .objref--link')) return undefined;
  const key = target.closest<HTMLElement>('[data-row]')?.dataset['row'];
  const path = target.closest<HTMLElement>('[data-field]')?.dataset['field'];
  return key === undefined ? undefined : { key, ...(path !== undefined && { path }) };
}

/** As wide as the widest of what is drawn; of tags, all are counted, drawn or not. */
function contentWidth(
  table: HTMLElement,
  field: Field,
  columns: readonly ShownColumn[],
  lines: readonly Line[],
): number {
  const index = columns.findIndex((one) => one.field === field);
  const before = table.style.getPropertyValue('--table-columns');
  const natural = columns
    .map(({ width }, at) => (at === index ? 'max-content' : `${String(width)}px`))
    .join(' ');
  table.style.setProperty('--table-columns', natural);
  const cells = table.querySelectorAll(`[data-field="${CSS.escape(field.path)}"]`);
  const widths = [...cells].map((cell) => cell.getBoundingClientRect().width);
  table.style.setProperty('--table-columns', before);
  const tags =
    field.kind === 'choices'
      ? lines.map((line) => {
          if (line.kind === 'group') return 0;
          const texts = textsOf(line.object, field);
          return texts.length === 0 ? 0 : tagsWidth(texts) + 2 * tokens['space.4'];
        })
      : [];
  return Math.ceil(Math.max(tokens['size.table.column-min-width'], ...widths, ...tags));
}

const textsOf = (object: ModelObject, field: Field): readonly string[] =>
  chosenOf(field, valueAt(object, field.path)).map((one) => labelOf(field, one));
