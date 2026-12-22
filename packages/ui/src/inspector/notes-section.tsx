import { titleOf, type Id, type JsonValue, type ModelObject } from '@platform/core/model';
import { inspectorTexts } from '@platform/texts';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { FieldError } from '../components/field.tsx';
import { HiddenObjects } from '../components/object-ref.tsx';
import { Shortened } from '../components/tooltip.tsx';
import { MarkdownEditor } from '../fields/markdown-editor.tsx';
import { valueAt } from '../fields/field.ts';
import { firstLine, momentText } from '../fields/value-text.ts';
import { useGraph, useSession, useVisibleModel } from '../state/context.ts';
import { leave } from '../state/session.ts';
import { useGoTo } from './go-to.ts';
import { InspectorSection, useClaim } from './inspector-section.tsx';
import { filterOf, linkedObjects, nameOfSide, sideName } from './link-choices.ts';
import { useDraft } from './memory.ts';
import { useLinkSides } from './use-link-sides.ts';

export interface NotesSectionProps {
  readonly object: ModelObject;
  /** The relation that leads from a note to what it is about. */
  readonly relation: string;
  /** Path of the field with the moment of a note: they stand in its order. */
  readonly date: string;
  /** The command that writes a note about this object. Its input has the text as "text". */
  readonly create: (
    text: string,
    about: Id,
  ) => { readonly name: string; readonly input: JsonValue };
}

/**
 * For the module that knows notes: those about an object, the latest first
 * (docs/design.md, 11.6). Whether an object can have some, says the schema.
 */
export function NotesSection({ object, relation, date: path, create }: NotesSectionProps) {
  useClaim(sideName(relation, 'in'));
  const graph = useGraph();
  const { hiddenLinks } = useVisibleModel();
  const goTo = useGoTo();
  const side = useLinkSides(object.type).find((one) => nameOfSide(one) === `${relation}.in`);
  if (!side) return null;
  const notes = linkedObjects(graph, object.id, side)
    .map(({ other }) => ({ note: other, date: valueAt(other, path) }))
    .toSorted((a, b) => orderOf(b.date).localeCompare(orderOf(a.date), 'en'));
  const hidden = hiddenLinks(object.id, filterOf(side));
  return (
    <InspectorSection count={notes.length + hidden}>
      {notes.map(({ note, date }) => (
        <button
          key={note.id}
          type="button"
          className="note-row focus-inside"
          data-object={note.id}
          onClick={() => {
            goTo(note.id);
          }}
        >
          {typeof date === 'string' && <span className="note-row__date">{momentText(date)}</span>}
          <Shortened text={firstLine(titleOf(note) ?? '')} />
        </button>
      ))}
      {hidden > 0 && (
        <div className="link-row">
          <HiddenObjects count={hidden} />
        </div>
      )}
      <NewNote object={object} create={create} />
    </InspectorSection>
  );
}

const orderOf = (date: JsonValue | undefined): string => (typeof date === 'string' ? date : '');

/** Looks like a field and becomes the editor. What is not added yet stays with the object. */
function NewNote({ object, create }: Pick<NotesSectionProps, 'object' | 'create'>) {
  const session = useSession();
  const id = useId();
  const [draft, setDraft, keepDraft] = useDraft(object.id);
  const [isOpen, setIsOpen] = useState(false);
  const [sentence, setSentence] = useState<string>();
  const isBusy = useRef(false);
  const rest = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  // It grows at the lower end of the panel: its buttons shall be seen as well.
  useEffect(() => {
    if (isOpen) frame.current?.scrollIntoView({ block: 'nearest' });
  }, [isOpen]);

  const close = () => {
    setDraft('');
    keepDraft();
    setSentence(undefined);
    setIsOpen(false);
    window.setTimeout(() => rest.current?.focus());
  };
  const add = async () => {
    if (draft.trim() === '' || isBusy.current) return;
    isBusy.current = true;
    const { name, input } = create(draft, object.id);
    const outcome = await session.execute(name, input, ['text']);
    isBusy.current = false;
    if (outcome.ok) close();
    else setSentence(outcome.atFields['text']);
  };

  if (!isOpen) {
    return (
      <div className="note-new">
        <button
          ref={rest}
          type="button"
          className="field"
          onClick={() => {
            setIsOpen(true);
          }}
        >
          <span className={classes('field__value', draft === '' && 'field__value--placeholder')}>
            {draft === '' ? inspectorTexts.writeNote : draft.trim().split('\n')[0]}
          </span>
        </button>
      </div>
    );
  }
  return (
    <div className="note-new" ref={frame}>
      <div
        className={classes('editor', sentence !== undefined && 'editor--error')}
        // It would be lost if the project were closed now (state/leaving.ts).
        data-refused-input={sentence === undefined ? undefined : ''}
        onBlur={keepDraft}
      >
        <MarkdownEditor
          label={inspectorTexts.writeNote}
          value={draft}
          onEdit={(text) => {
            setDraft(text);
            setSentence(undefined);
          }}
          onCommit={() => {
            leave(add());
          }}
          onCancel={close}
          errorId={sentence === undefined ? undefined : id}
        />
      </div>
      {sentence !== undefined && <FieldError id={id} text={sentence} />}
      <div className="note-new__actions">
        <Button small label={inspectorTexts.cancel} onClick={close} />
        <Button
          small
          kind="primary"
          label={inspectorTexts.addNote}
          disabled={draft.trim() === ''}
          onClick={() => {
            leave(add());
          }}
        />
      </div>
    </div>
  );
}
