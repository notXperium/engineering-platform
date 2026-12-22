import type { PageDef } from '@platform/extension-api/ui';

/** AP9 gives it its `content`. */
export const interfacesPage: PageDef = {
  id: 'architecture.interfaces',
  title: { key: 'page.interfaces' },
  icon: 'view-table',
  shows: ['interface'],
  tableOf: 'interface',
};
