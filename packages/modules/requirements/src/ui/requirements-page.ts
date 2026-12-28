import type { PageDef } from '@platform/extension-api/ui';
import { RequirementsTable } from './requirements-table.tsx';

export const requirementsPage: PageDef = {
  id: 'requirements.table',
  title: { key: 'page.requirements' },
  icon: 'view-table',
  shows: ['requirement'],
  tableOf: 'requirement',
  creates: { action: 'object.new-requirement' },
  content: RequirementsTable,
};
