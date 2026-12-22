// What the module "requirements" adds to the window. AP9 gives the page its
// content.

import type { ModuleUi } from '@platform/extension-api/ui';

export const requirementsUi: ModuleUi = {
  id: 'requirements',
  navigation: [
    {
      id: 'requirements.nav.table',
      area: 'engineering',
      title: { key: 'page.requirements' },
      page: 'requirements.table',
      order: 1,
    },
  ],
  pages: [
    {
      id: 'requirements.table',
      title: { key: 'page.requirements' },
      icon: 'view-table',
      shows: ['requirement'],
      tableOf: 'requirement',
    },
  ],
};
