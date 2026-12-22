// What the module "kernel" adds to the window. Every page has a file of its own.

import type { ModuleUi } from '@platform/extension-api/ui';
import { tables } from './notes-table.tsx';
import { links, notesSection } from './notes-section.tsx';
import { notesPage } from './notes-page.ts';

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
  pages: [notesPage],
  tables,
  inspector: [notesSection],
  links,
};
