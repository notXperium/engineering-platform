import { componentTexts } from '@platform/texts';
import { Popover } from 'radix-ui';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { classes } from './classes.ts';
import { LetsEscapeThrough } from './fading.tsx';
import { FieldError, FormRow, ReadOnlySign } from './field.tsx';
import { useOverlayRoot } from './overlay-root.ts';
import { ScrollArea } from './scroll-area.tsx';
import { Tag } from './tag.tsx';

export interface Option {
  readonly value: string;
  readonly label: string;
  readonly icon?: IconName;
  readonly disabled?: boolean;
}

interface Shared {
  readonly label: string;
  /** Only read aloud, for a label that stands elsewhere. */
  readonly hideLabel?: boolean;
  readonly options: readonly Option[];
  readonly placeholder?: string;
  readonly error?: string;
  readonly readOnly?: boolean;
  readonly disabled?: boolean;
}

export interface SelectProps extends Shared {
  readonly value: string | undefined;
  readonly onChange: (value: string) => void;
}

export interface MultiSelectProps extends Shared {
  readonly values: readonly string[];
  /** In the order of the options. */
  readonly onChange: (values: readonly string[]) => void;
}

/** More options than this, and the list begins with a field to search in. */
const WITHOUT_SEARCH = 10;
/** A pause this long ends a word that is typed to jump to an option. */
const TYPING_PAUSE = tokens['motion.delay.waiting'];

/** One value out of a fixed list. Not for two values that take effect at once: that is a switch. */
export function Select({ value, onChange, ...shared }: SelectProps) {
  return (
    <Choice
      {...shared}
      isMultiple={false}
      chosen={value === undefined ? [] : [value]}
      onChange={([next]) => {
        if (next !== undefined && next !== value) onChange(next);
      }}
    />
  );
}

/** Several values out of a fixed list, shown as tags in the field. */
export function MultiSelect({ values, onChange, ...shared }: MultiSelectProps) {
  return <Choice {...shared} isMultiple chosen={values} onChange={onChange} />;
}

interface ChoiceProps extends Shared {
  readonly isMultiple: boolean;
  readonly chosen: readonly string[];
  readonly onChange: (values: readonly string[]) => void;
}

function Choice(props: ChoiceProps) {
  const { label, hideLabel, options, placeholder, error, isMultiple, chosen, onChange } = props;
  const { readOnly = false, disabled = false } = props;
  const id = useId();
  const errorId = `${id}-error`;
  const trigger = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isLocked = readOnly || disabled;
  const overlayRoot = useOverlayRoot();

  const toggle = (value: string) => {
    if (!isMultiple) {
      onChange([value]);
      setIsOpen(false);
      return;
    }
    const next = chosen.includes(value)
      ? chosen.filter((other) => other !== value)
      : [...chosen, value];
    const place = (one: string) => options.findIndex((option) => option.value === one);
    onChange(next.toSorted((a, b) => place(a) - place(b)));
  };
  const remove = (value: string | undefined) => {
    onChange(chosen.filter((other) => other !== value));
  };

  const labelOf = (value: string) =>
    options.find((option) => option.value === value)?.label ?? value;
  const isEmpty = chosen.length === 0;
  const [single] = chosen;

  const field = (
    <Popover.Root
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open && !isLocked);
      }}
    >
      <Popover.Anchor asChild>
        {/* Not a button: with several values it holds buttons itself. */}
        <div
          ref={trigger}
          id={id}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-disabled={disabled}
          aria-readonly={readOnly}
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          data-state={isOpen ? 'open' : 'closed'}
          className={classes(
            'field',
            isMultiple && !isEmpty && 'field--tags',
            error !== undefined && 'field--error',
            readOnly && 'field--readonly',
            disabled && 'field--disabled',
          )}
          onClick={() => {
            if (!isLocked) setIsOpen(!isOpen);
          }}
          onKeyDown={(event) => {
            if (isLocked || event.target !== event.currentTarget) return;
            if (['Enter', ' ', 'ArrowDown'].includes(event.key)) {
              event.preventDefault();
              setIsOpen(true);
            } else if (event.key === 'Backspace' && isMultiple && !isEmpty) {
              event.preventDefault();
              remove(chosen.at(-1));
            }
          }}
        >
          {isEmpty && <span className="field__value field__value--placeholder">{placeholder}</span>}
          {!isMultiple && single !== undefined && (
            <span className="field__value">{labelOf(single)}</span>
          )}
          {isMultiple &&
            chosen.map((value) => (
              <Tag
                key={value}
                text={labelOf(value)}
                {...(!isLocked && {
                  onRemove: () => {
                    remove(value);
                  },
                })}
              />
            ))}
          {readOnly ? <ReadOnlySign /> : <Icon name="chevron-down" />}
        </div>
      </Popover.Anchor>
      <Popover.Portal {...overlayRoot}>
        <Popover.Content
          className="choice-list"
          align="start"
          sideOffset={tokens['space.1']}
          collisionPadding={tokens['space.2']}
          onOpenAutoFocus={(event) => {
            // The list takes the focus itself.
            event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // This comes after the list has faded out. By then the user may have
            // gone on, for example into the next list, which must stay open.
            if (document.activeElement === document.body) trigger.current?.focus();
          }}
          onInteractOutside={(event) => {
            // The field opens and closes the list on its own.
            if (!isOpen || trigger.current?.contains(event.target as Node)) event.preventDefault();
          }}
        >
          {!isOpen && <LetsEscapeThrough />}
          <OptionList
            id={`${id}-list`}
            label={label}
            options={options}
            isMultiple={isMultiple}
            chosen={chosen}
            onPick={toggle}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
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
    <FormRow label={label}>
      {field}
      {message}
    </FormRow>
  );
}

