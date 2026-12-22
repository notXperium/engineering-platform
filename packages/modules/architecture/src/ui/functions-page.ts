import type { PageDef } from '@platform/extension-api/ui';
import { FunctionsTable } from './architecture-tables.tsx';

export const functionsPage: PageDef = {
  id: 'architecture.functions',
  title: { key: 'page.functions' },
  icon: 'view-table',
  shows: ['function'],
  tableOf: 'function',
  creates: {},
  content: FunctionsTable,
};
