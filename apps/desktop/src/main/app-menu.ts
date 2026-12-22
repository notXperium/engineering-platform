import { actionTexts, appName, menuTexts, systemItemTexts, withDetail } from '@platform/texts';
import {
  accelerator,
  appActions,
  appMenus,
  shortcutsFor,
  type AppMenu,
  type MenuEntry,
} from '@platform/ui/menu';
import type { MenuItemConstructorOptions } from 'electron';
import type { MenuItems } from '../shared/shell-messages.ts';

/**
 * The menu bar of a Mac (docs/design.md, section 2.7), from the same
 * description as the menu in the window. What an entry does, the window
 * decides: `pick` only tells it which one it was.
 */
export function menuTemplate(
  items: MenuItems,
  pick: (action: string) => void,
): MenuItemConstructorOptions[] {
  return appMenus('mac').map((menu) => ({
    label: menu.title === 'app' ? appName : menuTexts[menu.title],
    ...roleOf(menu),
    submenu: menu.entries.map((entry) => templateOf(entry, items, pick)),
  }));
}

/** macOS adds its own entries to these two, such as the list of windows. */
function roleOf({ title }: AppMenu): MenuItemConstructorOptions {
  if (title === 'window') return { role: 'windowMenu' };
  return title === 'help' ? { role: 'help' } : {};
}

function templateOf(
  entry: MenuEntry,
  items: MenuItems,
  pick: (action: string) => void,
): MenuItemConstructorOptions {
  if (entry.kind === 'separator') return { type: 'separator' };
  if (entry.kind === 'submenu') {
    return {
      label: menuTexts[entry.title],
      submenu: entry.entries.map((inner) => templateOf(inner, items, pick)),
    };
  }
  if (entry.kind === 'system') {
    const { role } = entry;
    // For the others the system has the words.
    const isNamedHere = ['cut', 'copy', 'paste', 'selectAll'].includes(role);
    return {
      role,
      ...(isNamedHere && { label: systemItemTexts[role as keyof typeof systemItemTexts] }),
    };
  }
  const { id } = entry;
  // Until the window has reported, nothing can be picked.
  const { enabled, checked, detail } = items[id] ?? { enabled: false };
  const [shortcut] = shortcutsFor(appActions[id].shortcuts, 'mac');
  return {
    id,
    label: withDetail(actionTexts[id], detail),
    enabled,
    ...(checked !== undefined && { type: 'checkbox', checked }),
    ...(shortcut !== undefined && { accelerator: accelerator(shortcut) }),
    click: () => {
      pick(id);
    },
  };
}
