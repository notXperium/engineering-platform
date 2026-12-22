// What the main process needs to build the menu of the system. Nothing in here
// may lead to React or to the window.
export { appActions, isAppAction, type AppAction, type AppActionId } from './app-actions.ts';
export {
  appMenus,
  type AppMenu,
  type MenuEntry,
  type MenuItemState,
  type MenuState,
  type SystemRole,
} from './app-menu.ts';
export {
  accelerator,
  shortcutsFor,
  shortcutText,
  type Shortcut,
  type ShortcutSet,
} from './shortcuts.ts';
