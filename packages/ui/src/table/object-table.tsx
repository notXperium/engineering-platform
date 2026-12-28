import type { Id, JsonValue } from '@platform/core/model';
import { tableTexts } from '@platform/texts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppActionId } from '../actions/app-actions.ts';
import { useNewObjectWanted } from '../actions/new-object.tsx';
import { Button } from '../components/button.tsx';
import { EmptyState } from '../components/empty-state.tsx';
import { ObjectMenu } from '../context-menu/object-menu.tsx';
import { fieldAt, fieldsOf } from '../fields/field.ts';
import {
  useAction,
  useApp,
  useGraph,
  useSelection,
  useSession,
  useSessionState,
} from '../state/context.ts';
import type { ObjectSource } from '../fields/value-text.ts';
import { leave, type Session } from '../state/session.ts';
import { TableGrid, type Created, type TableHandle } from './table-grid.tsx';
import { groupKeyOf, useTableRows } from './table-rows.ts';
import { firstViewName, useTableView } from './use-table-view.ts';
import { ViewBar } from './view-bar.tsx';
import { fixedColumns, type SortConfig, type TableConfig } from './view-config.ts';

export interface ObjectTableProps {
  /** The type of the objects, one in each row. Its columns come from `tables` of the module. */
  readonly type: string;
  /** The order that the table starts with. Default: ascending by key. */
  readonly sort?: SortConfig;
  /** The command that makes a new object with this title. Default: "object.create". */
  readonly create?: (title: string) => { readonly name: string; readonly input: JsonValue };
  /** The action of the menu that does the same as the last row. */
  readonly newAction?: AppActionId;
}

const byKey: SortConfig = { field: 'key', dir: 'asc' };
const nothingClosed: ReadonlySet<string> = new Set();

/**
 * Which groups are closed belongs to this window, not to the saved view. It is
 * remembered for each view and field while the project is open, as in the tree.
 */
const closedGroups = new WeakMap<Session, Map<string, ReadonlySet<string>>>();

function useClosedGroups(view: Id | undefined, field: string | undefined) {
  const session = useSession();
  const [, setChanges] = useState(0);
  const name = `${view ?? ''} ${field ?? ''}`;
  const setClosed = useCallback(
    (make: (now: ReadonlySet<string>) => ReadonlySet<string>) => {
      const all = closedGroups.get(session) ?? new Map<string, ReadonlySet<string>>();
      const now = all.get(name) ?? nothingClosed;
      const next = make(now);
      if (next === now) return;
      closedGroups.set(session, all.set(name, next));
      setChanges((count) => count + 1);
    },
    [session, name],
  );
  return [closedGroups.get(session)?.get(name) ?? nothingClosed, setClosed] as const;
}

