import { useState, type KeyboardEvent } from 'react';

/**
 * Makes a row or a list one stop for the Tab key; the arrow keys move inside
 * (docs/design.md, 14.2). `ids` are the entries in their order, `start` is the
 * one that Tab reaches first.
 */
export function useRoving(
  ids: readonly string[],
  start: string | undefined,
  direction: 'row' | 'column',
) {
  const [last, setLast] = useState<string>();
  const stop = [last, start].find((id) => id !== undefined && ids.includes(id)) ?? ids[0];
  const [back, forward] =
    direction === 'row' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];

  return {
    /** For the element of the entry. */
    entry: (id: string) => ({
      'data-entry': id,
      tabIndex: id === stop ? 0 : -1,
      onFocus: () => {
        setLast(id);
      },
    }),
    /** For the element around all entries. */
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const place = ids.indexOf(stop ?? '');
      const next = {
        [back]: ids[place - 1],
        [forward]: ids[place + 1],
        Home: ids[0],
        End: ids.at(-1),
      }[event.key];
      const isPlain = !(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey);
      if (next === undefined || !isPlain) return;
      event.preventDefault();
      const entries = event.currentTarget.querySelectorAll<HTMLElement>('[data-entry]');
      [...entries].find(({ dataset }) => dataset['entry'] === next)?.focus();
    },
  };
}
