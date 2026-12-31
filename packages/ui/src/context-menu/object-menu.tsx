// The context menu of an object: the same entries in the same order wherever
// the object is shown (docs/design.md, 8.10).

import type { Id } from '@platform/core/model';
import { objectMenuTexts } from '@platform/texts';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { canShowInGraph, openObjects } from '../actions/object-actions.tsx';
import type { ActionAccess } from '../actions/registry.ts';
import { shortcutText } from '../actions/shortcuts.ts';
import { ContextMenu, type MenuItem } from '../components/menu.tsx';
import type { IconName } from '../icons/icon-table.ts';
import type { App } from '../state/app.ts';
import { useApp, useGraph, useSelection, useSession } from '../state/context.ts';
import type { Session } from '../state/session.ts';
import { actionItem } from '../window/app-menu-items.ts';
import { isTextField } from '../window/text-field-undo.ts';
import { ownEntriesIn } from './own-entries.ts';

export interface ObjectMenuProps {
  /**
   * Whether an object lies there. The view around it has selected the object by
   * then, so the menu is always about the selection. Elsewhere no menu opens.
   */
  readonly isObject: (target: Element) => boolean;
  /** "page": an ordinary view. "table": one in which Enter edits. "panel": beside the views, as the review. */
  readonly kind?: 'page' | 'table' | 'panel';
  /** Carries out what was picked, if something has to happen before. */
  readonly carryOut?: ((run: () => void) => void) | undefined;
  readonly children: ReactNode;
}

export function ObjectMenu({ isObject, kind = 'page', carryOut, children }: ObjectMenuProps) {
  const app = useApp();
  const session = useSession();
  const selection = useSelection();
  // The entries follow the model, the registry and what the view has registered.
  useGraph();
  useStore(app.actions.store);
  const own = useStore(ownEntriesIn(app));
  const isView = kind !== 'panel';
  const more = isView ? own.map((entries) => entries(selection)) : [];
  const items: readonly MenuItem[] = [
    ...objectItems(app, session, selection, kind),
    ...more.flatMap((group): readonly MenuItem[] =>
      group.length > 0 ? [{ kind: 'separator' }, ...group] : [],
    ),
    // What deletes is always the last one, after a line.
    { kind: 'separator' },
    { ...actionItem(app, 'object.delete', accessOf(app, kind)), icon: 'trash', danger: true },
  ];
  const place = useMenuPlace();
  const carried = (item: MenuItem): MenuItem =>
    carryOut && item.kind === 'action'
      ? {
          ...item,
          run: () => {
            carryOut(item.run);
          },
        }
      : item;
  return (
    <ContextMenu items={items.map(carried)}>
      <div
        className="object-menu"
        {...place}
        onContextMenu={(event) => {
          const { target, currentTarget } = event;
          // React passes on what happens in lists that lie elsewhere in the page.
          const isInside = target instanceof Element && currentTarget.contains(target);
          // A field in the row of an object is about its text.
          if (!isInside || isTextField(target) || !isObject(target)) event.preventDefault();
        }}
      >
        {children}
      </div>
    </ContextMenu>
  );
}

/** A panel is about all that is selected, also about what the view beside it does not show. */
const accessOf = ({ actions }: App, kind: ObjectMenuProps['kind']): ActionAccess =>
  kind === 'panel' ? actions.beside : actions;

function objectItems(
  app: App,
  session: Session,
  ids: readonly Id[],
  kind: ObjectMenuProps['kind'],
): readonly MenuItem[] {
  const item = (id: string, icon: IconName): MenuItem => ({
    ...actionItem(app, id, accessOf(app, kind)),
    icon,
  });
  const inGraph = actionItem(app, 'object.show-in-graph');
  // The action takes what the graph can show of a selection; the menu means all of it.
  const canAllBeShown = ids.every((id) => canShowInGraph(app, session, id));
  return [
    {
      kind: 'action',
      label: objectMenuTexts.open,
      icon: 'open',
      disabled: ids.length === 0,
      ...(kind !== 'table' && { shortcut: shortcutText('Enter', app.system) }),
      run: () => {
        openObjects(app, session, ids, { isShown: kind !== 'panel' });
      },
    },
    item('object.link-to', 'link'),
    {
      ...inGraph,
      icon: 'show-in-graph',
      disabled: inGraph.disabled === true || !canAllBeShown,
    },
    { kind: 'separator' },
    item('object.rename', 'edit'),
    item('object.copy-key', 'copy'),
  ];
}

/**
 * With the keys, the menu opens at the object that the keys are about. In a
 * table and in a tree the focus is on the whole; `aria-activedescendant` names
 * the cell or the row.
 */
function useMenuPlace() {
  const isByPointer = useRef(false);
  return {
    onPointerDownCapture: () => {
      isByPointer.current = true;
    },
    onKeyDownCapture: () => {
      isByPointer.current = false;
    },
    onContextMenuCapture: (event: MouseEvent) => {
      const { target } = event;
      if (isByPointer.current || !(target instanceof Element)) return;
      const active = target.getAttribute('aria-activedescendant');
      if (active === null) return;
      event.preventDefault();
      event.stopPropagation();
      const element = document.getElementById(active);
      if (!element) return;
      const { left, bottom } = element.getBoundingClientRect();
      element.dispatchEvent(
        new window.MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: left,
          clientY: bottom,
        }),
      );
    },
  };
}
