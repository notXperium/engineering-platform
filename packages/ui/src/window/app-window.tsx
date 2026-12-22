import { useCallback, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { Toasts } from '../components/toast.tsx';
import { TooltipProvider } from '../components/tooltip.tsx';
import { CommandPalette } from '../palette/command-palette.tsx';
import { ProjectsRoot } from '../projects/projects-root.tsx';
import { StartPage } from '../projects/start-page.tsx';
import type { App } from '../state/app.ts';
import { AppProvider, SessionProvider, useApp } from '../state/context.ts';
import { Layout } from './layout.tsx';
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

/** Tells the main process how the entries of the menu stand. */
function useMenuOfTheSystem() {
  const app = useApp();
  useEffect(() => {
    let last: string | undefined;
    let isPlanned = false;
    let isOver = false;
    const report = () => {
      isPlanned = false;
      const state = app.actions.menuState();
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
    const stop = app.actions.store.subscribe(plan);
    return () => {
      isOver = true;
      stop();
    };
  }, [app]);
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
