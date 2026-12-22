import type { JsonObject, JsonValue } from '@platform/core/model';
import { valueTexts } from '@platform/texts';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { Fault, Field } from '../fields/field.ts';
import type { FieldEndedBy, FieldInputProps } from '../fields/field-input.tsx';
import { quantityOf } from '../fields/value-text.ts';
import { useApp } from '../state/context.ts';
import { leave } from '../state/session.ts';

/** Whether the value was stored, and otherwise why not, if the reason belongs to this field. */
export type Saved = { readonly ok: true } | { readonly ok: false; readonly sentence?: string };

export interface EditingOptions {
  readonly field: Field;
  readonly value: JsonValue | undefined;
  readonly fault?: Fault | undefined;
  /** How the object is called, for a message without a field to stand at. */
  readonly objectName?: string | undefined;
  /** null empties the field. */
  readonly onSave: (value: JsonValue | null) => Promise<Saved>;
  /** The whole row, with what stands below the value. */
  readonly row: RefObject<HTMLElement | null>;
  /** What takes the focus while the value is only read. */
  readonly rest: RefObject<HTMLElement | null>;
}

interface Input {
  /**
   * What stood there when the input began. If somebody else changes the value
   * meanwhile, the input still knows what the user has typed and what not.
   */
  readonly value: JsonValue | undefined;
  readonly fault: Fault | undefined;
  readonly isTotal: boolean;
  /** Why the last value was refused. */
  readonly sentence?: string | undefined;
  readonly isTouched: boolean;
}

export interface Editing {
  /** Undefined while the value is only read. */
  readonly input: Input | undefined;
  readonly begin: () => void;
  /** Takes a value away that does not fit. */
  readonly clear: () => void;
  /** For `FieldInput`. The identifier belongs to the element with the sentence. */
  readonly inputProps: (errorId: string) => FieldInputProps;
  /** Stands below the value: why it was refused, or what is wrong with it in the file. */
  readonly sentence: string | undefined;
  /** The switch "Total value" below a metric; undefined if there is none now. */
  readonly total:
    { readonly isOn: boolean; readonly change: (isTotal: boolean) => void } | undefined;
  /** The focus has left the row for good. */
  readonly leaveRow: () => void;
}