/** The table of all objects of a type (docs/design.md, 10), as the content of a page. */
export function ObjectTable({ type, sort = byKey, create, newAction }: ObjectTableProps) {
  const { moduleUis, messages } = useApp();
  const session = useSession();
  const graph = useGraph();
  const whole = useSessionState((state) => state.graph);
  const selection = useSelection();
  const { schema, project } = graph;
  // Phases and the currency are of the project, everything else of the schema.
  const known = useMemo(() => fieldsOf({ schema, project }, type), [schema, project, type]);
  const fixed = useMemo(() => fixedColumns({ schema }, type), [schema, type]);
  const start = useMemo((): TableConfig => {
    const own = moduleUis.flatMap(({ tables = [] }) => tables).find((one) => one.type === type);
    return {
      columns: (own?.columns ?? fixed).map((field) => ({ field })),
      sort: [sort],
      filter: [],
    };
  }, [moduleUis, type, fixed, sort]);
  const view = useTableView(type, start);
  const objects = graph.objects(type);
  const shownConfig = view?.config ?? start;
  // A saved view can name fields that the schema of today does not know.
  const fields = useMemo(() => {
    const { columns, sort: order, filter, group: path } = shownConfig;
    const named = [...columns, ...order, ...filter].map(({ field }) => field);
    const unknown = [...new Set(path === undefined ? named : [...named, path])].filter(
      (one) => !known.some((field) => field.path === one),
    );
    return [...known, ...unknown.map((one) => fieldAt([], one, type))];
  }, [known, shownConfig, type]);

  // What the rows are searched, ordered and grouped by is what their cells show.
  const source = useMemo(
    (): ObjectSource => ({
      object: (id) => graph.object(id),
      isHidden: (id) => whole.object(id) !== undefined && graph.object(id) === undefined,
    }),
    [graph, whole],
  );
  const grid = useRef<TableHandle>(null);
  const searchField = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const [search, setSearch] = useState<string>();
  const [closed, setClosed] = useClosedGroups(view?.current.id, shownConfig.group);
  const { lines, shown } = useTableRows({
    objects,
    fields,
    config: shownConfig,
    search: search ?? '',
    closed,
    source,
  });

  const isSearching = search !== undefined;
  useEffect(() => {
    if (isSearching) searchField.current?.focus();
  }, [isSearching]);

  const startNew = () => {
    grid.current?.create();
  };
  useNewObjectWanted(type, view && startNew);
  useAction('edit.find', {
    run: () => {
      setSearch((now) => now ?? '');
      searchField.current?.focus();
    },
  });
  const [only] = selection;
  useAction('object.rename', {
    enabled: selection.length === 1 && only !== undefined && shown.has(only),
    run: () => {
      grid.current?.rename();
    },
  });

  const latestShown = useRef(shown);
  useEffect(() => {
    latestShown.current = shown;
  });
  const onCreate = async (title: string): Promise<Created> => {
    const { name, input } = create?.(title) ?? {
      name: 'object.create',
      input: { type, title },
    };
    const outcome = await session.execute(name, input, ['title', 'text']);
    if (!outcome.ok) {
      return { ok: false, sentence: outcome.atFields['title'] ?? outcome.atFields['text'] };
    }
    const { id } = outcome.result as { readonly id: Id };
    // A filter can hide it at once. Then nothing would show that it is there.
    window.setTimeout(() => {
      if (!latestShown.current.has(id)) {
        messages.toast({ kind: 'success', text: tableTexts.created(title) });
      }
    });
    return { ok: true, id };
  };

  const group = view?.config.group;
  const onReveal = useCallback(
    (id: Id) => {
      const field = fields.find(({ path }) => path === group);
      const object = session.store.getState().graph.object(id);
      if (!field || object?.type !== type) return;
      const key = groupKeyOf(field, object, source);
      setClosed((now) => (now.has(key) ? new Set([...now].filter((one) => one !== key)) : now));
    },
    [fields, group, session, type, source, setClosed],
  );

  if (!view) return <div className="view-bar" />;
  const { config } = view;
  const isObject = (target: Element) => {
    const id = target.closest<HTMLElement>('[data-row]')?.dataset['row'];
    return id !== undefined && graph.object(id) !== undefined;
  };
  return (
    <ObjectMenu kind="table" isObject={isObject}>
      {newAction && <NewAction action={newAction} run={startNew} />}
      <ViewBar
        type={type}
        view={view}
        fields={fields}
        fixed={fixed}
        onNew={startNew}
        search={search}
        onSearch={setSearch}
        searchRef={searchField}
        onLeaveSearch={() => {
          grid.current?.focus();
        }}
      />
      <TableGrid
        // Another view is another table: nothing of the cursor goes along.
        key={view.current.id}
        ref={grid}
        type={type}
        label={view.current.name === '' ? firstViewName(type) : view.current.name}
        fields={fields}
        config={config}
        lines={lines}
        onChange={view.change}
        onToggle={(key, isOpen) => {
          setClosed((now) => {
            const others = [...now].filter((one) => one !== key);
            return new Set(isOpen ? others : [...others, key]);
          });
        }}
        onReveal={onReveal}
        onCreate={onCreate}
        empty={
          <Nothing
            type={type}
            isEmpty={objects.length === 0}
            conditions={config.filter.length}
            search={(search ?? '').trim()}
            onClear={() => {
              leave(view.change(() => ({ filter: [] })));
            }}
          />
        }
      />
    </ObjectMenu>
  );
}

function NewAction({ action, run }: { readonly action: AppActionId; readonly run: () => void }) {
  useAction(action, { run });
  return null;
}

interface NothingProps {
  readonly type: string;
  /** There is no object of this type at all. */
  readonly isEmpty: boolean;
  readonly conditions: number;
  readonly search: string;
  readonly onClear: () => void;
}

/** Why there are no rows (docs/design.md, 15.2). */
function Nothing({ type, isEmpty, conditions, search, onClear }: NothingProps) {
  if (isEmpty) {
    return (
      <EmptyState icon="view-table" title={tableTexts.empty(type)} text={tableTexts.emptyHint} />
    );
  }
  if (search !== '') {
    return (
      <EmptyState
        icon="search"
        title={tableTexts.notFound}
        text={tableTexts.notFoundText(type, search)}
      />
    );
  }
  return (
    <EmptyState
      icon="filter"
      title={tableTexts.noMatch}
      text={tableTexts.noMatchText(type, conditions)}
      action={<Button label={tableTexts.clearFilter} onClick={onClear} />}
    />
  );
}
