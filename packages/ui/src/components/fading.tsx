import { DismissableLayer, useControllableState } from 'radix-ui/internal';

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

/** Whether something is open, also where nobody outside keeps it. */
export function useOpen(
  open: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  return useControllableState({
    prop: open,
    defaultProp: false,
    ...(onOpenChange && { onChange: onOpenChange }),
  });
}
