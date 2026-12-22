/**
 * Where the focus goes when the row of a link goes away: to the next row,
 * otherwise to the head of its group, or of its section if the group goes too.
 */
export function besideRow(inRow: Element): () => HTMLElement | undefined {
  const row = inRow.closest('.link-row');
  const next = [...(row?.parentElement?.querySelectorAll('.link-row') ?? [])].find(
    (one) => row && (row.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
  );
  const goals = [
    next?.querySelector<HTMLElement>('.objref--link, .button'),
    row?.closest('.link-group')?.querySelector<HTMLElement>('.link-group__head button'),
    row?.closest('.section')?.querySelector<HTMLElement>('.section__toggle'),
  ];
  return () => goals.find((goal) => goal && document.body.contains(goal)) ?? undefined;
}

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
