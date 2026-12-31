import type { JsonValue } from '@platform/core/model';
import { valueTexts } from '@platform/texts';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { classes } from '../components/classes.ts';
import { Menu } from '../components/menu.tsx';
import { MultiSelect, Select } from '../components/select.tsx';
import { Checkbox } from '../components/toggles.tsx';
import { Icon } from '../icons/icon.tsx';
import { useApp, useVisibleModel } from '../state/context.ts';
import { targetsOf, type Fault, type Field } from './field.ts';
import { FieldValue } from './field-value.tsx';
import { MarkdownEditor } from './markdown-editor.tsx';
import { ObjectPicker } from './object-picker.tsx';
import { SuggestionList, useSuggestionChoice, useSuggestions } from './suggestion-list.tsx';
import { chosenOf, editText, quantityOf, readText } from './value-text.ts';

/** How the user has ended the input; whoever holds the field moves the focus accordingly. */
export type FieldEndedBy =
  | 'enter'
  | 'tab'
  | 'back-tab'
  /** The focus went elsewhere. */
  | 'leave'
  /**
   * The field itself went away, with its tab or its view, while something new
   * stood in it. The value has to be saved all the same (docs/design.md, 8.3).
   */
  | 'gone'
  /** A click on an entry of a list. */
  | 'pick';

export interface FieldInputProps {
  readonly field: Field;
  /** How the object is called, for a message that comes when the field is no longer there. */
  readonly objectName?: string | undefined;
  /** What stands in the object now. */
  readonly value: JsonValue | undefined;
  /** From `faultOf`: the input begins with what stands in the file. */
  readonly fault?: Fault | undefined;
  /** What the user has typed to begin: it takes the place of the value. */
  readonly start?: string | undefined;
  /** Identifier of the sentence that says why the last value was refused, while it is shown. */
  readonly errorId?: string | undefined;
  /**
   * The user is done. `value` is the new value, null empties the field; without
   * it, nothing is to be changed. The input stays as it is until it is taken
   * away, so a refused value can be corrected.
   */
  readonly onFinish: (by: FieldEndedBy, value?: JsonValue | null) => void;
  readonly onCancel: () => void;
  /** Why the typed text is no value of this type; undefined as soon as it changes. */
  readonly onProblem: (sentence: string | undefined) => void;
}

/**
 * The input for a value, by its data type (docs/design.md, 11.4). It has no
 * edge and no message of its own: cell and inspector draw them. It takes the
 * focus when it appears.
 */
export function FieldInput(props: FieldInputProps) {
  switch (props.field.kind) {
    case 'text':
      return <MarkdownInput {...props} />;
    case 'quantity':
      return <QuantityInput {...props} />;
    case 'choice':
    case 'state':
    case 'phase':
      return <ChoiceInput {...props} />;
    case 'choices':
      return <ChoicesInput {...props} />;
    case 'boolean':
      return <BooleanInput {...props} />;
    case 'object':
      return <ObjectInput {...props} />;
    case 'key':
    case 'string':
    case 'integer':
    case 'number':
    case 'date':
    case 'datetime':
      return <TextInput {...props} />;
    case 'objects':
    case 'other':
      // Read-only: nobody asks for an input.
      return <FieldValue field={props.field} value={props.value} fault={props.fault} />;
  }
}

/** The text that is typed, and what becomes of it. */
function useTyping(props: FieldInputProps, unit?: string) {
  const { field, objectName, value, fault, start, errorId, onProblem } = props;
  const { messages } = useApp();
  /** Given up or handed over: what stands in the field needs nobody any more. */
  const isSettled = useRef(false);
  const onFinish: FieldInputProps['onFinish'] = (...end) => {
    isSettled.current = true;
    props.onFinish(...end);
  };
  const before = fault ? (fault.raw ?? '') : editText(field, value);
  const [text, setText] = useState(start ?? before);
  const quantity = quantityOf(value);
  const isTouched = text !== before || (unit !== undefined && unit !== quantity?.unit);
  /** `instead`: a suggestion that takes the place of the typed text. */
  const finish = (by: FieldEndedBy, instead = text) => {
    // Enter also confirms a value that does not fit as it stands there.
    if (!isTouched && instead === text && (!fault || by !== 'enter')) {
      onFinish(by);
      return;
    }
    // Refused already, and nothing has changed since.
    if (by === 'leave' && errorId !== undefined) return;
    // Beside a number that nobody has touched, the unit can have changed.
    const isStored = !fault && instead === before;
    const reading = readText(field, instead, unit, isStored);
    if (!reading.ok) {
      // Without the field, there is no other place to say it.
      if (by === 'gone') {
        const text = valueTexts.notChanged(field.name, reading.sentence, objectName);
        messages.toast({ kind: 'refusal', text });
      } else onProblem(reading.sentence);
      return;
    }
    // Whether it is a total stays as it was.
    const isTotal = quantity?.isTotal === true && reading.value !== null;
    const next = isTotal
      ? { ...(reading.value as Readonly<Record<string, JsonValue>>), basis: 'total' }
      : reading.value;
    if (isSame(next, value)) onFinish(by);
    else onFinish(by, next);
  };
  // A reason that is shown has been read; the text it is about was not lost silently.
  useWhenGone(() => {
    if (isTouched && !isSettled.current && errorId === undefined) finish('gone');
  });
  return {
    text,
    isTyped: text !== before,
    edit: (next: string) => {
      // Corrected after the service had refused it.
      if (errorId !== undefined) isSettled.current = false;
      setText(next);
      onProblem(undefined);
    },
    finish,
    cancel: () => {
      isSettled.current = true;
      props.onCancel();
    },
  };
}

