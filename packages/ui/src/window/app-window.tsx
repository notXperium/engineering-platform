import { useCallback, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import type { MenuState } from '../actions/app-menu.ts';
import type { ActionRegistry } from '../actions/registry.ts';
import { openDialogs } from '../components/dialog.tsx';
import { Toasts } from '../components/toast.tsx';
import { TooltipProvider } from '../components/tooltip.tsx';
import { SelectionActions } from '../delete/selection-actions.tsx';
import { CommandPalette } from '../palette/command-palette.tsx';
import { ProjectsRoot } from '../projects/projects-root.tsx';
import { StartPage } from '../projects/start-page.tsx';
import type { App } from '../state/app.ts';
import { AppProvider, SessionProvider, useApp } from '../state/context.ts';
import { Layout } from './layout.tsx';
import { actionsAt, isWithinReach } from './reach.ts';
import { TopBar, type MenuPlace } from './top-bar.tsx';
import { ErrorBoundary, UnexpectedErrorDialog } from './unexpected-error.tsx';
import { useShortcuts } from './use-shortcuts.ts';
import { ProjectActions, WindowActions } from './window-actions.tsx';

/** Everything on the screen (docs/design.md, section 7). */
export function AppWindow({ app }: { readonly app: App }) {
  return (
    <AppProvider value={app}>
      <TooltipProvider>
        <Frame />
        <Messages />
      </TooltipProvider>
    </AppProvider>
  );
}

function Frame() {
  const app = useApp();
  const connection = useStore(app.store, (state) => state.connection);
  const session = useStore(app.store, (state) => state.session);
  const [menu, setMenu] = useState<MenuPlace>({ isOpen: false, focus: null });
  const changeMenu = useCallback((isOpen: boolean) => {
    const focus = document.activeElement;
    setMenu((last) => (isOpen && !last.isOpen ? { isOpen, focus } : { ...last, isOpen }));
  }, []);
  const openMenu = useCallback(() => {
    changeMenu(true);
  }, [changeMenu]);
  useShortcuts(openMenu);
  useEffect(() => app.zones.watch(), [app]);
  useMenuOfTheSystem();

  const onError = app.messages.unexpected;
  return (
    // Tests wait for "ready": the service has answered.
    <div className="app-window" data-state={connection}>
      <WindowActions />
      <ProjectsRoot />
      {session ? (
        <SessionProvider value={session} key={session.sessionId}>
          <ProjectActions />
          <SelectionActions />
          <CommandPalette />
          <TopBar menu={menu} onMenuOpenChange={changeMenu} />
          <ErrorBoundary onError={onError}>
            <Layout />
          </ErrorBoundary>
        </SessionProvider>
      ) : (
        <>
          <CommandPalette />
          <TopBar menu={menu} onMenuOpenChange={changeMenu} />
          <ErrorBoundary onError={onError}>
            <StartPage />
          </ErrorBoundary>
        </>
      )}
    </div>
  );
}

/**
 * Tells the main process how the entries of the menu stand, seen from where the
 * focus is: Electron can show a shortcut without taking its key only on Windows
 * and Linux ("registerAccelerator"), not on a Mac.
 */
function useMenuOfTheSystem() {
  const app = useApp();
  useEffect(() => {
    let last: string | undefined;
    let isPlanned = false;
    let isOver = false;
    const report = () => {
      isPlanned = false;
      const state = reachable(app.actions);
      const text = JSON.stringify(state);
      if (isOver || text === last) return;
      last = text;
      app.shell.reportMenu(state);
    };
    // Many actions often change together; one report is enough for all of them.
    const plan = () => {
      if (!isPlanned) queueMicrotask(report);
      isPlanned = true;
    };
    plan();
    const stops = [app.actions.store.subscribe(plan), openDialogs.subscribe(plan)];
    document.addEventListener('focusin', plan);
    document.addEventListener('focusout', plan);
    return () => {
      isOver = true;
      for (const stop of stops) stop();
      document.removeEventListener('focusin', plan);
      document.removeEventListener('focusout', plan);
    };
  }, [app]);
}

/** An entry that is out of reach is off, and then the menu leaves its key alone. */
function reachable(actions: ActionRegistry): MenuState {
  // What a key or an entry carries out from there (state/app.ts), it also shows.
  const access = actionsAt(actions, document.activeElement);
  return Object.fromEntries(
    Object.entries(actions.menuState(access)).map(([id, item]) => [
      id,
      isWithinReach(actions, id) ? item : { ...item, enabled: false },
    ]),
  );
}

function Messages() {
  const { messages } = useApp();
  const toasts = useStore(messages.store, (state) => state.toasts);
  return (
    <>
      <Toasts toasts={toasts} onClose={messages.closeToast} />
      <UnexpectedErrorDialog />
    </>
  );
}
