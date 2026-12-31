// The window as a whole: connection, project, actions, messages. The parts on
// the screen read from the stores in here and call its functions.

import { titleOf, type Id } from '@platform/core/model';
import type { ModuleModel } from '@platform/extension-api/model';
import type { ModuleUi, NavArea, NavEntry, PageDef } from '@platform/extension-api/ui';
import { PROTOCOL_VERSION, type AppInfo, type Channel } from '@platform/protocol';
import { noticeTexts, type System } from '@platform/texts';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { createActionRegistry, type ActionRegistry } from '../actions/registry.ts';
import { createMessages, type Messages } from '../messages/messages.ts';
import { createServiceClient, type ServiceClient } from '../service-client.ts';
import { framePages } from '../projects/frame-pages.ts';
import { createProjects, type Projects } from '../projects/projects.ts';
import { actionsAt, isWithinReach } from '../window/reach.ts';
import { createZones, type Zones } from '../window/zones.ts';
import { createLeaving } from './leaving.ts';
import { leave, openSession, type OpenedSession, type Session } from './session.ts';
import { defaultAppearance, type Appearance, type Shell } from './shell.ts';
import { visibleContributions } from './visibility.ts';

export interface AppOptions {
  /** Connection to the service. */
  readonly channel: Channel;
  readonly shell: Shell;
  readonly system: System;
  /** User-interface sides of all modules. */
  readonly moduleUis: readonly ModuleUi[];
  /** Entries "model" of all modules. */
  readonly moduleModels: readonly ModuleModel[];
}

export interface AppState {
  /** "ready" once the service has answered. */
  readonly connection: 'loading' | 'ready' | 'failed';
  readonly info: AppInfo | undefined;
  readonly session: Session | undefined;
  readonly appearance: Appearance;
  /**
   * Saves the diagnostics file, for the dialog about an unexpected error. The
   * user says in a dialog of the system where it goes.
   */
  readonly saveDiagnostics: ((options: { readonly includeProject: boolean }) => void) | undefined;
}

/** The areas of the navigation, from top to bottom (docs/design.md, section 7.2). */
export const areas = ['projects', 'system', 'engineering', 'history'] as const;
export type Area = (typeof areas)[number];

export interface App {
  readonly system: System;
  readonly client: ServiceClient;
  readonly shell: Shell;
  readonly store: StoreApi<AppState>;
  readonly actions: ActionRegistry;
  readonly messages: Messages;
  /** Moves the focus between the zones: after "Open", for example, to "inspector". */
  readonly zones: Zones;
  readonly moduleUis: readonly ModuleUi[];
  readonly moduleModels: readonly ModuleModel[];
  /** The list of projects and everything that is done to one of them from there. */
  readonly projects: Projects;
  /**
   * Opens the project and closes the one before. If it fails, nothing changes;
   * the caller tells why. Gives the project that is open now: still the one
   * before, if that could not be closed or the user did not want it.
   */
  readonly openProject: (projectId: string) => Promise<OpenedSession>;
  /** false if the project stays open; the user then knows why. */
  readonly closeProject: () => Promise<boolean>;
  readonly setAppearance: (change: Partial<Appearance>) => void;
  /** Pages of the visible modules and of the window itself. */
  readonly page: (id: string) => PageDef | undefined;
  /** The views of an area, in their order. */
  readonly viewsOf: (area: Area) => readonly NavEntry[];
  /** Opens the view of the area that was used last, or its first one. */
  readonly openArea: (area: Area) => void;
  readonly openPage: (id: string) => void;
  /** Shows objects: in the active view if it can, otherwise as "Open" does. */
  readonly show: (ids: readonly Id[]) => void;
  /** For the view on the screen: "Show" means it, which is more than a selection. */
  readonly onShow: (listener: (ids: readonly Id[]) => void) => () => void;
}