/** Turning a value into its field and back (docs/design.md, 11.3). */
export function useEditing(options: EditingOptions): Editing {
  const { field, value, fault, objectName, onSave, row, rest } = options;
  const { messages } = useApp();
  const [input, setInput] = useState<Input>();
  /** The switch stays below a metric until the focus leaves its row. */
  const [hasTotal, setHasTotal] = useState(false);
  /** Why a value that does not fit could not be taken away. */
  const [notCleared, setNotCleared] = useState<string>();
  const isBusy = useRef(false);
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
    };
  }, []);

  /** Where the focus goes as soon as the field has become a value again. */
  const goal = useRef<'rest' | 'next' | 'previous' | 'total'>(undefined);
  useLayoutEffect(() => {
    if (input || goal.current === undefined) return;
    const target = goal.current;
    goal.current = undefined;
    // The user has gone somewhere else while the service was thinking.
    const { activeElement } = document;
    const isElsewhere =
      activeElement !== document.body &&
      row.current?.contains(activeElement) === false &&
      // The list of a choice fades out; it belongs to the field.
      !activeElement?.closest('[data-radix-popper-content-wrapper]');
    if (isElsewhere) return;
    if (target === 'rest') rest.current?.focus();
    else if (target === 'total')
      row.current?.querySelector<HTMLElement>('[role="switch"]')?.focus();
    else if (rest.current) besideOf(rest.current, row.current, target === 'next' ? 1 : -1)?.focus();
  }, [input, rest, row]);

  const begin = () => {
    if (field.readOnly || input) return;
    const isTotal = quantityOf(value)?.isTotal === true;
    setInput({ value, fault, isTotal, isTouched: false });
    setHasTotal(field.kind === 'quantity');
    setNotCleared(undefined);
  };
  const close = (next: typeof goal.current) => {
    goal.current = next;
    setInput(undefined);
    if (next !== 'total') setHasTotal(false);
  };
  const save = async (next: JsonValue | null): Promise<boolean> => {
    const saved = await onSave(next);
    if (saved.ok) return true;
    const { sentence } = saved;
    if (sentence !== undefined && isGone.current) {
      const text = valueTexts.notChanged(field.name, sentence, objectName);
      messages.toast({ kind: 'refusal', text });
    }
    setInput((now) => now && { ...now, sentence, isTouched: true });
    return false;
  };
  const finish = async (now: Input, by: FieldEndedBy, typed: JsonValue | null | undefined) => {
    const next = typed === undefined ? undefined : withBasis(typed, now.isTotal);
    if (by === 'gone') {
      if (next !== undefined) await save(next);
      return;
    }
    if (isBusy.current) return;
    if (next !== undefined) {
      isBusy.current = true;
      const isSaved = await save(next);
      isBusy.current = false;
      if (!isSaved) return;
    }
    if (by === 'leave') close(undefined);
    else if (by === 'back-tab') close('previous');
    else if (by === 'tab') {
      const isMetric = field.kind === 'quantity' && quantityOf(next ?? now.value) !== undefined;
      close(isMetric && next !== null ? 'total' : 'next');
    } else close('rest');
  };

  const clear = async () => {
    const saved = await onSave(null);
    if (saved.ok) rest.current?.focus();
    else setNotCleared(saved.sentence);
  };

  const inputProps = (errorId: string): FieldInputProps => ({
    field,
    objectName,
    value: input?.value,
    fault: input?.fault,
    errorId: input?.sentence === undefined ? undefined : errorId,
    onFinish: (by, typed) => {
      if (input) leave(finish(input, by, typed));
    },
    onCancel: () => {
      close('rest');
    },
    onProblem: (sentence) => {
      setInput((now) => now && { ...now, sentence, isTouched: true });
    },
  });

  const stored = quantityOf(value);
  const total =
    hasTotal && (input ?? stored)
      ? {
          isOn: input?.isTotal ?? stored?.isTotal ?? false,
          change: (isTotal: boolean) => {
            // Without a value yet, it goes along with the first one.
            if (!stored || value === undefined) {
              setInput((now) => now && { ...now, isTotal });
              return;
            }
            const next = withBasis(value, isTotal);
            leave(
              onSave(next).then(({ ok }) => {
                if (ok) setInput((now) => now && { ...now, value: next, isTotal });
              }),
            );
          },
        }
      : undefined;

  return {
    input,
    begin,
    clear: () => {
      leave(clear());
    },
    inputProps,
    sentence: input
      ? (input.sentence ?? (input.isTouched ? undefined : input.fault?.sentence))
      : (notCleared ?? fault?.sentence),
    total,
    leaveRow: () => {
      if (!input) setHasTotal(false);
    },
  };
}

/** A metric that stands for the whole element says so; otherwise it says nothing (7.8). */
function withBasis<Value extends JsonValue | null>(value: Value, isTotal: boolean): Value;
function withBasis(value: JsonValue | null, isTotal: boolean): JsonValue | null {
  if (!quantityOf(value ?? undefined)) return value;
  const own = Object.entries(value as JsonObject).filter(([name]) => name !== 'basis');
  return Object.fromEntries(isTotal ? [...own, ['basis', 'total']] : own);
}

const stops = 'button:not(:disabled), a[href], input:not(:disabled), [tabindex]';

/** The next or the previous stop of the Tab key, outside of this row. */
function besideOf(
  element: HTMLElement,
  row: HTMLElement | null,
  step: 1 | -1,
): HTMLElement | undefined {
  const page = element.ownerDocument;
  const all = [...page.querySelectorAll<HTMLElement>(stops)].filter(
    (one) => one.tabIndex >= 0 && (one === element || !row?.contains(one)),
  );
  return all[all.indexOf(element) + step];
}
