// What an action from outside of the page may do right now: the same as a key in
// it (docs/design.md, 8.12 and 14.3, rule 4).

import { appActions, isAppAction } from '../actions/app-actions.ts';
import { shortcutsFor, worksInFields } from '../actions/shortcuts.ts';
import { isDialogOpen } from '../components/dialog.tsx';
import { isTextField } from './text-field-undo.ts';

/**
 * Whether the menu of the system reaches this action from where the focus is.
 * Behind a dialog, nothing. While the user types, nothing whose keys belong to
 * the text, such as Backspace: on a Mac the menu bar gets a key without
 * Command before the page does.
 */
export function isWithinReach(id: string): boolean {
  if (isDialogOpen()) return false;
  if (!isTextField(document.activeElement)) return true;
  // Only a Mac has the menu of the system.
  const keys = isAppAction(id) ? shortcutsFor(appActions[id].shortcuts, 'mac') : [];
  return keys.every(worksInFields);
}
