import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const requirementsPage: PageDef = {
  id: 'requirements.table',
  title: { key: 'page.requirements' },
  icon: 'view-table',
  shows: ['requirement'],
  tableOf: 'requirement',
};
