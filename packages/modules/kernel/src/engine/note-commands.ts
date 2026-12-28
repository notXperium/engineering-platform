import {
  createLink,
  createObject,
  defineCommand,
  idInput,
  issue,
  refuse,
  requireObject,
} from '@platform/core/engine';
import { z } from '@platform/core/model';

/** The longest title an object may have (01-datenschema.md, section 5). */
const MAX_TITLE = 200;

/** Writes a note and links it with everything it is about, in one step. */
export const createNote = defineCommand({
  name: 'note.create',
  module: 'kernel',
  input: z.strictObject({
    text: z.string(),
    about: z.array(idInput).optional(),
    date: z.string().optional(),
    id: idInput.optional(),
  }),
  run(tx, { text, about = [], date, id }) {
    const { title, description } = splitText(text);
    if (title === '') refuse('constraint', [issue('constraint', 'required', { path: ['text'] })]);
    for (const target of about) requireObject(tx, target, 'about');
    const props = date === undefined ? {} : { date };
    const note = createObject(tx, { type: 'note', id, title, description, props });
    for (const target of new Set(about)) {
      createLink(tx, { type: 'concerns', source: note.id, target });
    }
    return note;
  },
  label: () => ({ key: 'command.note.create' }),
});

/** The first line is the title. What of it does not fit, and all other lines, are the text. */
function splitText(text: string): { readonly title: string; readonly description: string } {
  // The length counts in the form in which the title is stored.
  const [first = '', ...others] = text
    .trim()
    .normalize('NFC')
    .split(/\r\n?|\n/);
  const line = first.trimEnd();
  const title = line.slice(0, lengthOfTitle(line)).trimEnd();
  const rest = line.slice(title.length).trimStart();
  return { title, description: [...(rest === '' ? [] : [rest]), ...others].join('\n') };
}

/** Never cuts a character in half that takes up two places. */
function lengthOfTitle(line: string): number {
  if (line.length <= MAX_TITLE) return line.length;
  const isHalf = (line.codePointAt(MAX_TITLE - 1) ?? 0) > 0xffff;
  return isHalf ? MAX_TITLE - 1 : MAX_TITLE;
}
