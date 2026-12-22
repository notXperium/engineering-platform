import type { InspectorSection, LinkLook } from '@platform/extension-api/ui';
import type { Id, ModelObject } from '@platform/core/model';
import { NotesSection } from '@platform/ui';

const writeNote = (text: string, about: Id) => ({
  name: 'note.create',
  input: { text, about: [about] },
});

function Notes({ object }: { readonly object: ModelObject }) {
  return <NotesSection object={object} relation="concerns" date="props.date" create={writeNote} />;
}

/** What can link anything with anything comes last (docs/design.md, 11.5). */
export const links: readonly LinkLook[] = [
  { relation: 'depends-on', direction: 'out', order: 900 },
  { relation: 'depends-on', direction: 'in', order: 910 },
  { relation: 'relates-to', direction: 'out', order: 920 },
  { relation: 'concerns', direction: 'out', order: 930 },
  { relation: 'concerns', direction: 'in', order: 940 },
];

/**
 * The notes about an object: always the last section (docs/design.md, 11.2). It
 * names no types: every object can have notes that the schema allows some for.
 */
export const notesSection: InspectorSection = {
  id: 'kernel.notes-about',
  title: { key: 'page.notes' },
  order: 1000,
  content: Notes,
};
