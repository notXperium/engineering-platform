import type { TableDef } from '@platform/extension-api/ui';
import { ObjectTable } from '@platform/ui';

export function RequirementsTable() {
  return <ObjectTable type="requirement" newAction="object.new-requirement" />;
}

/** The columns that the table starts with (docs/design.md, 10.1). */
export const tables: readonly TableDef[] = [
  {
    id: 'requirements.table.requirements',
    title: { key: 'page.requirements' },
    type: 'requirement',
    columns: ['key', 'title', 'status', 'props.kind', 'props.priority', 'props.verification'],
  },
];
