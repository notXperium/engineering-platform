// Which actions the user reaches from where the focus is (docs/design.md, 8.12
// and 14.3, rule 4). All three ways ask here: the keys, the menu of the system
// and the menu behind the button on Windows.
//
// A key without Command or Ctrl, such as Backspace, belongs to whatever has the
// focus. It means an object only where a view says so. So nobody who builds a
// control has to know about these keys: what says nothing keeps them. The menu
// bar of a Mac gets them before the page does; there an entry has to be off for
// the key to arrive (app-window.tsx).

import type { ActionAccess, ActionRegistry } from '../actions/registry.ts';
import { worksInFields, type Shortcut } from '../actions/shortcuts.ts';
import { isDialogOpen } from '../components/dialog.tsx';
import { isTextField } from './text-field-undo.ts';

/**
 * For the element of a view that shows objects: these actions take their keys
 * without a main key here, while the focus is on the element or on an object in
 * it. A view that needs such a key itself, as a table does with F2, leaves that
 * action out. A click next to the objects gives the element the focus.
 */
export const objectArea = (...actions: readonly string[]) => ({
  'data-object-actions': actions.join(' '),
  tabIndex: -1,
});

/** What an object is in a graph, a table and a tree. Everything else is a control. */
const objects = ['group', 'row', 'rowheader', 'gridcell', 'treeitem'];

function isOnObject(action: string, focus: EventTarget | null): boolean {
  if (!(focus instanceof Element) || isTextField(focus)) return false;
  // Lists, menus and popovers lie outside of the view, at the end of the page.
  const area = focus.closest<HTMLElement>('[data-object-actions]');
  if (!area?.dataset['objectActions']?.split(' ').includes(action)) return false;
  return focus === area || objects.includes(focus.getAttribute('role') ?? '');
}

/** Whether this key means the action while the focus is there. */
export function isKeyOf(action: string, shortcut: Shortcut, focus: EventTarget | null): boolean {
  return worksInFields(shortcut) || isOnObject(action, focus);
}

/** What an action means while the focus is there: in a panel beside the view, all that is selected. */
export function actionsAt(actions: ActionRegistry, focus: EventTarget | null): ActionAccess {
  const isBeside =
    focus instanceof Element && focus.closest('[data-zone="inspector"], [data-zone="review"]');
  return isBeside ? actions.beside : actions;
}

/** Whether a menu offers the action while the focus is there. Behind a dialog, nothing. */
export function isWithinReach(
  actions: ActionRegistry,
  id: string,
  focus: Element | null = document.activeElement,
): boolean {
  if (isDialogOpen()) return false;
  return actions.state(id).shortcuts.every((shortcut) => isKeyOf(id, shortcut, focus));
}
