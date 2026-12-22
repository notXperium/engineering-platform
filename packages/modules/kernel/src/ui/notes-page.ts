import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const notesPage: PageDef = {
  id: 'kernel.notes',
  title: { key: 'page.notes' },
  icon: 'view-table',
  shows: ['note'],
  tableOf: 'note',
};
