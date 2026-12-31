// What stands in the palette without the search for objects: the views, what can
// be made, and every entry of the menu of the application (docs/design.md, 8.18).

import type { NavEntry, PageDef } from '@platform/extension-api/ui';
import {
  actionTexts,
  menuTexts,
  newText,
  pageText,
  paletteTexts,
  systemItemTexts,
} from '@platform/texts';
import type { AppActionId } from '../actions/app-actions.ts';
import { appMenus, type MenuEntry, type SystemRole } from '../actions/app-menu.ts';
import { newObjectsIn, startNewObject } from '../actions/new-object.tsx';
import { shortcutText } from '../actions/shortcuts.ts';
import type { IconName } from '../icons/icon-table.ts';
import { isIconName } from '../icons/icon.tsx';
import { areas, type App, type Area } from '../state/app.ts';
import type { Session } from '../state/session.ts';
import type { ShellTask } from '../state/shell.ts';
import { actionsAt, isWithinReach } from '../window/reach.ts';

export interface PaletteEntry {
  /** The same for the same action, wherever it stands. */
  readonly id: string;
  readonly label: string;
  /** How far the label is searched: "Undo", but not the name of the step behind it. */
  readonly searched: number;
  readonly icon: IconName;
  /** As the system writes it. */
  readonly shortcut?: string;
  readonly disabled?: boolean;
  readonly checked?: boolean;
  /** Runs once the palette is closed and the focus is back. */
  readonly run: () => void;
}

/** What has no sign of its own bears the one for "run" (docs/design.md, 6.2). */
const RUN: IconName = 'enter';
const icons: Readonly<Partial<Record<AppActionId, IconName>>> = {
  'app.settings': 'settings',
  // While their module is hidden
  'object.new-element': 'add',
  'object.new-requirement': 'add',
  'object.new-note': 'add',
  'project.new': 'add',
  'project.switch': 'projects',
  'project.settings': 'project-settings',
  'project.close': 'close',
  'tab.close': 'close',
  'edit.undo': 'undo',
  'edit.redo': 'redo',
  'edit.find': 'search',
  'object.rename': 'edit',
  'object.delete': 'trash',
  'object.link-to': 'link',
  'object.copy-key': 'copy',
  'view.navigation': 'panel-left',
  'view.inspector': 'panel-right',
  'view.review': 'panel-bottom',
  'object.show-in-graph': 'show-in-graph',
  'graph.zoom-in': 'zoom-in',
  'graph.zoom-out': 'zoom-out',
  'graph.zoom-to-fit': 'fit',
  'graph.arrange': 'arrange',
  'go.search': 'search',
  'go.projects': 'projects',
  'go.system': 'system',
  'go.engineering': 'engineering',
  'go.history': 'history',
  'help.save-diagnostics': 'diagnostics',
};

interface SystemEntry {
  readonly task: Exclude<ShellTask, 'fullScreen'>;
  readonly shortcut?: string;
  readonly icon?: IconName;
}

/**
 * What the window can ask of the system. The other entries, all of them only in
 * the menus of a Mac, are up to the system alone: "Hide", "Minimize", "Services".
 */
const systemEntries: Readonly<Partial<Record<SystemRole, SystemEntry>>> = {
  about: { task: 'about' },
  quit: { task: 'quit', shortcut: 'Alt+F4' },
  cut: { task: 'cut', shortcut: 'Mod+X' },
  copy: { task: 'copy', shortcut: 'Mod+C', icon: 'copy' },
  paste: { task: 'paste', shortcut: 'Mod+V' },
  selectAll: { task: 'selectAll', shortcut: 'Mod+A' },
};

/** The views, in the order of the navigation. */
export function viewsOf(app: App): readonly {
  readonly area: Area;
  readonly entry: NavEntry;
  readonly page: PageDef;
}[] {
  return areas.flatMap((area) =>
    app.viewsOf(area).flatMap((entry) => {
      const page = app.page(entry.page);
      return page ? [{ area, entry, page }] : [];
    }),
  );
}

export function goToEntries(app: App, session: Session): readonly PaletteEntry[] {
  const { lastPages } = session.frame.getState();
  return viewsOf(app).map(({ area, entry, page }) => {
    // The shortcut of an area opens the view that was used last, or the first one.
    const views = app.viewsOf(area);
    const target = views.find((view) => view.page === lastPages[area]) ?? views[0];
    const shortcut = target === entry ? app.actions.state(`go.${area}`).shortcuts[0] : undefined;
    const label = pageText(entry.title);
    return {
      id: `page:${page.id}`,
      label,
      searched: label.length,
      icon: isIconName(page.icon) ? page.icon : RUN,
      ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) }),
      run: () => {
        app.openPage(page.id);
      },
    };
  });
}

