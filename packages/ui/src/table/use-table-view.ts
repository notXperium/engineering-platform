import {
  isId,
  titleOf,
  type GraphReader,
  type Id,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { defaultNameTexts } from '@platform/texts';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession, useSessionState } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';
import {
  configOf,
  firstViewId,
  fixedColumns,
  propsFor,
  VIEW,
  viewsOf,
  type ConfigChange,
  type TableConfig,
} from './view-config.ts';

export interface ViewEntry {
  readonly id: Id;
  readonly name: string;
  /** "All elements" can be renamed, but not deleted (docs/design.md, 10.6). */
  readonly isFirst: boolean;
}

export interface TableView {
  readonly views: readonly ViewEntry[];
  readonly current: ViewEntry;
  readonly config: TableConfig;
  /** Every change is saved at once, and is one step to undo. Done once the view shows it. */
  readonly change: (make: (now: TableConfig) => ConfigChange) => Promise<void>;
  readonly choose: (id: Id) => void;
  /** With everything the current one has. */
  readonly create: (name: string) => Promise<string | undefined>;
  /** Gives back why the name was refused. */
  readonly rename: (name: string) => Promise<string | undefined>;
  readonly remove: () => void;
}

/** What this window knows about a table while its tab is closed. */
interface Memory {
  chosen: Id | null;
  /** One change after the other: each one builds on what the one before has made. */
  queue: Promise<void>;
}

const memories = new WeakMap<Session, Map<string, Memory>>();

function memoryOf(session: Session, type: string): Memory | undefined {
  return memories.get(session)?.get(type);
}

/** The name that this computer keeps the chosen view of a table under. */
const settingOf = (type: string): string => `table-${type}`;

export function firstViewName(type: string): string {
  const names: Readonly<Record<string, string>> = defaultNameTexts.firstTable;
  return names[type] ?? defaultNameTexts.view;
}

/**
 * The saved views of a table and the current one. Undefined for the moment it
 * takes to ask which one was used last. The first view of a table is there
 * without being saved; its first change saves it.
 */
export function useTableView(type: string, start: TableConfig): TableView | undefined {
  const session = useSession();
  const graph = useSessionState((state) => state.graph);
  const [, setLooks] = useState(0);
  const memory = memoryOf(session, type);

  useEffect(() => {
    if (memoryOf(session, type)) return undefined;
    let isGone = false;
    const remember = (setting: JsonValue) => {
      const all = memories.get(session) ?? new Map<string, Memory>();
      memories.set(session, all);
      const chosen = isId(setting) ? setting : null;
      if (!all.has(type)) all.set(type, { chosen, queue: Promise.resolve() });
      if (!isGone) setLooks((count) => count + 1);
    };
    leave(session.local.get(settingOf(type)).then(remember));
    return () => {
      isGone = true;
    };
  }, [session, type]);

  const isReady = memory !== undefined;
  const chosen = memory?.chosen ?? null;
  const choose = useCallback(
    (id: Id) => {
      const now = memoryOf(session, type);
      if (now) now.chosen = id;
      setLooks((count) => count + 1);
      leave(session.local.set(settingOf(type), id));
    },
    [session, type],
  );

  // The view stays the same object as long as nobody changes it. What is made
  // from it does so too, and the rows are not sorted anew with every command.
  const { schema } = graph;
  const isChosen = viewsOf(graph, type).some(({ id }) => id === chosen);
  const currentId = isChosen && chosen !== null ? chosen : firstViewId(graph.project.id, type);
  const saved = graph.object(currentId);
  const config = useMemo(
    () => (saved ? configOf(saved, fixedColumns({ schema }, type)) : start),
    [saved, schema, type, start],
  );

  return useMemo(() => {
    if (!isReady) return undefined;
    const { views, firstId } = look(graph, type);
    const current = views.find(({ id }) => id === currentId) ?? views[0];
    if (!current) return undefined;
    const tell = tellerOf(session, type, start);
    return {
      views,
      current,
      config,
      choose,
      change: (make) => tell((now) => propsFor(make(now)), current.id),
      create: async (name) => {
        const props = { kind: 'table', target: type, ...propsFor(config) };
        const outcome = await session.execute('object.create', { type: VIEW, title: name, props }, [
          'title',
        ]);
        if (!outcome.ok) return outcome.atFields['title'];
        const { id } = outcome.result as { readonly id: Id };
        choose(id);
        return undefined;
      },
      rename: async (name) => {
        if (current.id === firstId && !saved) {
          return refusalOf(await saveFirst(session, type, start, name));
        }
        const input = { id: current.id, patch: { title: name } };
        return refusalOf(await session.execute('object.update', input, ['title']));
      },
      remove: () => {
        choose(firstId);
        leave(session.execute('object.delete', { ids: [current.id] }).then(() => undefined));
      },
    };
  }, [isReady, currentId, saved, config, graph, type, start, session, choose]);
}

