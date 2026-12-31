import { Popover } from 'radix-ui';
import { useId, useState, type KeyboardEvent, type ReactElement } from 'react';
import { classes } from '../components/classes.ts';
import { LetsEscapeThrough } from '../components/fading.tsx';
import { useOverlayRoot } from '../components/overlay-root.ts';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Icon } from '../icons/icon.tsx';
import { useApp } from '../state/context.ts';
import { tokens } from '../tokens/values.ts';
import type { Field } from './field.ts';

/** What the modules suggest for a field with free text (docs/design.md, 17.4). */
export function useSuggestions({ type, path }: Field): readonly string[] {
  const { moduleUis } = useApp();
  return moduleUis
    .flatMap(({ suggestions = [] }) => suggestions)
    .filter((one) => one.type === type && one.path === path)
    .flatMap(({ values }) => values);
}

export interface SuggestionChoice {
  /** For the input: it keeps the focus, and the list only names what is marked. */
  readonly input: {
    readonly role?: 'combobox';
    readonly 'aria-autocomplete'?: 'list';
    readonly 'aria-expanded'?: boolean;
    readonly 'aria-controls'?: string;
    readonly 'aria-activedescendant'?: string | undefined;
  };
  /** The suggestion that the arrows have come to. Without one, the typed text counts. */
  readonly marked: string | undefined;
  /** Says whether the key was meant for the list. */
  readonly onKeyDown: (event: KeyboardEvent) => boolean;
  readonly list: {
    readonly id: string;
    readonly shown: readonly string[];
    readonly marked: string | undefined;
    readonly text: string;
  };
}

/** Until something is typed, all of them are offered; then those that have it in them. */
export function useSuggestionChoice(
  suggestions: readonly string[],
  text: string,
  isTyped: boolean,
): SuggestionChoice {
  const id = useId();
  const [marked, setMarked] = useState<string>();
  const wanted = isTyped ? text.trim().toLowerCase() : '';
  const shown = suggestions.filter((one) => one.toLowerCase().includes(wanted));
  const current = marked !== undefined && shown.includes(marked) ? marked : undefined;
  const isOpen = shown.length > 0;
  return {
    input:
      suggestions.length === 0
        ? {}
        : {
            role: 'combobox',
            'aria-autocomplete': 'list',
            'aria-expanded': isOpen,
            'aria-controls': id,
            'aria-activedescendant': current === undefined ? undefined : `${id}-${current}`,
          },
    marked: current,
    onKeyDown: ({ key }) => {
      if (!isOpen || (key !== 'ArrowDown' && key !== 'ArrowUp')) return false;
      const place = current === undefined ? -1 : shown.indexOf(current);
      const next = key === 'ArrowDown' ? place + 1 : place < 0 ? -1 : place - 1;
      setMarked(shown.at(next % shown.length));
      return true;
    },
    list: { id, shown, marked: current, text },
  };
}

export interface SuggestionListProps {
  readonly label: string;
  readonly choice: SuggestionChoice;
  readonly onPick: (value: string) => void;
  /** The input that it hangs below: one element that takes a ref. */
  readonly children: ReactElement;
}

/** Looks like the list of a choice (docs/design.md, 8.4). */
export function SuggestionList({ label, choice, onPick, children }: SuggestionListProps) {
  const { id, shown, marked, text } = choice.list;
  const overlayRoot = useOverlayRoot();
  return (
    <Popover.Root open={shown.length > 0}>
      <Popover.Anchor asChild>{children}</Popover.Anchor>
      <Popover.Portal {...overlayRoot}>
        <Popover.Content
          className="choice-list"
          align="start"
          sideOffset={tokens['space.2']}
          collisionPadding={tokens['space.2']}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
          }}
          onMouseDown={(event) => {
            // The input keeps the focus.
            event.preventDefault();
          }}
        >
          {shown.length === 0 && <LetsEscapeThrough />}
          <ScrollArea>
            <div role="listbox" id={id} aria-label={label} className="choice-list__options">
              {shown.map((one) => (
                <div
                  key={one}
                  id={`${id}-${one}`}
                  role="option"
                  aria-selected={one === text}
                  className={classes('choice', one === text && 'choice--selected')}
                  {...(one === marked && { 'data-highlighted': '' })}
                  onClick={() => {
                    onPick(one);
                  }}
                >
                  <span className="choice__check">{one === text && <Icon name="check" />}</span>
                  <span className="choice__text">{one}</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
