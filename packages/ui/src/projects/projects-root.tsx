import { useEffect, useLayoutEffect, useRef } from 'react';
import { useAction, useApp, useAppState } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';
import { ProjectDialogs } from './dialogs.tsx';

/** Always there, with and without an open project: the actions about projects and their dialogs. */
export function ProjectsRoot() {
  const app = useApp();
  const { projects, store } = app;
  const session = useAppState((state) => state.session);
  useAction('project.new', {
    run: () => {
      projects.show({ kind: 'create' });
    },
  });
  useAction('help.save-diagnostics', {
    run: () => {
      projects.show({ kind: 'diagnostics' });
    },
  });
  // For the dialog about an unexpected error, which has the check box itself.
  useEffect(() => {
    store.setState({
      saveDiagnostics: (options) => {
        leave(projects.saveDiagnostics(options));
      },
    });
  }, [store, projects]);
  useFocusAfterChange(session);
  return (
    <>
      {session && <SessionActions session={session} />}
      <ProjectDialogs />
    </>
  );
}

function SessionActions({ session }: { readonly session: Session }) {
  const app = useApp();
  const { projects } = app;
  const { projectId } = session;
  const open = (page: string) => ({
    run: () => {
      app.openPage(page);
    },
  });
  useAction('project.switch', open('projects'));
  useAction('project.settings', open('project-settings'));
  useAction('app.settings', open('settings'));
  useAction('project.close', {
    run: () => {
      leave(app.closeProject().then(() => undefined));
    },
  });
  useAction('project.restore-backup', {
    run: () => {
      leave(projects.offerBackups(projectId));
    },
  });
  useAction('session.save', {
    run: () => {
      leave(session.save());
    },
  });
  return null;
}

/**
 * What had the focus goes away with its project, or with the list. The keys go
 * on in the view that comes instead. If nothing had it, nothing gets it, as at
 * the start of the window.
 */
function useFocusAfterChange(session: Session | undefined): void {
  const { zones, store, projects } = useApp();
  const last = useRef(session);
  const hadFocus = useRef(false);
  useEffect(
    () =>
      // Told before the window is drawn anew.
      store.subscribe((now, before) => {
        if (now.session === before.session) return;
        // A button that waits has given the focus away.
        const isOpening = projects.store.getState().opening !== undefined;
        hadFocus.current = isOpening || document.activeElement !== document.body;
      }),
    [store, projects],
  );
  useLayoutEffect(() => {
    if (last.current === session) return;
    last.current = session;
    const { activeElement } = document;
    const isGone = activeElement === document.body || activeElement?.closest('.dialog') !== null;
    if (hadFocus.current && isGone) zones.focus('workspace');
  }, [session, zones]);
}
