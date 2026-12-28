import { titleOf } from '@platform/core/model';
import { frameTexts } from '@platform/texts';
import { useStore } from 'zustand';
import { shortcutText } from '../actions/shortcuts.ts';
import { IconButton } from '../components/button.tsx';
import { Kbd } from '../components/kbd.tsx';
import { Menu } from '../components/menu.tsx';
import { Shortened } from '../components/tooltip.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import {
  useActionState,
  useApp,
  useAppState,
  useFrame,
  useSessionState,
} from '../state/context.ts';
import { actionItem, appMenuItems } from './app-menu-items.ts';
import { zone } from './zones.ts';

export interface MenuPlace {
  readonly isOpen: boolean;
  /** What had the focus before the menu took it. */
  readonly focus: Element | null;
}

export interface TopBarProps {
  readonly menu: MenuPlace;
  readonly onMenuOpenChange: (open: boolean) => void;
}

/** The title bar of the window (docs/design.md, 7.1). Its free areas move the window. */
export function TopBar({ menu, onMenuOpenChange }: TopBarProps) {
  const app = useApp();
  const hasProject = useAppState(({ session }) => session !== undefined);
  // The entries of the menu follow the registry.
  useStore(app.actions.store);
  return (
    <header
      className={`top-bar top-bar--${app.system}`}
      aria-label={frameTexts.topBar}
      {...zone('top-bar')}
    >
      <div className="top-bar__start">
        {app.system === 'windows' && (
          <Menu
            items={appMenuItems(app, menu.focus)}
            open={menu.isOpen}
            onOpenChange={onMenuOpenChange}
          >
            <IconButton icon="menu" label={frameTexts.menu} shortcut="F10" />
          </Menu>
        )}
        {hasProject && (
          <>
            <PanelButton panel="navigation" />
            <ProjectButton />
          </>
        )}
      </div>
      <CommandField />
      <div className="top-bar__end">
        {hasProject && (
          <>
            <ActionButton id="edit.undo" icon="undo" />
            <ActionButton id="edit.redo" icon="redo" />
            <span className="top-bar__divider" />
            <PanelButton panel="inspector" />
          </>
        )}
      </div>
    </header>
  );
}

function ActionButton({ id, icon }: { readonly id: string; readonly icon: IconName }) {
  const app = useApp();
  const { label, enabled, shortcuts } = useActionState(id);
  const [shortcut] = shortcuts;
  return (
    <IconButton
      icon={icon}
      label={label}
      disabled={!enabled}
      {...(shortcut !== undefined && { shortcut: shortcutText(shortcut, app.system) })}
      onClick={() => app.actions.run(id)}
    />
  );
}

function PanelButton({ panel }: { readonly panel: 'navigation' | 'inspector' }) {
  const app = useApp();
  const isVisible = useFrame((frame) => frame[panel]);
  const [shortcut = ''] = useActionState(`view.${panel}`).shortcuts;
  const texts =
    panel === 'navigation'
      ? { hide: frameTexts.hideNavigation, show: frameTexts.showNavigation }
      : { hide: frameTexts.hideInspector, show: frameTexts.showInspector };
  return (
    <IconButton
      icon={panel === 'navigation' ? 'panel-left' : 'panel-right'}
      label={isVisible ? texts.hide : texts.show}
      shortcut={shortcutText(shortcut, app.system)}
      pressed={isVisible}
      onClick={() => app.actions.run(`view.${panel}`)}
    />
  );
}

function ProjectButton() {
  const app = useApp();
  const name = useSessionState(({ graph }) => titleOf(graph.project)) ?? '';
  return (
    <Menu
      items={['project.settings', 'project.switch', 'project.close'].map((id) =>
        actionItem(app, id),
      )}
    >
      <button type="button" className="top-bar__project">
        <Shortened text={name} />
        <Icon name="chevron-down" />
      </button>
    </Menu>
  );
}

/** Looks like a field, but is a button that opens the command palette (AP11). */
function CommandField() {
  const app = useApp();
  const { label, shortcuts } = useActionState('go.search');
  const [shortcut = ''] = shortcuts;
  return (
    <button type="button" className="command-field" onClick={() => app.actions.run('go.search')}>
      <Icon name="search" />
      <span className="command-field__text">{label}</span>
      <Kbd>{shortcutText(shortcut, app.system)}</Kbd>
    </button>
  );
}
