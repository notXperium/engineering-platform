import { useEffect } from 'react';
import { worksInFields } from '../actions/shortcuts.ts';
import { isDialogOpen } from '../components/dialog.tsx';
import { useApp } from '../state/context.ts';
import { actionsAt, isKeyOf } from './reach.ts';
import { isTextField, textStep } from './text-field-undo.ts';

/** Carries out the shortcuts of all registered actions (docs/design.md, 14). */
export function useShortcuts(openMenu: () => void): void {
  const app = useApp();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Something closer to the focus has taken it, or a dialog lies over everything.
      if (event.defaultPrevented || isDialogOpen()) return;

      if (event.key === 'Escape') {
        const zone = app.zones.current();
        if (zone === 'inspector' || zone === 'review') {
          event.preventDefault();
          app.zones.focus('workspace');
        }
        return;
      }
      if (event.key === 'F10' && !event.shiftKey && app.system === 'windows') {
        event.preventDefault();
        openMenu();
        return;
      }

      const found = app.actions.find(event);
      if (!found || !isKeyOf(found.id, found.shortcut, event.target)) return;
      if (isTextField(event.target) && (found.id === 'edit.undo' || found.id === 'edit.redo')) {
        event.preventDefault();
        textStep(found.id === 'edit.undo' ? 'undo' : 'redo');
        return;
      }
      const isDone = actionsAt(app.actions, event.target).run(found.id);
      // Even switched off, a shortcut does nothing else, such as print or reload.
      if (isDone || worksInFields(found.shortcut)) event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [app, openMenu]);
}
