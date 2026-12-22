import type { PageDef } from '@platform/extension-api/ui';
import { ElementsTable } from './architecture-tables.tsx';

export const elementsPage: PageDef = {
  id: 'architecture.elements',
  title: { key: 'page.elements' },
  icon: 'view-table',
  shows: ['element'],
  tableOf: 'element',
  creates: { action: 'object.new-element' },
  content: ElementsTable,
};