interface OptionListProps {
  readonly id: string;
  readonly label: string;
  readonly options: readonly Option[];
  readonly isMultiple: boolean;
  readonly chosen: readonly string[];
  readonly onPick: (value: string) => void;
}

/** The focus stays on the list or on its search field; the marked option is only named. */
function OptionList({ id, label, options, isMultiple, chosen, onPick }: OptionListProps) {
  const hasSearch = options.length > WITHOUT_SEARCH;
  const [search, setSearch] = useState('');
  const wanted = search.trim().toLowerCase();
  const found = options.filter((option) => option.label.toLowerCase().includes(wanted));
  const [marked, setMarked] = useState(
    () =>
      (
        options.find(({ value }) => chosen.includes(value)) ??
        (isMultiple || chosen.length === 0 ? options.find(isUsable) : undefined)
      )?.value,
  );
  const typed = useRef({ text: '', at: 0 });
  // The search can take the marked option away.
  // A value that is no option marks none: Enter must not choose what nobody has looked at.
  const isUnknown = !isMultiple && marked === undefined && wanted === '';
  const current =
    found.find(({ value }) => value === marked) ?? (isUnknown ? undefined : found.find(isUsable));
  const optionId = (value: string) => `${id}-${value}`;

  const mark = (option: Option | undefined) => {
    if (!option) return;
    setMarked(option.value);
    document.getElementById(optionId(option.value))?.scrollIntoView({ block: 'nearest' });
  };
  const move = (step: 1 | -1) => {
    const usable = found.filter(isUsable);
    const place = usable.findIndex(({ value }) => value === current?.value);
    // Without a marked one, the arrows begin at the ends.
    const next = place < 0 && step < 0 ? -1 : place + step;
    mark(usable.at(next % usable.length));
  };
  /** Typing goes on to the next option that begins like this. */
  const jump = (letter: string, now: number) => {
    const { text, at } = typed.current;
    const word = now - at > TYPING_PAUSE ? letter : text + letter;
    typed.current = { text: word, at: now };
    const start = found.findIndex(({ value }) => value === current?.value);
    // The same letter again and again goes through all that begin with it.
    const isRepeated = [...word].every((one) => one === letter);
    const beginning = (isRepeated ? letter : word).toLowerCase();
    const after = isRepeated ? start + 1 : start;
    const inOrder = [...found.slice(after), ...found.slice(0, after)];
    mark(
      inOrder.find(
        (option) => isUsable(option) && option.label.toLowerCase().startsWith(beginning),
      ),
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event;
    const isInSearch = hasSearch;
    if (key === 'ArrowDown') move(1);
    else if (key === 'ArrowUp') move(-1);
    else if (key === 'Home' && !isInSearch) mark(found.find(isUsable));
    else if (key === 'End' && !isInSearch) mark(found.findLast(isUsable));
    else if (key === 'Enter' || (key === ' ' && !isInSearch)) {
      const [chosenOne] = chosen;
      if (current) onPick(current.value);
      // The same value once more: the list closes, and nothing changes.
      else if (chosenOne !== undefined) onPick(chosenOne);
    } else if (key.length === 1 && !isInSearch && !(event.metaKey || event.ctrlKey)) {
      jump(key, event.timeStamp);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const list = {
    role: 'listbox',
    id,
    'aria-label': label,
    'aria-multiselectable': isMultiple,
  } as const;
  const named = current && { 'aria-activedescendant': optionId(current.value) };

  return (
    <>
      {hasSearch && (
        <div className="choice-list__search">
          <Icon name="search" />
          <input
            className="field__input"
            ref={focusOnce}
            aria-label={componentTexts.search}
            aria-controls={id}
            {...named}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            onKeyDown={onKeyDown}
          />
        </div>
      )}
      {found.length === 0 ? (
        <p className="choice-list__empty">{componentTexts.noResults(search.trim())}</p>
      ) : (
        <ScrollArea>
          <div
            {...list}
            {...(!hasSearch && {
              ...named,
              tabIndex: -1,
              onKeyDown,
              ref: focusOnce,
            })}
            className="choice-list__options"
          >
            {found.map((option) => {
              const isChosen = chosen.includes(option.value);
              return (
                <div
                  key={option.value}
                  id={optionId(option.value)}
                  role="option"
                  aria-selected={isChosen}
                  aria-disabled={option.disabled}
                  className={classes('choice', !isMultiple && isChosen && 'choice--selected')}
                  {...(option.value === current?.value && { 'data-highlighted': '' })}
                  onPointerMove={() => {
                    if (isUsable(option)) setMarked(option.value);
                  }}
                  onClick={() => {
                    if (isUsable(option)) onPick(option.value);
                  }}
                >
                  {isMultiple ? (
                    <span className={classes('checkbox__box', isChosen && 'checkbox__box--on')}>
                      {isChosen && <Icon name="check" />}
                    </span>
                  ) : (
                    <span className="choice__check">{isChosen && <Icon name="check" />}</span>
                  )}
                  {option.icon && <Icon name={option.icon} />}
                  <span className="choice__text">{option.label}</span>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </>
  );
}

const isUsable = ({ disabled }: Option): boolean => disabled !== true;

/** Stays the same function, so it is called only when the list appears. */
function focusOnce(element: HTMLElement | null): void {
  element?.focus({ preventScroll: true });
}
