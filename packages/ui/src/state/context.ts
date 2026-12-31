// How components reach the state of the window. Views of the modules use the
// hooks from here as well; "index.ts" hands them on.

import type { Finding, GraphReader, Id } from '@platform/core/model';
import { createContext, useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { useStore } from 'zustand';
import type { ActionHandler, ActionState } from '../actions/registry.ts';
import type { AppActionId } from '../actions/app-actions.ts';
import type { App, AppState } from './app.ts';
import type { FrameState } from './frame-state.ts';
import type { Session, SessionState } from './session.ts';
import type { VisibleModel } from './visibility.ts';

const AppContext = createContext<App | undefined>(undefined);
export const AppProvider = AppContext.Provider;

const SessionContext = createContext<Session | undefined>(undefined);
export const SessionProvider = SessionContext.Provider;

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error('This component stands outside of the window');
  return app;
}

export function useAppState<Value>(select: (state: AppState) => Value): Value {
  return useStore(useApp().store, select);
}

/** The open project. Only for what is on the screen while there is one. */
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('This component needs an open project');
  return session;
}

/** Choose something that stays the same as long as nothing changed, never a new list. */
export function useSessionState<Value>(select: (state: SessionState) => Value): Value {
  return useStore(useSession().store, select);
}

export function useFrame<Value>(select: (state: FrameState) => Value): Value {
  return useStore(useSession().frame, select);
}

/** The model as the user sees it. Every list, the graph and the inspector read from it. */
export function useVisibleModel(): VisibleModel {
  return useSessionState((state) => state.visible);
}

export function useGraph(): GraphReader {
  return useVisibleModel().graph;
}

export function useFindings(): readonly Finding[] | undefined {
  return useSessionState((state) => state.findings);
}

export function useSelection(): readonly Id[] {
  return useSessionState((state) => state.selection);
}

/** How an action stands right now. */
export function useActionState(id: string): ActionState {
  const { actions } = useApp();
  // A change anywhere in the registry; the state itself is a new object each time.
  useStore(actions.store);
  return actions.state(id);
}

/**
 * Gives an action its effect as long as the component is on the screen.
 * Whoever mounts later goes first. `undefined` registers nothing.
 */
export function useAction(id: AppActionId, handler: ActionHandler | undefined): void {
  const { actions } = useApp();
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
  });
  const isThere = handler !== undefined;
  const { enabled = true, checked, detail, isPartial = false } = handler ?? {};
  useEffect(() => {
    if (!isThere) return undefined;
    return actions.register(id, {
      run: () => latest.current?.run(),
      enabled,
      ...(checked !== undefined && { checked }),
      ...(detail !== undefined && { detail }),
      ...(isPartial && { isPartial }),
    });
  }, [actions, id, isThere, enabled, checked, detail, isPartial]);
}
