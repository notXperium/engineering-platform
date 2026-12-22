import type { JsonValue } from '@platform/core/model';
import { fieldName, inspectorTexts } from '@platform/texts';
import { useId, useRef, type ReactNode } from 'react';
import { Button } from '../components/button.tsx';
import { classes } from '../components/classes.ts';
import { FieldError, ReadOnlySign } from '../components/field.tsx';
import { Switch } from '../components/toggles.tsx';
import type { Fault, Field } from '../fields/field.ts';
import { FieldInput } from '../fields/field-input.tsx';
import { FieldValue } from '../fields/field-value.tsx';
import { Icon } from '../icons/icon.tsx';
import { MarkdownText } from './markdown-text.tsx';
import { useEditing, type Saved } from './use-editing.ts';

export interface PropertyRowProps {
  readonly field: Field;
  readonly value: JsonValue | undefined;
  readonly fault?: Fault | undefined;
  /** Of several objects: their values differ. */
  readonly isMixed?: boolean;
  /** The value in the file can be taken away, although the field cannot be edited. */
  readonly canClear?: boolean;
  readonly objectName?: string | undefined;
  readonly onSave: (value: JsonValue | null) => Promise<Saved>;
}

/**
 * A field of an object (docs/design.md, 11.3): the value looks like text and
 * becomes the input of its data type when it is clicked.
 */
export function PropertyRow(props: PropertyRowProps) {
  const { field, value, fault, isMixed = false, objectName, onSave } = props;
  const { canClear = !field.readOnly && !field.required } = props;
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  const rest = useRef<HTMLDivElement>(null);
  // A choice shows what stands there now, so it shows that the values differ.
  const isList = ['choice', 'state', 'phase'].includes(field.kind);
  const editing = useEditing({
    field,
    value: isMixed && isList ? inspectorTexts.mixed : value,
    fault,
    objectName,
    onSave,
    row,
    rest,
  });
  const { input, sentence, total } = editing;
  const isBlock = field.kind === 'text';
  const isEmpty = isMixed || (value === undefined && !fault);

  return (
    <div
      ref={row}
      className={classes('prop', isBlock && 'prop--block')}
      data-field={field.path}
      onKeyDown={(event) => {
        // The row itself says where Tab leads to, once the value is stored.
        if (input && event.key === 'Tab') event.preventDefault();
      }}
      onBlur={({ relatedTarget, currentTarget }) => {
        if (!currentTarget.contains(relatedTarget)) editing.leaveRow();
      }}
    >
      <span className="prop__label" id={`${id}-label`}>
        {field.name}
      </span>
      {input ? (
        <div
          className={classes(
            'prop__value prop__value--editing',
            input.sentence !== undefined && 'prop__value--error',
          )}
        >
          <FieldInput {...editing.inputProps(`${id}-why`)} />
        </div>
      ) : (
        <div
          ref={rest}
          id={`${id}-value`}
          // A text can hold links, and a reference is one. A button must not hold them.
          role={isBlock || field.readOnly || field.kind === 'object' ? 'group' : 'button'}
          tabIndex={field.readOnly ? -1 : 0}
          aria-labelledby={`${id}-label ${id}-value`}
          aria-describedby={sentence === undefined ? undefined : `${id}-why`}
          className={classes(
            'prop__value',
            isEmpty && 'prop__value--empty',
            fault && 'prop__value--error',
            field.readOnly && 'prop__value--readonly',
          )}
          onClick={(event) => {
            const picked = window.getSelection();
            // Marking a text to copy it is no wish to change it.
            const isMarking =
              picked?.isCollapsed === false && event.currentTarget.contains(picked.anchorNode);
            if (!isMarking) editing.begin();
          }}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            editing.begin();
          }}
        >
          <Shown {...{ field, value, fault, isMixed }} />
          {field.readOnly ? (
            <ReadOnlySign />
          ) : (
            <Icon name={isList || field.kind === 'choices' ? 'chevron-down' : 'edit'} />
          )}
        </div>
      )}
      {(sentence !== undefined || total) && (
        <div
          className="prop__below"
          onMouseDown={(event) => {
            // The field keeps the focus, and with it what was typed.
            if (input) event.preventDefault();
          }}
        >
          {sentence !== undefined && <FieldError id={`${id}-why`} text={sentence} />}
          {fault && !input && (
            <>
              {!field.readOnly && (
                <Button small label={inspectorTexts.replace} onClick={editing.begin} />
              )}
              {canClear && fault.raw !== undefined && (
                <Button small label={inspectorTexts.clear} onClick={editing.clear} />
              )}
            </>
          )}
          {total && (
            <Switch
              label={fieldName('props.metrics.basis', field.type)}
              checked={total.isOn}
              onChange={total.change}
            />
          )}
        </div>
      )}
    </div>
  );
}

function Shown(props: Pick<PropertyRowProps, 'field' | 'value' | 'fault' | 'isMixed'>): ReactNode {
  const { field, value, fault, isMixed } = props;
  if (isMixed) return inspectorTexts.mixed;
  // What is wrong with it stands below, not in a tooltip.
  // As in the file: "5" with its marks is a text, and no number.
  if (fault && value !== undefined) {
    return <code className="prop__raw">{JSON.stringify(value)}</code>;
  }
  if (value === undefined || fault) return inspectorTexts.add(field.name);
  if (field.kind === 'text' && typeof value === 'string') return <MarkdownText text={value} />;
  return <FieldValue field={field} value={value} />;
}
