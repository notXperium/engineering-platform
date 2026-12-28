import { componentTexts } from '@platform/texts';
import { useId, useRef, useState, type ReactNode, type Ref } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';
import { Tooltip } from './tooltip.tsx';

export interface FormRowProps {
  readonly label: string;
  /** Identifier of the control that the label belongs to. */
  readonly controlId?: string;
  readonly children: ReactNode;
}

/** A label above a control, in a form. */
export function FormRow({ label, controlId, children }: FormRowProps) {
  return (
    <div className="form-row">
      <label className="form-row__label" htmlFor={controlId}>
        {label}
      </label>
      {children}
    </div>
  );
}

/** Why a value does not fit, below its field. */
export function FieldError({ id, text }: { readonly id?: string; readonly text: string }) {
  return (
    <div className="field-message" id={id} role="alert">
      <Icon name="problem" />
      <span>{text}</span>
    </div>
  );
}

export interface TextFieldProps {
  /** Always there; with `hideLabel` it is only read aloud, for a label that stands elsewhere. */
  readonly label: string;
  readonly hideLabel?: boolean;
  readonly value: string;
  /**
   * The user is done: Enter, or the focus leaves the field. In a field with
   * several lines, Enter needs the main key. Not called if nothing changed.
   */
  readonly onCommit: (value: string) => void;
  /** Every change while typing, also back to the old value: the time to take back `error`. */
  readonly onEdit?: (value: string) => void;
  readonly kind?: 'text' | 'multiline' | 'number' | 'date';
  /** Says what can be entered. */
  readonly placeholder?: string;
  readonly icon?: IconName;
  /** Why the value does not fit, in one sentence. The refused text then stays in the field. */
  readonly error?: string;
  readonly readOnly?: boolean;
  readonly disabled?: boolean;
  /** At the right end, after a line: the choice of the unit. */
  readonly unit?: ReactNode;
  readonly ref?: Ref<HTMLInputElement & HTMLTextAreaElement>;
}

export function TextField(props: TextFieldProps) {
  const { label, hideLabel, value, onCommit, onEdit, kind = 'text', placeholder, icon } = props;
  const { error, readOnly = false, disabled = false, unit, ref } = props;
  const id = useId();
  const errorId = `${id}-error`;
  /** What the user has typed and not handed over yet. */
  const [draft, setDraft] = useState<string>();
  /** What was handed over last. If it was refused, the user goes on from there. */
  const [sent, setSent] = useState<string>();
  /** Leaving the field with Escape must not hand anything over. */
  const isDiscarded = useRef(false);

  const shown = draft ?? (error === undefined ? undefined : sent) ?? value;
  const commit = () => {
    if (draft === undefined || isDiscarded.current) return;
    setDraft(undefined);
    setSent(draft);
    if (draft !== value) onCommit(draft);
  };

  const control = {
    id,
    ref,
    className: 'field__input',
    value: shown,
    placeholder,
    readOnly,
    disabled,
    'aria-label': hideLabel ? label : undefined,
    'aria-invalid': error !== undefined,
    // It would be lost with the field (state/leaving.ts).
    'data-refused-input': error !== undefined && shown !== value ? '' : undefined,
    'aria-describedby': error === undefined ? undefined : errorId,
    onChange: (event: { readonly target: { readonly value: string } }) => {
      isDiscarded.current = false;
      setDraft(event.target.value);
      onEdit?.(event.target.value);
    },
    onBlur: commit,
    onKeyDown: (event: React.KeyboardEvent) => {
      const { key, metaKey, ctrlKey, nativeEvent } = event;
      // Enter ends the input of a sign that is put together from several keys.
      if (nativeEvent.isComposing) return;
      if (key === 'Enter' && (kind !== 'multiline' || metaKey || ctrlKey)) commit();
      else if (key === 'Escape' && shown !== value) {
        // Taken: nobody else may react to this Escape.
        event.preventDefault();
        isDiscarded.current = true;
        setDraft(undefined);
        setSent(undefined);
        onEdit?.(value);
      }
    },
  };

  const field = (
    <div
      className={classes(
        'field',
        kind === 'multiline' && 'field--multiline',
        kind === 'number' && 'field--number',
        error !== undefined && 'field--error',
        readOnly && 'field--readonly',
        disabled && 'field--disabled',
      )}
    >
      {icon && <Icon name={icon} />}
      {kind === 'multiline' ? (
        <textarea {...control} rows={3} />
      ) : (
        <input {...control} type="text" autoComplete="off" spellCheck={false} />
      )}
      {readOnly && <ReadOnlySign />}
      {!readOnly && kind === 'date' && <Icon name="calendar" />}
      {unit}
    </div>
  );
  const message = error !== undefined && <FieldError id={errorId} text={error} />;
  if (hideLabel) {
    return (
      <div className="form-row">
        {field}
        {message}
      </div>
    );
  }
  return (
    <FormRow label={label} controlId={id}>
      {field}
      {message}
    </FormRow>
  );
}

export function ReadOnlySign() {
  return (
    <Tooltip text={componentTexts.readOnly}>
      <span className="icon-slot">
        <Icon name="locked" />
      </span>
    </Tooltip>
  );
}
