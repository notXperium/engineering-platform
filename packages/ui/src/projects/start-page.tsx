import { actionTexts, frameTexts, pageText } from '@platform/texts';
import { useEffect, useRef, useState } from 'react';
import { classes } from '../components/classes.ts';
import { Tooltip } from '../components/tooltip.tsx';
import { Icon, isIconName } from '../icons/icon.tsx';
import { useAction, useApp } from '../state/context.ts';
import { ConnectionBanner } from '../window/project-banners.tsx';
import { useRoving } from '../window/roving.ts';
import { ErrorBoundary } from '../window/unexpected-error.tsx';
import { zone } from '../window/zones.ts';
import { framePages } from './frame-pages.ts';

type StartTab = 'projects' | 'settings';
const VIEW = 'start-view';

/**
 * What fills the window while no project is open: the list of the projects,
 * which cannot be closed, and next to it the settings (docs/design.md, 7.7).
 */
export function StartPage() {
  const app = useApp();
  const [active, setActive] = useState<StartTab>('projects');
  const [hasSettings, setHasSettings] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const tabs: readonly StartTab[] = hasSettings ? ['projects', 'settings'] : ['projects'];

  const openTab = (tab: StartTab) => {
    if (tab === 'settings') setHasSettings(true);
    setActive(tab);
  };
  const closeSettings = () => {
    setHasSettings(false);
    setActive('projects');
  };
  const next = () => {
    openTab(active === 'projects' ? 'settings' : 'projects');
  };
  const toProjects = {
    run: () => {
      openTab('projects');
    },
  };
  useAction('project.switch', toProjects);
  useAction('go.projects', toProjects);
  useAction('app.settings', {
    run: () => {
      openTab('settings');
    },
  });
  useAction('tab.close', { enabled: active === 'settings', run: closeSettings });
  useAction('tab.next', { enabled: hasSettings, run: next });
  useAction('tab.previous', { enabled: hasSettings, run: next });

  // As in the workspace: the focus goes along into the view, but not at the start.
  const shown = useRef(active);
  useEffect(() => {
    if (shown.current !== active) view.current?.focus({ preventScroll: true });
    shown.current = active;
  }, [active]);

  const roving = useRoving(tabs, active, 'row');
  const page = framePages.find(({ id }) => id === active);
  const Content = page?.content;
  return (
    <main className="workspace" aria-label={frameTexts.workspace} {...zone('workspace')}>
      <div className="tab-bar">
        <div
          className="tab-bar__tabs"
          role="tablist"
          aria-label={frameTexts.openViews}
          onKeyDown={roving.onKeyDown}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab}
              tab={tab}
              isActive={tab === active}
              entry={roving.entry(tab)}
              onOpen={() => {
                openTab(tab);
              }}
              onClose={tab === 'settings' ? closeSettings : undefined}
            />
          ))}
        </div>
      </div>
      <ConnectionBanner />
      <div
        ref={view}
        id={VIEW}
        className="workspace__view focus-inside"
        role="tabpanel"
        tabIndex={-1}
        aria-label={page && pageText(page.title)}
        data-zone-start=""
      >
        {Content && (
          <ErrorBoundary key={active} onError={app.messages.unexpected}>
            <Content />
          </ErrorBoundary>
        )}
      </div>
    </main>
  );
}

interface TabProps {
  readonly tab: StartTab;
  readonly isActive: boolean;
  readonly entry: ReturnType<ReturnType<typeof useRoving>['entry']>;
  readonly onOpen: () => void;
  /** Missing for the one that stays. */
  readonly onClose: (() => void) | undefined;
}

function Tab({ tab, isActive, entry, onOpen, onClose }: TabProps) {
  const page = framePages.find(({ id }) => id === tab);
  if (!page) return null;
  const title = pageText(page.title);
  return (
    <div
      className={classes('tab', isActive && 'tab--active')}
      role="presentation"
      onAuxClick={(event) => {
        if (event.button === 1) onClose?.();
      }}
    >
      <button
        type="button"
        role="tab"
        className="tab__main focus-inside"
        aria-selected={isActive}
        aria-controls={isActive ? VIEW : undefined}
        {...entry}
        onClick={onOpen}
      >
        {isIconName(page.icon) && <Icon name={page.icon} />}
        <span className="tab__title">{title}</span>
      </button>
      {onClose && (
        <Tooltip text={actionTexts['tab.close']}>
          <button
            type="button"
            className="tab__close"
            tabIndex={-1}
            aria-label={`${actionTexts['tab.close']}: ${title}`}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </Tooltip>
      )}
    </div>
  );
}
