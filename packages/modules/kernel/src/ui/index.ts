// What the module "kernel" adds to the window. AP9 gives the page its content.

import type { ModuleUi } from '@platform/extension-api/ui';

export const kernelUi: ModuleUi = {
  id: 'kernel',
  navigation: [
    {
      id: 'kernel.nav.notes',
      area: 'history',
      title: { key: 'page.notes' },
      page: 'kernel.notes',
      order: 1,
    },
  ],
  pages: [
    {
      id: 'kernel.notes',
      title: { key: 'page.notes' },
      icon: 'view-table',
      shows: ['note'],
      tableOf: 'note',
    },
  ],
};
