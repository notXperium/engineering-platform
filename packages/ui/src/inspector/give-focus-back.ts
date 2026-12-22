/**
 * The choice of an object hangs on a button without knowing it, so whoever has
 * opened it takes the focus back to the button (docs/design.md, 14.2, rule 5).
 * Whoever has clicked somewhere else meanwhile, stays there.
 */
export function giveFocusBack(button: () => HTMLElement | null | undefined): void {
  window.setTimeout(() => {
    const { activeElement } = document;
    if (activeElement === document.body || activeElement?.closest('.picker')) button()?.focus();
  });
}
