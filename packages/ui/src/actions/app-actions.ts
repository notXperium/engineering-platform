// Every action of the stage with its shortcuts (docs/design.md, sections 2.7
// and 14.4). What an action does, says whoever registers it.

import type { actionTexts } from '@platform/texts';
import type { ShortcutSet } from './shortcuts.ts';

export type AppActionId = keyof typeof actionTexts;

export interface AppAction {
  /** Off as long as no project is open, whoever has registered it. */
  readonly needsProject: boolean;
  readonly shortcuts?: ShortcutSet;
}

const both = (...shortcuts: readonly string[]): ShortcutSet => ({
  mac: shortcuts,
  windows: shortcuts,
});
const always = (shortcuts?: ShortcutSet): AppAction => ({
  needsProject: false,
  ...(shortcuts && { shortcuts }),
});
const inProject = (shortcuts?: ShortcutSet): AppAction => ({
  needsProject: true,
  ...(shortcuts && { shortcuts }),
});

export const appActions: Readonly<Record<AppActionId, AppAction>> = {
  'app.settings': always(both('Mod+Comma')),

  'object.new-element': inProject(both('Mod+N')),
  'object.new-requirement': inProject(),
  'object.new-note': inProject(),
  'project.new': always(),
  'project.switch': always(both('Mod+O')),
  'project.settings': inProject(),
  'project.close': inProject(),
  'project.restore-backup': always(),
  'tab.close': always(both('Mod+W')),

  'edit.undo': inProject(both('Mod+Z')),
  'edit.redo': inProject({ mac: ['Mod+Shift+Z'], windows: ['Mod+Y', 'Mod+Shift+Z'] }),
  'edit.find': inProject(both('Mod+F')),
  'object.rename': inProject(both('F2')),
  'object.delete': inProject({ mac: ['Backspace', 'Delete'], windows: ['Delete'] }),
  'object.link-to': inProject(both('Mod+L')),
  'object.copy-key': inProject(),

  'view.navigation': inProject(both('Mod+B')),
  'view.inspector': inProject(both('Mod+Shift+B')),
  'view.review': inProject(both('Mod+J')),
  'object.show-in-graph': inProject(both('Mod+G')),
  'graph.zoom-in': inProject(both('Mod+Plus')),
  'graph.zoom-out': inProject(both('Mod+Minus')),
  'graph.actual-size': inProject(both('Mod+0')),
  'graph.zoom-to-fit': inProject(both('Shift+1')),
  'graph.arrange': inProject(both('Mod+Shift+L')),
  'theme.system': always(),
  'theme.light': always(),
  'theme.dark': always(),
  'interface-size.90': always(),
  'interface-size.100': always(),
  'interface-size.110': always(),
  'interface-size.125': always(),
  'interface-size.150': always(),
  'window.full-screen': always({ mac: ['Ctrl+Mod+F'], windows: ['F11'] }),

  'go.search': always(both('Mod+K')),
  'go.projects': always(both('Mod+1')),
  'go.system': inProject(both('Mod+2')),
  'go.engineering': inProject(both('Mod+3')),
  'go.history': inProject(both('Mod+4')),
  'tab.next': always(both('Ctrl+Tab')),
  'tab.previous': always(both('Ctrl+Shift+Tab')),
  'pane.next': always(both('F6')),
  'pane.previous': always(both('Shift+F6')),

  'help.save-diagnostics': always(),
  'session.save': inProject(),
};

export function isAppAction(id: string): id is AppActionId {
  return Object.hasOwn(appActions, id);
}
