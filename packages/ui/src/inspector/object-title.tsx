import { titleOf, type ModelObject } from '@platform/core/model';
import { inspectorTexts } from '@platform/texts';
import { useId, useImperativeHandle, useRef, type Ref } from 'react';
import { classes } from '../components/classes.ts';
import { FieldError } from '../components/field.tsx';
import { fieldAt, fieldsOf, faultOf } from '../fields/field.ts';
import { FieldInput } from '../fields/field-input.tsx';
import { useSession, useSessionState } from '../state/context.ts';
import { saveObject } from './saving.ts';
import { useEditing } from './use-editing.ts';

export interface TitleHandle {
  readonly edit: () => void;
}

/** The title in the head: a click makes it a field (docs/design.md, 11.1). */
export function ObjectTitle({
  object,
  ref,
}: {
  readonly object: ModelObject;
  readonly ref?: Ref<TitleHandle>;
}) {
  const session = useSession();
  const whole = useSessionState((state) => state.graph);
  const id = useId();
  const row = useRef<HTMLDivElement>(null);
  const rest = useRef<HTMLButtonElement>(null);
  const field = fieldAt(fieldsOf(whole, object.type), 'title', object.type);
  const title = titleOf(object);
  const editing = useEditing({
    field,
    value: object.title,
    fault: faultOf(whole, object, field),
    objectName: title,
    onSave: saveObject(session, object, field),
    row,
    rest,
  });
  useImperativeHandle(ref, () => ({ edit: editing.begin }));
  const { input, sentence } = editing;
  return (
    <div
      ref={row}
      className="insp-head__title"
      onKeyDown={(event) => {
        if (input && event.key === 'Tab') event.preventDefault();
      }}
    >
      {input ? (
        <div
          className={classes(
            'insp-head__input',
            input.sentence !== undefined && 'insp-head__input--error',
          )}
        >
          <FieldInput {...editing.inputProps(`${id}-why`)} />
        </div>
      ) : (
        <h3 className="insp-head__heading">
          <button
            ref={rest}
            type="button"
            className={classes('insp-head__text', title === undefined && 'insp-head__text--empty')}
            aria-describedby={sentence === undefined ? undefined : `${id}-why`}
            onClick={editing.begin}
          >
            {title ?? inspectorTexts.add(field.name)}
          </button>
        </h3>
      )}
      {sentence !== undefined && <FieldError id={`${id}-why`} text={sentence} />}
    </div>
  );
}
