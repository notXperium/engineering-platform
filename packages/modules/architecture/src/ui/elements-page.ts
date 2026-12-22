import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const elementsPage: PageDef = {
  id: 'architecture.elements',
  title: { key: 'page.elements' },
  icon: 'view-table',
  shows: ['element'],
  tableOf: 'element',
};