type Outcome = Awaited<ReturnType<Session['execute']>>;

const refusalOf = (outcome: Outcome): string | undefined =>
  outcome.ok ? undefined : outcome.atFields['title'];

/** All views of the table, the first one in front, whether it is saved or not. */
function look(graph: GraphReader, type: string) {
  const firstId = firstViewId(graph.project.id, type);
  const saved = viewsOf(graph, type);
  const nameOf = (view: ModelObject): string => titleOf(view) ?? defaultNameTexts.view;
  const first = saved.find(({ id }) => id === firstId);
  const views: readonly ViewEntry[] = [
    { id: firstId, name: first ? nameOf(first) : firstViewName(type), isFirst: true },
    ...saved
      .filter((view) => view !== first)
      .map((view) => ({ id: view.id, name: nameOf(view), isFirst: false })),
  ];
  return { firstId, views };
}

function shownConfig(graph: GraphReader, type: string, id: Id, start: TableConfig): TableConfig {
  const view = viewsOf(graph, type).find((one) => one.id === id);
  return view ? configOf(view, fixedColumns(graph, type)) : start;
}

/** Saves the view "All elements" as it is shown, with its first change in it. */
function saveFirst(
  session: Session,
  type: string,
  start: TableConfig,
  title: string,
  change: ReturnType<typeof propsFor> = {},
): Promise<Outcome> {
  const id = firstViewId(session.store.getState().graph.project.id, type);
  // null stands for "nothing", which a new object says by leaving the property out.
  const props = Object.fromEntries(
    Object.entries({ kind: 'table', target: type, ...propsFor(start), ...change }).filter(
      ([, value]) => value !== null,
    ),
  );
  return session.execute(
    'batch',
    {
      commands: [{ name: 'object.create', input: { id, type: VIEW, title, props } }],
      // For the user the view was there all the time.
      label: { key: 'command.object.update', params: { type: VIEW } },
    },
    ['id', 'title'],
  );
}

/**
 * Sends changes of the view one after the other. What the change is made from
 * is read only when its turn has come.
 */
function tellerOf(session: Session, type: string, start: TableConfig) {
  return (make: (now: TableConfig) => ReturnType<typeof propsFor>, id: Id): Promise<void> => {
    const send = async () => {
      const { graph } = session.store.getState();
      const isSaved = graph.object(id) !== undefined;
      const props = make(shownConfig(graph, type, id, start));
      if (!isSaved && id === firstViewId(graph.project.id, type)) {
        const outcome = await saveFirst(session, type, start, firstViewName(type), props);
        // Another window was faster. What it has saved is here by now.
        if (outcome.ok || outcome.atFields['id'] === undefined) return;
        if (!session.store.getState().graph.object(id)) return;
        await send();
        return;
      }
      await session.execute('object.update', { id, patch: { props } });
    };
    const memory = memoryOf(session, type);
    if (!memory) return send();
    const next = memory.queue.then(send);
    memory.queue = next;
    return next;
  };
}
