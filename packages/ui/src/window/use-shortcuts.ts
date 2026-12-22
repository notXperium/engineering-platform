import { useEffect } from 'react';
import { worksInFields } from '../actions/shortcuts.ts';
import { MODAL } from '../components/dialog.tsx';
import { useApp } from '../state/context.ts';
import { isTextField, textStep } from './text-field-undo.ts';
import type { Zones } from './zones.ts';

/** Carries out the shortcuts of all registered actions (docs/design.md, 14). */
export function useShortcuts(zones: Zones, openMenu: () => void): void {
  const app = useApp();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Something closer to the focus has taken it, or a dialog lies over everything.
      if (event.defaultPrevented || document.querySelector(`[${MODAL}]`)) return;

      if (event.key === 'Escape') {
        const zone = zones.current();
        if (zone === 'inspector' || zone === 'review') {
          event.preventDefault();
          zones.focus('workspace');
        }
        return;
      }
      if (event.key === 'F10' && !event.shiftKey && app.system === 'windows') {
        event.preventDefault();
        openMenu();
        return;
      }

      const found = app.actions.find(event);
      if (!found) return;
      if (isTextField(event.target)) {
        if (!worksInFields(found.shortcut)) return;
        if (found.id === 'edit.undo' || found.id === 'edit.redo') {
          event.preventDefault();
          textStep(found.id === 'edit.undo' ? 'undo' : 'redo');
          return;
        }
      }
      const isDone = app.actions.run(found.id);
      // Even switched off, a shortcut does nothing else, such as print or reload.
      if (isDone || worksInFields(found.shortcut)) event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [app, zones, openMenu]);
}
