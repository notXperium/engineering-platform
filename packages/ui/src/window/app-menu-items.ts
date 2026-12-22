// The menu of the application behind the button in the top bar, where the
// system has no menu bar (docs/design.md, 2.5 and 2.7).

import { menuTexts, systemItemTexts } from '@platform/texts';
import { appMenus, type MenuEntry, type SystemRole } from '../actions/app-menu.ts';
import { shortcutText } from '../actions/shortcuts.ts';
import type { MenuItem } from '../components/menu.tsx';
import type { App } from '../state/app.ts';
import type { ShellTask } from '../state/shell.ts';

const systemShortcuts: Readonly<Partial<Record<SystemRole, string>>> = {
  cut: 'Mod+X',
  copy: 'Mod+C',
  paste: 'Mod+V',
  selectAll: 'Mod+A',
  quit: 'Alt+F4',
};

export function appMenuItems(app: App): readonly MenuItem[] {
  return appMenus(app.system).map(({ title, entries }) => ({
    kind: 'submenu',
    label: title === 'app' ? '' : menuTexts[title],
    items: entries.map((entry) => itemOf(app, entry)),
  }));
}

function itemOf(app: App, entry: MenuEntry): MenuItem {
  if (entry.kind === 'separator') return entry;
  if (entry.kind === 'submenu') {
    const items = entry.entries.map((inner) => itemOf(app, inner));
    return { kind: 'submenu', label: menuTexts[entry.title], items };
  }
  if (entry.kind === 'system') {
    // The other roles stand only in the menus of a Mac, which the system draws.
    const role = entry.role as Exclude<ShellTask, 'fullScreen'>;
    const shortcut = systemShortcuts[role];
    return {
      kind: 'action',
      label: systemItemTexts[role],
      ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) }),
      run: () => {
        app.shell.run(role);
      },
    };
  }
  return actionItem(app, entry.id);
}

/** An entry for an action, as it stands right now. */
export function actionItem(app: App, id: string): MenuItem {
  const { label, shortcuts, enabled, checked } = app.actions.state(id);
  const [shortcut] = shortcuts;
  return {
    kind: 'action',
    label,
    disabled: !enabled,
    ...(checked !== undefined && { checked }),
    ...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) }),
    run: () => {
      app.actions.run(id);
    },
  };
}