/** Calls the function once the component is taken away, with what it knew last. */
function useWhenGone(act: () => void): void {
  const latest = useRef(act);
  useLayoutEffect(() => {
    latest.current = act;
  });
  useEffect(
    () => () => {
      latest.current();
    },
    [],
  );
}

/** Whether both are the same value, in whichever order their parts stand. */
function isSame(next: JsonValue | null, value: JsonValue | undefined): boolean {
  if (next === null || value === undefined) return next === null && value === undefined;
  if (typeof next !== 'object' || typeof value !== 'object' || value === null) {
    return next === value;
  }
  const parts = (one: object) => JSON.stringify(Object.entries(one).sort());
  return parts(next) === parts(value);
}

/** Enter, Tab and Escape in a field with one line. */
function onKeyOf(finish: (by: FieldEndedBy) => void, onCancel: () => void) {
  return (event: KeyboardEvent) => {
    // Enter ends the input of a sign that is put together from several keys.
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      finish('enter');
    } else if (event.key === 'Tab') {
      // Whoever holds the field says where the focus goes; the browser would go on from there.
      event.preventDefault();
      finish(event.shiftKey ? 'back-tab' : 'tab');
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onCancel();
    }
  };
}

function TextInput(props: FieldInputProps) {
  const { field, start, errorId } = props;
  const { text, isTyped, edit, finish, cancel } = useTyping(props);
  const choice = useSuggestionChoice(useSuggestions(field), text, isTyped);
  const onKey = onKeyOf((by) => {
    finish(by, choice.marked ?? text);
  }, cancel);
  const input = useStart(start);
  const isNumber = field.kind === 'integer' || field.kind === 'number';
  const isMoment = field.kind === 'date' || field.kind === 'datetime';
  return (
    <Around onLeave={() => finish('leave')}>
      <SuggestionList
        label={field.name}
        choice={choice}
        onPick={(one) => {
          edit(one);
          finish('pick', one);
        }}
      >
        <input
          ref={input}
          className={classes('field-input', isNumber && 'field-input--number')}
          type="text"
          autoComplete="off"
          spellCheck={false}
          {...choice.input}
          aria-label={field.name}
          aria-invalid={errorId !== undefined}
          aria-describedby={errorId}
          {...refusedInput(errorId)}
          value={text}
          onChange={(event) => {
            edit(event.target.value);
          }}
          onKeyDown={(event) => {
            if (choice.onKeyDown(event)) event.preventDefault();
            else onKey(event);
          }}
        />
      </SuggestionList>
      {isMoment && <Icon name="calendar" />}
    </Around>
  );
}

function MarkdownInput(props: FieldInputProps) {
  const { field, errorId } = props;
  const { text, edit, finish, cancel } = useTyping(props);
  return (
    <Around
      isRefused={errorId !== undefined}
      onLeave={() => finish('leave')}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        event.preventDefault();
        finish(event.shiftKey ? 'back-tab' : 'tab');
      }}
    >
      <MarkdownEditor
        label={field.name}
        value={text}
        onEdit={edit}
        onCommit={() => {
          finish('enter');
        }}
        onCancel={cancel}
        errorId={errorId}
      />
    </Around>
  );
}

