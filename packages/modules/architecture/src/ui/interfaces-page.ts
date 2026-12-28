import type { PageDef } from '@platform/extension-api/ui';
import { InterfacesTable } from './architecture-tables.tsx';

export const interfacesPage: PageDef = {
  id: 'architecture.interfaces',
  title: { key: 'page.interfaces' },
  icon: 'view-table',
  shows: ['interface'],
  tableOf: 'interface',
  content: InterfacesTable,
};