export function createApp(options: AppOptions): App {
  const { channel, shell, system, moduleUis, moduleModels } = options;
  const client = createServiceClient(channel);
  const actions = createActionRegistry(system);
  const messages = createMessages();
  const store = createStore<AppState>(() => ({
    connection: 'loading',
    info: undefined,
    session: undefined,
    appearance: defaultAppearance,
    saveDiagnostics: undefined,
  }));

  channel.onClose(() => {
    store.setState({ connection: 'failed' });
  });

  const showListeners = new Set<(ids: readonly Id[]) => void>();
  const tellShown = (ids: readonly Id[]) => {
    for (const listener of showListeners) {
      try {
        listener(ids);
      } catch (cause) {
        // The object is selected all the same, and nobody misses the error.
        queueMicrotask(() => {
          throw cause;
        });
      }
    }
  };

  const isModuleVisible = (module: string) =>
    store.getState().session?.store.getState().visible.isModuleVisible(module) ?? true;

  const page: App['page'] = (id) =>
    framePages.find((one) => one.id === id) ??
    visibleContributions(moduleUis, isModuleVisible, (ui) => ui.pages).find((one) => one.id === id);

  const viewsOf: App['viewsOf'] = (area) =>
    visibleContributions(moduleUis, isModuleVisible, (ui) =>
      ui.navigation?.filter((entry) => entry.area === (area as NavArea)),
    );

  const openPage: App['openPage'] = (id) => {
    const { session } = store.getState();
    if (!session || !page(id)) return;
    const area = areas.find((one) => viewsOf(one).some((view) => view.page === id));
    session.frame.openPage(id);
    if (area) {
      session.frame.setState(({ lastPages }) => ({ lastPages: { ...lastPages, [area]: id } }));
    }
  };

  const setSession = (session: Session | undefined) => {
    store.getState().session?.dispose();
    store.setState({ session });
    actions.setProjectOpen(session !== undefined);
  };

  const projects = createProjects({ client, messages, system, app: () => app });
  const leaving = createLeaving({ client, messages, askToDiscard: projects.askToDiscard });

  const open: App['openProject'] = async (projectId) => {
    const before = store.getState().session;
    if (before?.projectId === projectId) return { ok: true, session: before };
    const opened = await openSession({
      client,
      projectId,
      modules: moduleModels,
      messages,
      onStep: (session, objects) => {
        // A step nobody can see on the active view is shown by selecting what it touched.
        const { activeTab } = session.frame.getState();
        const shows = (activeTab === null ? undefined : page(activeTab)?.shows) ?? [];
        const { graph } = session.store.getState();
        const types = objects.map((id) => graph.object(id)?.type ?? '');
        const [first] = objects;
        // It is on the screen already, in the inspector.
        if (session.store.getState().selection.some((id) => objects.includes(id))) return;
        if (first !== undefined && !types.some((type) => shows.includes(type))) {
          session.select([first]);
        }
      },
    });
    if (!opened.ok) return opened;
    if (before && !(await leaving.close(before))) {
      opened.session.dispose();
      const { sessionId, store: other } = opened.session;
      const closed = await client.call('projects.close', { sessionId });
      if (!closed.ok) {
        const sentence = noticeTexts.cannotClose(titleOf(other.getState().graph.project) ?? '');
        messages.refused(closed.error, { sentence });
      }
      return { ok: true, session: before };
    }
    setSession(opened.session);
    // The first time, the window would be empty.
    const { tabs, lastPages } = opened.session.frame.getState();
    if (tabs.length === 0 && Object.keys(lastPages).length === 0) app.openArea('system');
    return opened;
  };
  let lastOpening: Promise<void> = Promise.resolve();

  const app: App = {
    system,
    client,
    shell,
    store,
    actions,
    messages,
    zones: createZones(document),
    moduleUis,
    moduleModels,
    projects,
    // One after the other: a window that takes up a project can meet the user who
    // opens it. The second one then gets the same session.
    openProject: (projectId) => {
      const work = lastOpening.then(() => open(projectId));
      lastOpening = work.then(
        () => undefined,
        () => undefined,
      );
      return work;
    },
    closeProject: async () => {
      const { session } = store.getState();
      if (!session) return true;
      if (!(await leaving.close(session))) return false;
      setSession(undefined);
      return true;
    },
    setAppearance: (change) => {
      const appearance = { ...store.getState().appearance, ...change };
      store.setState({ appearance });
      shell.setAppearance(appearance);
    },
    page,
    viewsOf,
    openPage,
    openArea: (area) => {
      const { session } = store.getState();
      const last = session?.frame.getState().lastPages[area];
      const views = viewsOf(area);
      const target = views.find((view) => view.page === last) ?? views[0];
      openPage(target?.page ?? area);
    },
    show: (ids) => {
      const { session } = store.getState();
      const { graph } = session?.store.getState().visible ?? {};
      const types = ids.map((id) => graph?.object(id)?.type).filter((type) => type !== undefined);
      const [type] = types;
      if (!session || type === undefined) return;
      session.select(ids);
      const { activeTab } = session.frame.getState();
      if (activeTab !== null && page(activeTab)?.shows?.includes(type)) {
        tellShown(ids);
        return;
      }
      const table = visibleContributions(moduleUis, isModuleVisible, (ui) => ui.pages).find(
        (one) => one.tableOf === type,
      );
      if (table) openPage(table.id);
      session.frame.setState({ inspector: true });
    },
    onShow: (listener) => {
      showListeners.add(listener);
      return () => {
        showListeners.delete(listener);
      };
    },
  };

  shell.onAppearance((appearance) => {
    store.setState({ appearance });
  });
  shell.onAction((id) => {
    if (isWithinReach(actions, id)) actionsAt(actions, document.activeElement).run(id);
  });
  /**
   * The service still holds a project that this window does not know, such as one
   * whose window was closed on a Mac, and cannot write it. Only here the user can
   * see that and do something about it.
   */
  let isTakingUp = false;
  const takeUp = async (find: () => Promise<string | undefined>) => {
    const isBusy = isTakingUp || projects.store.getState().opening !== undefined;
    if (isBusy || store.getState().session) return;
    isTakingUp = true;
    const projectId = await find();
    if (projectId !== undefined && !store.getState().session) {
      const opened = await app.openProject(projectId);
      // Says at once how it stands; otherwise the banner would come only with the next try.
      if (opened.ok) {
        await client.call('session.save', { sessionId: opened.session.sessionId });
      }
    }
    isTakingUp = false;
  };
  /** A window that is opened again on a Mac goes on where the one before was closed. */
  const findOpen = async () => {
    const answer = await client.call('projects.list', null);
    const open = answer.ok ? answer.result.filter(({ isOpen }) => isOpen) : [];
    const [last] = open.toSorted((a, b) =>
      (b.lastOpened ?? '').localeCompare(a.lastOpened ?? '', 'en'),
    );
    return last?.id;
  };
  client.on('session.saveFailed', ({ sessionId }) => {
    const find = async () => {
      const held = await client.call('session.snapshot', { sessionId });
      return held.ok ? held.result.project.id : undefined;
    };
    leave(takeUp(find));
  });
  /** While the user is asked, a second time changes nothing. */
  let isEnding = false;
  const prepareEnd = async () => {
    if (isEnding) return;
    if (projects.isAsking()) {
      // About closing the project; that comes first.
      shell.end?.answer('application', false);
      return;
    }
    isEnding = true;
    const { session } = store.getState();
    const outcome = await (
      session ? leaving.prepareEnd(session) : Promise.resolve('saved' as const)
    ).catch((cause: unknown) => {
      // A mistake in here must not keep the application from ever ending. The
      // service still writes what it has.
      console.error(cause);
      return 'saved' as const;
    });
    isEnding = false;
    if (outcome === 'discarded') setSession(undefined);
    shell.end?.answer('application', outcome !== 'stays');
  };
  const prepareClose = async () => {
    const { session } = store.getState();
    const isHandedOver = await (session ? leaving.takeOver(session) : Promise.resolve(true)).catch(
      (cause: unknown) => {
        console.error(cause);
        return true;
      },
    );
    // Never under a question that the user has not answered yet.
    shell.end?.answer('window', isHandedOver && !projects.isAsking());
  };
  shell.end?.onAsked((target) => {
    leave(target === 'window' ? prepareClose() : prepareEnd());
  });
  // A listener that fails leaves the copy of the model behind (service-client.ts).
  client.onListenerError((cause) => {
    console.error(cause);
    messages.unexpected();
    const { session } = store.getState();
    if (session) leave(session.refresh());
  });

  leave(
    client.call('app.info', null).then((answer) => {
      if (!answer.ok) {
        store.setState({ connection: 'failed' });
        return;
      }
      store.setState({ connection: 'ready', info: answer.result });
      // Window and service come from the same build (02-befehle.md, section 8, rule 6).
      if (answer.result.protocolVersion !== PROTOCOL_VERSION) messages.unexpected();
      leave(takeUp(findOpen));
    }),
  );

  return app;
}
