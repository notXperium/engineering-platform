// "New …" from anywhere (docs/design.md, 8.18 and 14.4): the table of the type
// opens, with the cursor in the title of a new row. What can be made, the modules
// say (`creates` of a page). A view that makes objects itself, such as the graph,
// registers the same action and goes first.

import type { PageDef } from '@platform/extension-api/ui';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { useStandingAction } from '../delete/use-standing-action.ts';
import { areas, type App } from '../state/app.ts';
import { useApp, useSession, useVisibleModel } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { isAppAction, type AppActionId } from './app-actions.ts';

export interface NewObject {
  readonly type: string;
  /** Has the table in which it is made. */
  readonly page: PageDef;
  /** The entry of the menu that does the same. */
  readonly action: AppActionId | undefined;
}

/** In the order of the navigation. What belongs to a hidden module is missing. */
export function newObjectsIn(app: App): readonly NewObject[] {
  return areas
    .flatMap((area) => app.viewsOf(area))
    .flatMap((entry): readonly NewObject[] => {
      const page = app.page(entry.page);
      if (!page?.creates || page.tableOf === undefined) return [];
      const { action } = page.creates;
      const known = action !== undefined && isAppAction(action) ? action : undefined;
      return [{ type: page.tableOf, page, action: known }];
    });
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

export function startNewObject(
  app: App,
  session: Session,
  { type, page }: Pick<NewObject, 'type' | 'page'>,
): void {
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
  const app = useApp();
  // Hiding a module takes its pages away.
  useVisibleModel();
  return newObjectsIn(app).map(
    ({ type, page, action }) =>
      action && <NewObjectAction key={action} type={type} page={page} action={action} />,
  );
}

function NewObjectAction({ type, page, action }: NewObject & { readonly action: AppActionId }) {
  const app = useApp();
  const session = useSession();
  useStandingAction(action, {
    run: () => {
      startNewObject(app, session, { type, page });
    },
  });
  return null;
}
