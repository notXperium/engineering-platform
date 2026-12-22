// "New …" from anywhere (docs/design.md, 8.18 and 14.4): the table of the type
// opens, with the cursor in the title of a new row. A view that makes objects
// itself, such as the graph, registers the same action and goes first.

import type { PageDef } from '@platform/extension-api/ui';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { useStandingAction } from '../delete/use-standing-action.ts';
import type { App } from '../state/app.ts';
import { useApp, useSession, useVisibleModel } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { visibleContributions } from '../state/visibility.ts';
import type { AppActionId } from './app-actions.ts';

/** The types whose "New …" stands in the menu. */
const actions = {
  element: 'object.new-element',
  requirement: 'object.new-requirement',
  note: 'object.new-note',
} as const satisfies Readonly<Record<string, AppActionId>>;

export function newActionOf(type: string): AppActionId | undefined {
  const known: Readonly<Record<string, AppActionId>> = actions;
  return Object.hasOwn(known, type) ? known[type] : undefined;
}

/** The type of which a new row is wanted, until its table has taken it. */
const wanted = new WeakMap<Session, StoreApi<{ readonly type: string | undefined }>>();

function wantedIn(session: Session) {
  const known = wanted.get(session);
  if (known) return known;
  const store = createStore<{ readonly type: string | undefined }>(() => ({ type: undefined }));
  wanted.set(session, store);
  return store;
}

/** The page with the table of this type. Missing while its module is hidden. */
export function tablePageOf(app: App, type: string): PageDef | undefined {
  const { session } = app.store.getState();
  const isVisible = (module: string) =>
    session?.store.getState().visible.isModuleVisible(module) ?? false;
  return visibleContributions(app.moduleUis, isVisible, (ui) => ui.pages).find(
    ({ tableOf }) => tableOf === type,
  );
}

export function startNewObject(app: App, session: Session, type: string): void {
  const page = tablePageOf(app, type);
  if (!page) return;
  wantedIn(session).setState({ type });
  app.openPage(page.id);
}

/** For the table of this type: starts a new row when one is wanted. `undefined`: not yet ready. */
export function useNewObjectWanted(type: string, start: (() => void) | undefined): void {
  const store = wantedIn(useSession());
  const isWanted = useStore(store, (state) => state.type === type);
  useEffect(() => {
    if (!isWanted || !start) return;
    store.setState({ type: undefined });
    start();
  }, [store, isWanted, start]);
}

/** Always there while a project is open. */
export function NewObjectActions() {
  // Hiding a module takes its table away.
  useVisibleModel();
  return Object.entries(actions).map(([type, action]) => (
    <NewObjectAction key={type} type={type} action={action} />
  ));
}

function NewObjectAction({
  type,
  action,
}: {
  readonly type: string;
  readonly action: AppActionId;
}) {
  const app = useApp();
  const session = useSession();
  useStandingAction(action, {
    enabled: tablePageOf(app, type) !== undefined,
    run: () => {
      startNewObject(app, session, type);
    },
  });
  return null;
}
