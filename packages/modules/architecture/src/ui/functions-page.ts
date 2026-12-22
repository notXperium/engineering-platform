import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const functionsPage: PageDef = {
  id: 'architecture.functions',
  title: { key: 'page.functions' },
  icon: 'view-table',
  shows: ['function'],
  tableOf: 'function',
};
