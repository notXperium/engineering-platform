import type { MenuItem } from '../components/menu.tsx';
import type { IconName } from '../icons/icon-table.ts';
import type { App } from '../state/app.ts';
import { actionItem } from '../window/app-menu-items.ts';

export interface OwnSteps {
  readonly linkTo: (() => void) | undefined;
  readonly rename: (() => void) | undefined;
}

/**
 * "More actions" (docs/design.md, 8.10): the same entries in the same order as
 * everywhere. Whatever nobody has registered yet is switched off. "Open" is
 * missing, because the object is open already.
 */
export function objectMenu(app: App, { linkTo, rename }: OwnSteps): readonly MenuItem[] {
  const entry = (id: string, icon: IconName, own?: { run: (() => void) | undefined }) => {
    const item = { ...actionItem(app, id, app.actions.beside), icon };
    if (!own) return item;
    return { ...item, disabled: own.run === undefined, ...(own.run && { run: own.run }) };
  };
  return [
    // These two begin here, wherever the action leads otherwise.
    entry('object.link-to', 'link', { run: linkTo }),
    entry('object.show-in-graph', 'show-in-graph'),
    { kind: 'separator' },
    entry('object.rename', 'edit', { run: rename }),
    entry('object.copy-key', 'copy'),
    { kind: 'separator' },
    { ...entry('object.delete', 'trash'), danger: true },
  ];
}

/** A link can only be deleted (11.7). */
export function linkMenu(app: App): readonly MenuItem[] {
  const item = actionItem(app, 'object.delete', app.actions.beside);
  return [{ ...item, icon: 'trash', danger: true }];
}
