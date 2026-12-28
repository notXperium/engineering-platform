import type { TableDef } from '@platform/extension-api/ui';
import { ObjectTable, type SortConfig } from '@platform/ui';

/** The latest note stands first (docs/design.md, 10.1). */
const byDate: SortConfig = { field: 'props.date', dir: 'desc' };
const createNote = (text: string) => ({ name: 'note.create', input: { text } });

export function NotesTable() {
  return <ObjectTable type="note" sort={byDate} create={createNote} newAction="object.new-note" />;
}

/** The columns that the table starts with (docs/design.md, 10.1). */
export const tables: readonly TableDef[] = [
  {
    id: 'kernel.table.notes',
    title: { key: 'page.notes' },
    type: 'note',
    columns: ['props.date', 'title'],
  },
];
