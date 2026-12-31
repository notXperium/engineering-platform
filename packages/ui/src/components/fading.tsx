import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react';
// Not meant for others by the library: with every other version of "radix-ui",
// closing-dialog.test.ts and components.test.ts (apps/desktop/e2e) have to run.
import { DismissableLayer } from 'radix-ui/internal';

/**
 * For what has been closed and only fades away: it lies in the content of a
 * dialog, a menu or a list from then on. The library gives Escape to the topmost
 * layer, and takes the key even if there is nothing left to close. This layer
 * lies above the closed one and wants nothing, so the key goes on to whatever has
 * the focus. What is opened in the meantime lies above it and gets its Escape as
 * always.
 */
export function LetsEscapeThrough() {
  return <DismissableLayer.Root hidden />;
}

/**
 * Whether this is an Escape for a dialog or a popover that the library has left
 * alone, because a list in it is closed but still fades. While a sign is put
 * together from several keys, Escape only gives up the sign.
 */
export const isLeftEscape = (event: KeyboardEvent): boolean =>
  event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing;

/**
 * Whether something is open. If somebody outside keeps it, he is asked for every
 * other state; otherwise it is kept here, and he is only told what has become of
 * it: several steps before the next picture are one change, or none.
 */
export function useOpen(
  open: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [isOwnOpen, setIsOwnOpen] = useState(false);
  const told = useRef(isOwnOpen);
  const tell = useEffectEvent((isOpen: boolean) => onOpenChange?.(isOpen));
  useEffect(() => {
    if (told.current === isOwnOpen) return;
    told.current = isOwnOpen;
    tell(isOwnOpen);
  }, [isOwnOpen]);
  const setOpen = (next: boolean) => {
    if (open === undefined) setIsOwnOpen(next);
    else if (next !== open) onOpenChange?.(next);
  };
  return [open ?? isOwnOpen, setOpen] as const;
}

/**
 * For the content of a menu or a popover. While it only fades away, a click
 * elsewhere no longer means it: a click on its own button opens it again, and
 * must not close it in the same moment. And whoever has gone on by then keeps
 * the focus.
 */
export const whileFading = (isOpen: boolean) => ({
  onInteractOutside: (event: Event) => {
    if (!isOpen) event.preventDefault();
  },
  onCloseAutoFocus: (event: Event) => {
    if (document.activeElement !== document.body) event.preventDefault();
  },
});
