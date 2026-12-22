// The menu of the application (docs/design.md, section 2.7), described once.
// On a Mac the main process builds the menu bar from it, elsewhere the window
// builds the menu behind the button in the top bar.

import type { menuTexts, System } from '@platform/texts';
import type { AppActionId } from './app-actions.ts';

/** What the system does by itself, with the names Electron has for it. */
export type SystemRole =
  | 'about'
  | 'services'
  | 'hide'
  | 'hideOthers'
  | 'unhide'
  | 'quit'
  | 'cut'
  | 'copy'
  | 'paste'
  | 'selectAll'
  | 'minimize'
  | 'zoom'
  | 'front';

export type MenuEntry =
  | { readonly kind: 'action'; readonly id: AppActionId }
  | { readonly kind: 'system'; readonly role: SystemRole }
  | { readonly kind: 'separator' }
  | {
      readonly kind: 'submenu';
      readonly title: keyof typeof menuTexts;
      readonly entries: readonly MenuEntry[];
    };

export interface AppMenu {
  /** "app" bears the name of the application. */
  readonly title: 'app' | keyof typeof menuTexts;
  readonly entries: readonly MenuEntry[];
}

const action = (id: AppActionId): MenuEntry => ({ kind: 'action', id });
const system = (role: SystemRole): MenuEntry => ({ kind: 'system', role });
const separator: MenuEntry = { kind: 'separator' };

export function appMenus(on: System): readonly AppMenu[] {
  const elsewhere = (...entries: readonly MenuEntry[]) => (on === 'mac' ? [] : entries);
  const menus: readonly AppMenu[] = [
    {
      title: 'app',
      entries: [
        system('about'),
        separator,
        action('app.settings'),
        separator,
        system('services'),
        separator,
        system('hide'),
        system('hideOthers'),
        system('unhide'),
        separator,
        system('quit'),
      ],
    },
    {
      title: 'file',
      entries: [
        action('object.new-element'),
        action('object.new-requirement'),
        action('object.new-note'),
        separator,
        action('project.new'),
        action('project.switch'),
        action('project.settings'),
        action('project.close'),
        separator,
        action('tab.close'),
        ...elsewhere(separator, action('app.settings'), separator, system('quit')),
      ],
    },
    {
      title: 'edit',
      entries: [
        action('edit.undo'),
        action('edit.redo'),
        separator,
        system('cut'),
        system('copy'),
        system('paste'),
        system('selectAll'),
        separator,
        action('edit.find'),
        separator,
        action('object.rename'),
        action('object.delete'),
        action('object.link-to'),
        action('object.copy-key'),
      ],
    },
    {
      title: 'view',
      entries: [
        action('view.navigation'),
        action('view.inspector'),
        action('view.review'),
        separator,
        action('object.show-in-graph'),
        separator,
        action('graph.zoom-in'),
        action('graph.zoom-out'),
        action('graph.actual-size'),
        action('graph.zoom-to-fit'),
        action('graph.arrange'),
        separator,
        {
          kind: 'submenu',
          title: 'theme',
          entries: [action('theme.system'), action('theme.light'), action('theme.dark')],
        },
        {
          kind: 'submenu',
          title: 'interfaceSize',
          entries: [
            action('interface-size.90'),
            action('interface-size.100'),
            action('interface-size.110'),
            action('interface-size.125'),
            action('interface-size.150'),
          ],
        },
        separator,
        action('window.full-screen'),
      ],
    },
    {
      title: 'go',
      entries: [
        action('go.search'),
        separator,
        action('go.projects'),
        action('go.system'),
        action('go.engineering'),
        action('go.history'),
        separator,
        action('tab.next'),
        action('tab.previous'),
        separator,
        action('pane.next'),
        action('pane.previous'),
      ],
    },
    { title: 'window', entries: [system('minimize'), system('zoom'), separator, system('front')] },
    {
      title: 'help',
      entries: [action('help.save-diagnostics'), ...elsewhere(separator, system('about'))],
    },
  ];
  return on === 'mac' ? menus : menus.filter(({ title }) => title !== 'app' && title !== 'window');
}

/** Whether an entry can be used and how it looks right now. */
export interface MenuItemState {
  readonly enabled: boolean;
  /** Missing if the entry is nothing that is on or off. */
  readonly checked?: boolean;
  /** What "Undo" would take back: "Rename element". */
  readonly detail?: string;
}

export type MenuState = Readonly<Partial<Record<AppActionId, MenuItemState>>>;
