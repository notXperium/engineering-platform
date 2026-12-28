// Names of actions and menus (docs/design.md, sections 2.7 and 17.6). The keys
// are the identifiers of the actions in packages/ui.

import { appName } from './app-name.ts';
import type { System } from './system.ts';

export const actionTexts = {
  'app.settings': 'Settings',

  'object.new-element': 'New element',
  'object.new-requirement': 'New requirement',
  'object.new-note': 'New note',
  'project.new': 'New project',
  'project.switch': 'Switch project',
  'project.settings': 'Project settings',
  'project.close': 'Close project',
  'project.restore-backup': 'Restore backup',
  'tab.close': 'Close tab',

  'edit.undo': 'Undo',
  'edit.redo': 'Redo',
  'edit.find': 'Find in view',
  'object.rename': 'Rename',
  'object.delete': 'Delete',
  'object.link-to': 'Link to',
  'object.copy-key': 'Copy key',

  'view.navigation': 'Navigation',
  'view.inspector': 'Inspector',
  'view.review': 'Review',
  'object.show-in-graph': 'Show in graph',
  'graph.zoom-in': 'Zoom in',
  'graph.zoom-out': 'Zoom out',
  'graph.actual-size': 'Actual size',
  'graph.zoom-to-fit': 'Zoom to fit',
  'graph.arrange': 'Arrange graph',
  'theme.system': 'System',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'interface-size.90': '90 %',
  'interface-size.100': '100 %',
  'interface-size.110': '110 %',
  'interface-size.125': '125 %',
  'interface-size.150': '150 %',
  'window.full-screen': 'Enter full screen',

  'go.search': 'Search or run a command',
  'go.projects': 'Projects',
  'go.system': 'System',
  'go.engineering': 'Engineering',
  'go.history': 'History',
  'tab.next': 'Next tab',
  'tab.previous': 'Previous tab',
  'pane.next': 'Next pane',
  'pane.previous': 'Previous pane',

  'help.save-diagnostics': 'Save diagnostics file',
  'session.save': 'Try again',
} as const;

/** "Undo: Rename element". Without anything to take back, the plain name. */
export function withDetail(action: string, detail?: string): string {
  return detail === undefined ? action : `${action}: ${detail}`;
}

export const menuTexts = {
  file: 'File',
  edit: 'Edit',
  view: 'View',
  go: 'Go',
  window: 'Window',
  help: 'Help',
  theme: 'Theme',
  interfaceSize: 'Interface size',
} as const;

/** Entries that the system carries out and that the application names itself. */
export const systemItemTexts = {
  cut: 'Cut',
  copy: 'Copy',
  paste: 'Paste',
  selectAll: 'Select all',
  about: `About ${appName}`,
  quit: 'Exit',
} as const;

/** The program of the system that shows files has a name of its own on each. */
export const revealFileTexts: Readonly<Record<System, string>> = {
  mac: 'Show in Finder',
  windows: 'Show in File Explorer',
};
