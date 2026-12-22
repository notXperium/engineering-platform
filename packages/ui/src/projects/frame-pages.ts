import type { PageDef } from '@platform/extension-api/ui';

/**
 * Pages that belong to the window and to no module. AP7b gives them their
 * content; until then they open with nothing on them.
 */
export const framePages: readonly PageDef[] = [
  { id: 'projects', title: { key: 'page.projects' }, icon: 'projects' },
  { id: 'settings', title: { key: 'page.settings' }, icon: 'settings' },
  { id: 'project-settings', title: { key: 'page.project-settings' }, icon: 'project-settings' },
];