/** The number, and its unit at the right end. The unit can be typed behind the number as well. */
function QuantityInput(props: FieldInputProps) {
  const { field, value, start, errorId } = props;
  const [unit, setUnit] = useState(quantityOf(value)?.unit ?? field.units[0] ?? '');
  const [isOpen, setIsOpen] = useState(false);
  const { text, edit, finish, cancel } = useTyping(props, unit);
  const input = useStart(start);
  const onKey = onKeyOf(finish, cancel);
  return (
    <Around onLeave={() => finish('leave')}>
      <input
        ref={input}
        className="field-input field-input--number"
        type="text"
        autoComplete="off"
        spellCheck={false}
        aria-label={field.name}
        aria-invalid={errorId !== undefined}
        aria-describedby={errorId}
        {...refusedInput(errorId)}
        value={text}
        onChange={(event) => {
          edit(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && field.units.length > 1) {
            event.preventDefault();
            setIsOpen(true);
          } else onKey(event);
        }}
      />
      {field.units.length > 1 ? (
        <Menu
          align="end"
          open={isOpen}
          onOpenChange={setIsOpen}
          items={field.units.map((one) => ({
            kind: 'action',
            label: one,
            checked: one === unit,
            run: () => {
              setUnit(one);
              input.current?.focus();
            },
          }))}
        >
          <button
            type="button"
            className="field-unit"
            // The arrow down in the field opens it as well.
            tabIndex={-1}
            aria-label={`${valueTexts.unit}: ${unit}`}
          >
            {unit}
            <Icon name="chevron-down" />
          </button>
        </Menu>
      ) : (
        <span className="field-unit">{unit}</span>
      )}
    </Around>
  );
}

const NONE = '';

function ChoiceInput(props: FieldInputProps) {
  const { field, value, start, onFinish, onCancel, onProblem } = props;
  const options = field.required
    ? field.options
    : [{ value: NONE, label: valueTexts.none }, ...field.options];
  const picked = useRef<string>(undefined);
  return (
    <OpenList
      start={start}
      onCancel={onCancel}
      onDone={(by) => {
        const next = picked.current;
        picked.current = undefined;
        if (next !== undefined) onFinish(by === 'leave' ? 'pick' : by, next === NONE ? null : next);
        else if (by !== 'gone') onFinish(by);
      }}
    >
      <Select
        label={field.name}
        hideLabel
        options={options}
        value={typeof value === 'string' ? value : NONE}
        onChange={(next) => {
          picked.current = next;
          onProblem(undefined);
        }}
      />
    </OpenList>
  );
}

/** Several values are one change: they are handed over once the list is closed. */
function ChoicesInput(props: FieldInputProps) {
  const { field, value, fault, start, onFinish, onCancel, onProblem } = props;
  const before = chosenOf(field, value);
  const [chosen, setChosen] = useState(before);
  const latest = useRef(before);
  return (
    <OpenList
      start={start}
      isMultiple
      onCancel={onCancel}
      onDone={(by) => {
        const next = latest.current;
        const isSameList =
          next.length === before.length && next.every((one) => before.includes(one));
        if (isSameList && by === 'gone') return;
        if (isSameList && !(fault && by === 'enter')) onFinish(by);
        else onFinish(by, next.length === 0 ? null : next);
      }}
    >
      <MultiSelect
        label={field.name}
        hideLabel
        options={field.options}
        values={chosen}
        onChange={(next) => {
          latest.current = next;
          setChosen(next);
          onProblem(undefined);
        }}
      />
    </OpenList>
  );
}

function BooleanInput({ field, value, onFinish, onCancel }: FieldInputProps) {
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    frame.current?.querySelector<HTMLElement>('[role="checkbox"]')?.focus();
  }, []);
  return (
    <Around
      onLeave={() => {
        onFinish('leave');
      }}
      onKeyDown={onKeyOf(onFinish, onCancel)}
    >
      <div ref={frame}>
        <Checkbox
          label={field.name}
          checked={value === true}
          onChange={(checked) => {
            onFinish('pick', checked ? true : null);
          }}
        />
      </div>
    </Around>
  );
}

function ObjectInput(props: FieldInputProps) {
  const { field, value, fault, onFinish, onCancel, onProblem } = props;
  const { graph } = useVisibleModel();
  const isDone = useRef(false);
  const finish = (next?: JsonValue | null) => {
    isDone.current = true;
    onProblem(undefined);
    onFinish('pick', next);
  };
  return (
    <ObjectPicker
      open
      onOpenChange={(open) => {
        if (!open && !isDone.current) onCancel();
      }}
      placeholder={valueTexts.choose(field.name)}
      objects={targetsOf(graph, field)}
      onPick={(id) => {
        if (id === value) finish();
        else finish(id);
      }}
      {...(!field.required && {
        onClear: () => {
          finish(value === undefined ? undefined : null);
        },
      })}
    >
      <div className="field-edit">
        <FieldValue field={field} value={value} fault={fault} />
      </div>
    </ObjectPicker>
  );
}

