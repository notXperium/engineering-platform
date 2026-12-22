import type { PageDef } from '@platform/extension-api/ui';
import { NotesTable } from './notes-table.tsx';

export const notesPage: PageDef = {
  id: 'kernel.notes',
  title: { key: 'page.notes' },
  icon: 'view-table',
  shows: ['note'],
  tableOf: 'note',
  creates: { action: 'object.new-note' },
  content: NotesTable,
};
