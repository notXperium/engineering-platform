// Which actions somebody has registered, and how they stand. Menu, shortcuts
// and buttons read from here; the command palette and the context menu (AP11)
// do so as well.

import { actionTexts, withDetail, type System } from '@platform/texts';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { appActions, isAppAction, type AppActionId } from './app-actions.ts';
import type { MenuItemState, MenuState } from './app-menu.ts';
import { matchesShortcut, shortcutsFor, type KeyPress, type Shortcut } from './shortcuts.ts';
import type { ShortcutSet } from './shortcuts.ts';

/** What a part of the window says about an action it carries out. */
export interface ActionHandler {
  readonly run: () => void;
  /** Default: true. */
  readonly enabled?: boolean;
  /** For an action that switches something on and off, or picks one of several. */
  readonly checked?: boolean;
  /** What "Undo" would take back. */
  readonly detail?: string;
  /**
   * The view on the screen shows only a part of what is selected, and only that
   * part is meant. The panels beside the view leave such a handler out.
   */
  readonly isPartial?: boolean;
}

/** An action that is not in the menu of the stage brings its name and shortcuts along. */
export interface OwnAction extends ActionHandler {
  readonly title: string;
  readonly shortcuts?: ShortcutSet;
}

export interface ActionState extends MenuItemState {
  readonly id: string;
  /** "Undo: Rename element" */
  readonly label: string;
  /** For the system the window runs on. */
  readonly shortcuts: readonly Shortcut[];
}

interface RegistryState {
  readonly hasProject: boolean;
  /** For each action all who have registered it. The last one counts. */
  readonly handlers: ReadonlyMap<string, readonly (ActionHandler | OwnAction)[]>;
}

/** How an action stands, and the way to carry it out, for one place in the window. */
export interface ActionAccess {
  readonly state: (id: string) => ActionState;
  /** Carries it out, if it is on. */
  readonly run: (id: string) => boolean;
}

export interface ActionRegistry extends ActionAccess {
  readonly system: System;
  readonly store: StoreApi<RegistryState>;
  /**
   * Gives an action its effect until the function that this returns is called.
   * Whoever registers later goes first, so a view can take over an action
   * while it is on the screen.
   */
  readonly register: (id: AppActionId, handler: ActionHandler) => () => void;
  readonly registerOwn: (id: string, action: OwnAction) => () => void;
  readonly setProjectOpen: (isOpen: boolean) => void;
  /**
   * For inspector and review: they are about everything that is selected, also
   * about what the view on the screen does not show.
   */
  readonly beside: ActionAccess;
  /** Every action that is known, for the palette. */
  readonly all: () => readonly ActionState[];
  /** Default: as the view on the screen has it. */
  readonly menuState: (access?: ActionAccess) => MenuState;
  /** The action behind a pressed key, whether it is on or not. */
  find(press: KeyPress): { readonly id: string; readonly shortcut: Shortcut } | undefined;
}

export function createActionRegistry(system: System): ActionRegistry {
  const store = createStore<RegistryState>(() => ({ hasProject: false, handlers: new Map() }));

  const register = (id: string, handler: ActionHandler | OwnAction) => {
    const change = (update: (now: readonly (ActionHandler | OwnAction)[]) => ActionHandler[]) => {
      store.setState(({ handlers }) => {
        const next = new Map(handlers);
        const those = update(handlers.get(id) ?? []);
        if (those.length > 0) next.set(id, those);
        else next.delete(id);
        return { handlers: next };
      });
    };
    change((now) => [...now, handler]);
    return () => {
      change((now) => now.filter((other) => other !== handler));
    };
  };

  type FindHandler = (id: string) => ActionHandler | OwnAction | undefined;
  const handlerOf: FindHandler = (id) => store.getState().handlers.get(id)?.at(-1);
  const handlerBeside: FindHandler = (id) =>
    store
      .getState()
      .handlers.get(id)
      ?.findLast(({ isPartial }) => isPartial !== true);

  const stateOf = (id: string, handler: ActionHandler | OwnAction | undefined): ActionState => {
    const known = isAppAction(id) ? appActions[id] : undefined;
    const own = handler && 'title' in handler ? handler : undefined;
    const isBlocked = known?.needsProject === true && !store.getState().hasProject;
    const { enabled = true, checked, detail } = handler ?? { enabled: false };
    return {
      id,
      label: withDetail(isAppAction(id) ? actionTexts[id] : (own?.title ?? id), detail),
      shortcuts: shortcutsFor(known?.shortcuts ?? own?.shortcuts, system),
      enabled: handler !== undefined && enabled && !isBlocked,
      ...(checked !== undefined && { checked }),
      ...(detail !== undefined && { detail }),
    };
  };

  const accessBy = (find: FindHandler): ActionAccess => ({
    state: (id) => stateOf(id, find(id)),
    run: (id) => {
      const handler = find(id);
      if (!stateOf(id, handler).enabled) return false;
      handler?.run();
      return true;
    },
  });
  const { state, run } = accessBy(handlerOf);
  const ids = () => [...new Set([...Object.keys(appActions), ...store.getState().handlers.keys()])];

  return {
    system,
    store,
    register,
    registerOwn: register,
    setProjectOpen: (hasProject) => {
      store.setState({ hasProject });
    },
    state,
    beside: accessBy(handlerBeside),
    all: () => ids().map(state),
    menuState: (access = { state, run }) =>
      Object.fromEntries(
        Object.keys(appActions).map((id) => {
          const { enabled, checked, detail } = access.state(id);
          return [
            id,
            { enabled, ...(checked !== undefined && { checked }), ...(detail && { detail }) },
          ];
        }),
      ),
    run,
    find: (press) => {
      for (const id of ids()) {
        const shortcut = state(id).shortcuts.find((one) => matchesShortcut(press, one, system));
        if (shortcut !== undefined) return { id, shortcut };
      }
      return undefined;
    },
  };
}
