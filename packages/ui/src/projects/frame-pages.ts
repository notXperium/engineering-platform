import type { PageDef } from '@platform/extension-api/ui';
import { ProjectSettingsPage } from './project-settings-page.tsx';
import { ProjectsPage } from './projects-page.tsx';
import { SettingsPage } from './settings-page.tsx';

/** Pages that belong to the window and to no module. */
export const framePages: readonly PageDef[] = [
  { id: 'projects', title: { key: 'page.projects' }, icon: 'projects', content: ProjectsPage },
  { id: 'settings', title: { key: 'page.settings' }, icon: 'settings', content: SettingsPage },
  {
    id: 'project-settings',
    title: { key: 'page.project-settings' },
    icon: 'project-settings',
    content: ProjectSettingsPage,
  },
];
