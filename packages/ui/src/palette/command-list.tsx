// The list behind the command palette. Only this file knows the library "cmdk":
// another list takes its place by doing the same (07-pakete.md, note 4). What is
// found, in which order, and what an entry does, is decided outside.

import { Command } from 'cmdk';
import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Icon } from '../icons/icon.tsx';

export interface ListEntry {
  /** Never the same for two entries. */
  readonly id: string;
  /** Stays in the list, but is neither marked nor picked. */
  readonly disabled?: boolean;
  /** For an entry that is on or off. */
  readonly checked?: boolean | undefined;
  /** The object that it stands for: its context menu is about it. */
  readonly object?: string;
  readonly content: ReactNode;
}

export interface ListGroup {
  readonly title: string;
  readonly entries: readonly ListEntry[];
}

export interface CommandListProps {
  /** Read aloud for the list. */
  readonly label: string;
  readonly placeholder: string;
  readonly text: string;
  readonly onText: (text: string) => void;
  readonly groups: readonly ListGroup[];
  /** The one entry that the keys are about. */
  readonly marked: string | undefined;
  readonly onMark: (id: string) => void;
  /** Enter, about what is marked. `isMain`: with Command or Ctrl. */
  readonly onEnter: (isMain: boolean) => void;
  /** A click on an entry. */
  readonly onPick: (id: string, isMain: boolean) => void;
  /** In the place of the groups and of the foot, if there are none. */
  readonly empty?: ReactNode;
  readonly foot: ReactNode;
}

export function CommandList(props: CommandListProps) {
  const { label, placeholder, text, onText, groups, marked, onMark } = props;
  const { onEnter, onPick, empty, foot } = props;
  const viewport = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // What is found for another text begins at the top.
  useLayoutEffect(() => {
    viewport.current?.scrollTo({ top: 0 });
  }, [text]);

  // The library names the marked entry to screen readers only when it has moved
  // the mark itself, not when the list has changed.
  useLayoutEffect(() => {
    const options = viewport.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [];
    const active = [...options].find((option) => option.dataset['value'] === marked);
    if (active) input.current?.setAttribute('aria-activedescendant', active.id);
    else input.current?.removeAttribute('aria-activedescendant');
  });

  const isEmpty = groups.length === 0 && empty !== undefined;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    // The focus stays in the line for the input (docs/design.md, 8.18).
    if (event.key === 'Tab') event.preventDefault();
    if (event.key !== 'Enter') return;
    // The library would leave out whether Command or Ctrl is held.
    event.preventDefault();
    onEnter(event.metaKey || event.ctrlKey);
  };
  return (
    <Command
      className="palette__command"
      label={label}
      shouldFilter={false}
      // Otherwise Ctrl+K and Ctrl+N would move the mark.
      vimBindings={false}
      // The pointer only passes over an entry; what is marked is up to the keys.
      disablePointerSelection
      value={marked ?? ''}
      onValueChange={onMark}
      onKeyDown={onKeyDown}
    >
      <div className="palette__input">
        <Icon name="search" />
        <Command.Input
          ref={input}
          className="field__input"
          placeholder={placeholder}
          value={text}
          onValueChange={onText}
        />
      </div>
      {isEmpty && <p className="palette__empty">{empty}</p>}
      <ScrollArea
        className="palette__list"
        viewportRef={viewport}
        // A click on an entry leaves the focus where it is.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
      >
        <Command.List label={label}>
          {groups.map(({ title, entries }) => (
            <Command.Group key={title} heading={<span className="palette__group">{title}</span>}>
              {entries.map(({ id, disabled = false, checked, object, content }) => (
                <Command.Item
                  key={id}
                  className="palette__item"
                  value={id}
                  disabled={disabled}
                  {...(checked !== undefined && { 'aria-checked': checked })}
                  {...(object !== undefined && { 'data-object': object })}
                  onClick={(event) => {
                    if (!disabled) onPick(id, event.metaKey || event.ctrlKey);
                  }}
                >
                  {content}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </ScrollArea>
      {!isEmpty && <div className="palette__foot">{foot}</div>}
    </Command>
  );
}
