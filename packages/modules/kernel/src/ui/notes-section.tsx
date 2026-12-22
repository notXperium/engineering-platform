import type { InspectorSection } from '@platform/extension-api/ui';
import type { Id, ModelObject } from '@platform/core/model';
import { NotesSection } from '@platform/ui';

const writeNote = (text: string, about: Id) => ({
  name: 'note.create',
  input: { text, about: [about] },
});

function Notes({ object }: { readonly object: ModelObject }) {
  return <NotesSection object={object} relation="concerns" create={writeNote} />;
}

/** The notes about an object: always the last section (docs/design.md, 11.2). */
export const notesSection: InspectorSection = {
  id: 'kernel.notes-about',
  title: { key: 'page.notes' },
  order: 1000,
  types: ['element', 'function', 'interface', 'requirement', 'note'],
  content: Notes,
};
