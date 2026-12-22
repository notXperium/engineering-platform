import { useEffect, useRef } from 'react';

export interface MarkdownEditorProps {
  /** Read aloud. */
  readonly label: string;
  readonly value: string;
  readonly onEdit: (value: string) => void;
  /** Main key and Enter. Leaving the field is up to whoever holds it. */
  readonly onCommit: () => void;
  /** Escape. */
  readonly onCancel: () => void;
  /** Identifier of the sentence that says why the text was refused. */
  readonly errorId?: string | undefined;
  readonly readOnly?: boolean;
}

/**
 * Several lines of Markdown (docs/design.md, 11.4). The only place that knows
 * how they are edited: today a plain field, later the editor of section 4.3.
 * It takes the focus when it appears, with the cursor at the end.
 */
export function MarkdownEditor(props: MarkdownEditorProps) {
  const { label, value, onEdit, onCommit, onCancel, errorId, readOnly = false } = props;
  const element = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const { current } = element;
    current?.focus();
    current?.setSelectionRange(current.value.length, current.value.length);
  }, []);
  return (
    <textarea
      ref={element}
      className="field-input field-input--markdown"
      aria-label={label}
      aria-invalid={errorId !== undefined}
      aria-describedby={errorId}
      readOnly={readOnly}
      spellCheck={false}
      value={value}
      onChange={(event) => {
        onEdit(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          onCommit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          onCancel();
        }
      }}
    />
  );
}
