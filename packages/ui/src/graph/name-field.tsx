import { commonFieldTexts } from '@platform/texts';
import { useLayoutEffect, useRef, useState } from 'react';
import { FieldError } from '../components/field.tsx';
import { leave } from '../state/session.ts';
import { useEditor, useEditorState } from './editor-context.ts';

export interface NameFieldProps {
  readonly id: string;
  /** Marked from the start, so that typing replaces it. */
  readonly value: string;
}

/** The title of a box or a line, changed right where it stands. */
export function NameField({ id, value }: NameFieldProps) {
  const editor = useEditor();
  const error = useEditorState(({ naming }) => (naming?.id === id ? naming.error : undefined));
  // What was typed while the field was on its way replaces the name as well.
  const [text, setText] = useState(() => editor.earlyKeys() || value);
  const input = useRef<HTMLInputElement>(null);
  /** Enter and leaving the field come one after the other. */
  const isBusy = useRef(false);
  const refused = useRef<string>(undefined);

  useLayoutEffect(() => {
    input.current?.focus({ preventScroll: true });
    if (editor.earlyKeys() === '') input.current?.select();
    editor.endEarlyKeys();
  }, [editor]);

  const submit = async () => {
    if (isBusy.current) return;
    isBusy.current = true;
    await editor.submitName(text);
    isBusy.current = false;
    // If it is still here, the text was refused.
    refused.current = text;
  };

  return (
    <span className="g-name nodrag nopan nokey">
      <input
        ref={input}
        className="g-name__input"
        aria-label={commonFieldTexts.title}
        aria-invalid={error !== undefined}
        // It would be lost if the project were closed now (state/leaving.ts).
        data-refused-input={error === undefined ? undefined : ''}
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
        onBlur={() => {
          // Another application came to the front; the user comes back to it.
          if (!document.hasFocus()) return;
          // Who leaves a refused text as it is gives it up.
          if (error !== undefined && refused.current === text) editor.cancelNaming();
          else leave(submit());
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Enter') leave(submit());
          if (event.key !== 'Escape') return;
          event.preventDefault();
          isBusy.current = true;
          editor.cancelNaming();
        }}
      />
      {error !== undefined && (
        <span className="g-name__error">
          <FieldError text={error} />
        </span>
      )}
    </span>
  );
}
