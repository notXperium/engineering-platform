import { useCallback, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { Toasts } from '../components/toast.tsx';
import { TooltipProvider } from '../components/tooltip.tsx';
import { StartPage } from '../projects/start-page.tsx';
import type { App } from '../state/app.ts';
import { AppProvider, SessionProvider, useApp } from '../state/context.ts';
import { Layout } from './layout.tsx';
import { TopBar } from './top-bar.tsx';
import { ErrorBoundary, UnexpectedErrorDialog } from './unexpected-error.tsx';
import { useShortcuts } from './use-shortcuts.ts';
import { ProjectActions, WindowActions } from './window-actions.tsx';
import { createZones } from './zones.ts';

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
  const [zones] = useState(() => createZones(document));
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);
  useShortcuts(zones, openMenu);
  useEffect(() => zones.watch(), [zones]);
  useMenuOfTheSystem();

  const onError = app.messages.unexpected;
  return (
    // Tests wait for "ready": the service has answered.
    <div className="app-window" data-state={connection}>
      <WindowActions zones={zones} />
      {session ? (
        <SessionProvider value={session} key={session.sessionId}>
          <ProjectActions />
          <TopBar isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen} />
          <ErrorBoundary onError={onError}>
            <Layout />
          </ErrorBoundary>
        </SessionProvider>
      ) : (
        <>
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
    const report = () => {
      const state = app.actions.menuState();
      const text = JSON.stringify(state);
      if (text === last) return;
      last = text;
      app.shell.reportMenu(state);
    };
    report();
    return app.actions.store.subscribe(report);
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
