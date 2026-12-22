import { useCallback, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { appActions, isAppAction } from '../actions/app-actions.ts';
import type { MenuState } from '../actions/app-menu.ts';
import { shortcutsFor, worksInFields } from '../actions/shortcuts.ts';
import { isDialogOpen, openDialogs } from '../components/dialog.tsx';
import { Toasts } from '../components/toast.tsx';
import { TooltipProvider } from '../components/tooltip.tsx';
import { CommandPalette } from '../palette/command-palette.tsx';
import { ProjectsRoot } from '../projects/projects-root.tsx';
import { StartPage } from '../projects/start-page.tsx';
import type { App } from '../state/app.ts';
import { AppProvider, SessionProvider, useApp } from '../state/context.ts';
import { Layout } from './layout.tsx';
import { isTextField } from './text-field-undo.ts';
import { TopBar } from './top-bar.tsx';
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);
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
          <CommandPalette />
          <TopBar isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen} />
          <ErrorBoundary onError={onError}>
            <Layout />
          </ErrorBoundary>
        </SessionProvider>
      ) : (
        <>
          <CommandPalette />
          <TopBar isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen} />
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
 * focus is. On a Mac the menu bar gets a key without Command before the page
 * does: "Delete" would take the backspace key away from a text field. An entry
 * that is off leaves the key alone.
 */
function useMenuOfTheSystem() {
  const app = useApp();
  useEffect(() => {
    let last: string | undefined;
    let isPlanned = false;
    let isOver = false;
    const report = () => {
      isPlanned = false;
      const state = reachable(app.actions.menuState());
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

/** Switches off what does not work from where the focus is (docs/design.md, 8.12 and 14.3). */
function reachable(state: MenuState): MenuState {
  const isBehindDialog = isDialogOpen();
  const isTyping = isTextField(document.activeElement);
  if (!isBehindDialog && !isTyping) return state;
  return Object.fromEntries(
    Object.entries(state).map(([id, item]) => {
      const taken = isAppAction(id) ? shortcutsFor(appActions[id].shortcuts, 'mac') : [];
      const isOff = isBehindDialog || !taken.every(worksInFields);
      return [id, isOff ? { ...item, enabled: false } : item];
    }),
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
