// Where the focus was before the palette took it. The palette judges its
// commands from there, as the menu behind the button does, and gives the focus
// back when it closes (docs/design.md, 14.2 and 14.4).

import { useCallback, useEffect, useRef } from 'react';

export interface FocusBefore {
  /** From here, `isWithinReach` says what an entry of the menu can do. */
  readonly reach: Element | null;
  readonly giveBack: () => void;
}

/** The button in the top bar that looks like a field. */
const FIELD = '.command-field';
export const isOnField = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(FIELD) !== null;
const TOP_BAR = '[data-zone="top-bar"]';

/** From the element outwards: what it lies in can still be there when it has gone. */
function chainOf(element: Element | null): readonly WeakRef<Element>[] {
  const chain: WeakRef<Element>[] = [];
  for (let one = element; one && one !== document.body; one = one.parentElement) {
    chain.push(new WeakRef(one));
  }
  return chain;
}

function focusFirst(chain: readonly WeakRef<Element>[]): void {
  for (const reference of chain) {
    const element = reference.deref();
    if (!element?.isConnected) continue;
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) continue;
    element.focus({ preventScroll: true });
    if (document.activeElement === element) return;
  }
}

/** Follows the focus. What it gives is called when the palette opens. */
export function useFocusMemory(): () => FocusBefore {
  /** A click on the field in the top bar takes the focus away before it opens anything. */
  const pressedFrom = useRef<Element>(undefined);
  /** The last one that was not in the top bar. */
  const inWindow = useRef<WeakRef<Element>>(undefined);

  useEffect(() => {
    const onPointerDown = ({ target }: Event) => {
      pressedFrom.current = isOnField(target) ? (document.activeElement ?? undefined) : undefined;
    };
    const onKeyDown = () => {
      pressedFrom.current = undefined;
    };
    const onFocus = ({ target }: Event) => {
      if (!(target instanceof Element) || target.closest(TOP_BAR)) return;
      if (target.closest('[data-zone]')) inWindow.current = new WeakRef(target);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusin', onFocus);
    };
  }, []);

  return useCallback(() => {
    const focus = pressedFrom.current ?? document.activeElement;
    pressedFrom.current = undefined;
    const last = inWindow.current?.deref() ?? null;
    const chain = [...chainOf(focus), ...chainOf(last)];
    return {
      // Whoever comes from the top bar still means what he was working at.
      reach: focus?.closest(TOP_BAR) && last?.isConnected ? last : focus,
      giveBack: () => {
        focusFirst(chain);
      },
    };
  }, []);
}
