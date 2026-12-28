import { Tooltip as Radix } from 'radix-ui';
import { useEffect, useState } from 'react';
import { tokens } from '../tokens/values.ts';

export interface CursorTooltipProps {
  /** Identifier of the cell or row with the cursor. */
  readonly target: string | undefined;
  /** Only for whoever uses the keyboard; the pointer has the tooltip of the text itself. */
  readonly isOn: boolean;
}

interface Shown {
  readonly text: string;
  readonly place: {
    readonly top: number;
    readonly left: number;
    readonly width: number;
    readonly height: number;
  };
}

/**
 * All of a shortened text while the keyboard rests on it (docs/design.md, 8.11).
 * In a table the focus stays with the table and the cell is only named, so the
 * tooltip around the text never hears of it. This one is laid over the cell.
 */
export function CursorTooltip({ target, isOn }: CursorTooltipProps) {
  const [shown, setShown] = useState<Shown>();
  useEffect(() => {
    if (target === undefined || !isOn) return undefined;
    const rest = window.setTimeout(() => {
      const cell = document.getElementById(target);
      // The focus may have gone elsewhere, for example into the cell.
      const isHere = document.activeElement?.getAttribute('aria-activedescendant') === target;
      const text = [...(cell?.querySelectorAll<HTMLElement>('.shortened') ?? [])].find(
        ({ scrollWidth, clientWidth }) => scrollWidth > clientWidth,
      );
      if (!cell || !text || !isHere) return;
      const { top, left, width, height } = cell.getBoundingClientRect();
      setShown({ text: text.textContent, place: { top, left, width, height } });
    }, tokens['motion.delay.tooltip']);
    const close = () => {
      window.clearTimeout(rest);
      setShown(undefined);
    };
    const ends = ['keydown', 'pointerdown', 'scroll', 'focusout'];
    for (const end of ends) window.addEventListener(end, close, true);
    return () => {
      close();
      for (const end of ends) window.removeEventListener(end, close, true);
    };
  }, [target, isOn]);

  if (!shown) return null;
  return (
    <Radix.Root open>
      <Radix.Trigger asChild>
        <span className="cursor-place" style={shown.place} aria-hidden="true" />
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          className="tooltip"
          side="bottom"
          sideOffset={tokens['space.2']}
          collisionPadding={tokens['space.2']}
        >
          {shown.text}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