// ------------------------------------------------------------------ the frame

/** The field takes the focus: a value as a whole, so that typing replaces it. */
function useStart(start: string | undefined) {
  const input = useRef<HTMLInputElement>(null);
  const isTyped = start !== undefined;
  useEffect(() => {
    const { current } = input;
    current?.focus();
    if (isTyped) current?.setSelectionRange(current.value.length, current.value.length);
    else current?.select();
  }, [isTyped]);
  return input;
}

interface AroundProps {
  readonly children: ReactNode;
  readonly onLeave: () => void;
  readonly onKeyDown?: (event: KeyboardEvent) => void;
  /** For an input that comes from elsewhere and cannot carry the mark itself. */
  readonly isRefused?: boolean;
}

/** The refused text still stands there and would be lost with the field (state/leaving.ts). */
const refusedInput = (errorId: string | undefined) =>
  errorId === undefined ? {} : { 'data-refused-input': '' };

/**
 * Notices when the focus leaves the field for good. A list that belongs to it
 * lies elsewhere in the page, but React passes its events on to here.
 */
function Around({ children, onLeave, onKeyDown, isRefused }: AroundProps) {
  const frame = useRef<HTMLDivElement>(null);
  const pause = useRef<number>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(pause.current);
    },
    [],
  );
  return (
    <div
      ref={frame}
      className="field-edit"
      data-refused-input={isRefused ? '' : undefined}
      onKeyDown={onKeyDown}
      onFocus={() => {
        window.clearTimeout(pause.current);
      }}
      onBlur={() => {
        window.clearTimeout(pause.current);
        pause.current = window.setTimeout(() => {
          // The whole window has lost the focus; it comes back to the field.
          if (!frame.current?.contains(document.activeElement)) onLeave();
        });
      }}
    >
      {children}
    </div>
  );
}

interface OpenListProps {
  readonly start: string | undefined;
  readonly isMultiple?: boolean;
  readonly onCancel: () => void;
  /** The list is closed, or the user goes on. */
  readonly onDone: (by: FieldEndedBy) => void;
  readonly children: ReactNode;
}

/** A choice whose list opens at once, and with which the input ends. */
function OpenList({ start, isMultiple = false, onCancel, onDone, children }: OpenListProps) {
  const frame = useRef<HTMLDivElement>(null);
  const isOver = useRef(false);
  const lastKey = useRef<string>(undefined);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const trigger = frame.current?.querySelector<HTMLElement>('[role="combobox"]');
    if (!trigger) return undefined;
    trigger.focus();
    trigger.click();
    // Typing on the cell goes on in the list: it jumps to the entry.
    const typed = window.setTimeout(() => {
      if (start === undefined || start === '') return;
      document.activeElement?.dispatchEvent(
        new window.KeyboardEvent('keydown', { key: start, bubbles: true, cancelable: true }),
      );
    });
    const closed = new MutationObserver(() => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      if (isOpen || isOver.current) {
        // Opened once more, after its value was refused.
        if (isOpen) isOver.current = false;
        return;
      }
      isOver.current = true;
      done.current(lastKey.current === 'Enter' ? 'enter' : 'leave');
    });
    closed.observe(trigger, { attributeFilter: ['aria-expanded'] });
    return () => {
      window.clearTimeout(typed);
      closed.disconnect();
    };
  }, [start]);

  useWhenGone(() => {
    if (!isOver.current) onDone('gone');
  });

  const end = (by: FieldEndedBy) => {
    if (isOver.current) return;
    isOver.current = true;
    onDone(by);
  };
  return (
    <div
      ref={frame}
      className="field-edit"
      onPointerDownCapture={() => {
        lastKey.current = undefined;
      }}
      onMouseDown={(event) => {
        // The cross of a tag goes away with its tag, and the focus must not go with it.
        if (event.target instanceof Element && event.target.closest('button')) {
          event.preventDefault();
        }
      }}
      onKeyDownCapture={(event) => {
        lastKey.current = event.key;
        const isSearching = event.target instanceof HTMLInputElement;
        if (event.key === 'Escape') {
          isOver.current = true;
          event.preventDefault();
          event.stopPropagation();
          onCancel();
        } else if (event.key === 'Tab') {
          event.preventDefault();
          end(event.shiftKey ? 'back-tab' : 'tab');
        } else if (event.key === 'Enter' && isMultiple && !isSearching) {
          // The space bar picks; Enter takes over what is picked.
          event.preventDefault();
          event.stopPropagation();
          end('enter');
        }
      }}
    >
      {children}
    </div>
  );
}