/** What the modules offer, such as "New requirement". */
export function createEntries(app: App, session: Session): readonly PaletteEntry[] {
  return newObjectsIn(app).map((what) => {
    if (what.action) return actionEntry(app, what.action, null);
    const label = newText(what.type);
    return {
      id: `new:${what.type}`,
      label,
      searched: label.length,
      icon: iconOf(what.type),
      run: () => {
        startNewObject(app, session, what);
      },
    };
  });
}

const iconOf = (type: string): IconName => (isIconName(type) ? type : 'add');

/** "New …" bears the icon of what it makes, everything else its own. */
function iconFor(app: App, id: AppActionId): IconName {
  const what = newObjectsIn(app).find(({ action }) => action === id);
  return what ? iconOf(what.type) : (icons[id] ?? RUN);
}

/** Every entry of the menu, "Undo" and "Redo" first. `focus` is where it was before. */
export function commandEntries(app: App, focus: Element | null): readonly PaletteEntry[] {
  const flat = (entries: readonly MenuEntry[], menu?: string): readonly PaletteEntry[] =>
    entries.flatMap((entry): readonly PaletteEntry[] => {
      switch (entry.kind) {
        case 'separator':
          return [];
        case 'submenu':
          return flat(entry.entries, menuTexts[entry.title]);
        case 'system':
          return systemEntry(app, entry.role);
        case 'action':
          return [actionEntry(app, entry.id, focus, menu)];
      }
    });
  const all = appMenus(app.system).flatMap(({ entries }) => flat(entries));
  const isStep = ({ id }: PaletteEntry) => id === 'edit.undo' || id === 'edit.redo';
  return [...all.filter(isStep), ...all.filter((entry) => !isStep(entry))];
}

function actionEntry(
  app: App,
  id: AppActionId,
  focus: Element | null,
  menu?: string,
): PaletteEntry {
  const access = actionsAt(app.actions, focus);
  const { label, shortcuts, enabled, checked } = access.state(id);
  const [shortcut] = shortcuts;
  const inside = (text: string) => (menu === undefined ? text : paletteTexts.inside(menu, text));
  return {
    id,
    label: inside(label),
    searched: inside(actionTexts[id]).length,
    icon: iconFor(app, id),
    disabled: !enabled || !isWithinReach(app.actions, id, focus),
    ...(checked !== undefined && { checked }),
    ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) }),
    run: () => {
      access.run(id);
    },
  };
}

function systemEntry(app: App, role: SystemRole): readonly PaletteEntry[] {
  const known = systemEntries[role];
  if (!known) return [];
  const { task, icon = RUN } = known;
  const isQuitOnMac = task === 'quit' && app.system === 'mac';
  const label = isQuitOnMac ? paletteTexts.quitOnMac : systemItemTexts[task];
  const shortcut = isQuitOnMac ? 'Mod+Q' : known.shortcut;
  return [
    {
      id: `system:${task}`,
      label,
      searched: label.length,
      icon,
      ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) }),
      run: () => {
        app.shell.run(task);
      },
    },
  ];
}

export interface FoundEntry {
  readonly entry: PaletteEntry;
  /** Where in its label the text stands. */
  readonly start: number;
}

/** What contains the text: first what is called like it, then what begins with it, then a word. */
export function findEntries(
  entries: readonly PaletteEntry[],
  text: string,
  most: number,
): readonly FoundEntry[] {
  const wanted = text.trim().toLowerCase();
  if (wanted === '') return [];
  const ids = new Set<string>();
  return entries
    .flatMap((entry) => {
      const name = entry.label.slice(0, entry.searched).toLowerCase();
      const start = name.indexOf(wanted);
      // "New element" is one entry, although it stands in two groups.
      if (start < 0 || ids.has(entry.id)) return [];
      ids.add(entry.id);
      const rank = name === wanted ? 0 : start === 0 ? 1 : name[start - 1] === ' ' ? 2 : 3;
      return [{ entry, start, rank }];
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, most)
    .map(({ entry, start }) => ({ entry, start }));
}
