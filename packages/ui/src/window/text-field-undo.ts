/** Fields in which the user types text. */
export function isTextField(target: EventTarget | null): boolean {
  return (
    (target instanceof HTMLInputElement &&
      !['checkbox', 'radio', 'button', 'range'].includes(target.type)) ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

/**
 * In a field, Undo and Redo mean the text (docs/design.md, 14.3, rule 4). Says
 * whether the focus was in one. The menu of a Mac takes the keys away from the
 * field, so the window passes them on.
 */
export function textStep(step: 'undo' | 'redo'): boolean {
  if (!isTextField(document.activeElement)) return false;
  document.execCommand(step);
  return true;
}
