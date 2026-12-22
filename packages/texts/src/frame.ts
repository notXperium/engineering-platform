// Texts of the window around the views and of the shared components
// (docs/design.md, sections 7, 8, 12, 15 and 17).

import { quoted, type Text } from './text.ts';

/** Areas of the navigation and views (section 17.2). Modules refer to these keys. */
export const pageTexts = {
  'area.projects': 'Projects',
  'area.system': 'System',
  'area.engineering': 'Engineering',
  'area.history': 'History',
  'page.projects': 'Projects',
  'page.settings': 'Settings',
  'page.project-settings': 'Project settings',
  'page.system-graph': 'System graph',
  'page.structure': 'Structure',
  'page.elements': 'Elements',
  'page.functions': 'Functions',
  'page.interfaces': 'Interfaces',
  'page.requirements': 'Requirements',
  'page.notes': 'Notes',
} as const;

export const frameTexts = {
  hideNavigation: 'Hide navigation',
  showNavigation: 'Show navigation',
  hideInspector: 'Hide inspector',
  showInspector: 'Show inspector',
  hideList: 'Hide the list',
  showList: 'Show the list',
  menu: 'Menu',
  topBar: 'Top bar',
  navigation: 'Navigation',
  workspace: 'Workspace',
  openViews: 'Open views',
  inspector: 'Inspector',
  review: 'Review',
  moreTabs: (count: number) => `${String(count)} more`,
  resizeInspector: 'Resize the inspector',
  resizeReview: 'Resize the list',
  nothingSelected: 'Nothing selected',
  nothingSelectedHint: 'Select an object to see its properties.',
} as const;

/** Words of the shared components. */
export const componentTexts = {
  cancel: 'Cancel',
  close: 'Close',
  dismiss: 'Dismiss',
  readOnly: 'Read-only',
  remove: (name: string) => `Remove ${name}`,
  search: 'Search',
  noResults: (text: string) => `No results for ${quoted(text)}.`,
  notifications: 'Notifications',
  hidden: (count: number) => `${String(count)} hidden`,
} as const;

interface Forms {
  readonly one: string;
  readonly other: string;
}

/** The levels of a finding (section 12). */
export const severityTexts = {
  problem: 'Problem',
  warning: 'Warning',
  info: 'Note',
} as const;

const severityCounts: Readonly<Record<keyof typeof severityTexts, Forms>> = {
  problem: { one: 'problem', other: 'problems' },
  warning: { one: 'warning', other: 'warnings' },
  info: { one: 'note', other: 'notes' },
};

export const reviewTexts = {
  count: (severity: keyof typeof severityTexts, count: number) =>
    `${String(count)} ${severityCounts[severity][count === 1 ? 'one' : 'other']}`,
  nothing: 'Nothing to review',
  show: 'Show',
} as const;

/** The text behind the title of a contribution. A key without a text comes back as it is. */
export function pageText(ref: { readonly key: string }): string {
  const known: Readonly<Record<string, Text>> = pageTexts;
  const text = Object.hasOwn(known, ref.key) ? known[ref.key] : undefined;
  return typeof text === 'string' ? text : ref.key;
}
