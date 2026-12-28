import { createContext, useContext } from 'react';

/**
 * Where menus, popovers and lists are put into the page: at its end, or into
 * the dialog that they are opened from. There they lie above it, although the
 * layer of a dialog is above theirs (docs/design.md, 5.3).
 */
const OverlayRoot = createContext<HTMLElement | null>(null);

export const OverlayRootProvider = OverlayRoot.Provider;

export function useOverlayRoot(): { readonly container?: HTMLElement } {
  const container = useContext(OverlayRoot);
  return container ? { container } : {};
}
