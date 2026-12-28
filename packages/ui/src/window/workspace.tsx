import type { PageDef } from '@platform/extension-api/ui';
import { actionTexts, frameTexts, pageText } from '@platform/texts';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { classes } from '../components/classes.ts';
import { Menu } from '../components/menu.tsx';
import { Tooltip } from '../components/tooltip.tsx';
import { Icon, isIconName } from '../icons/icon.tsx';
import { useApp, useSession } from '../state/context.ts';
import { tokens } from '../tokens/values.ts';
import { ProjectBanners } from './project-banners.tsx';
import { useRoving } from './roving.ts';
import { ErrorBoundary } from './unexpected-error.tsx';
import { useTabs } from './use-tabs.ts';
import { zone } from './zones.ts';

const VIEW = 'active-view';

/** Tabs and the view of the active one (docs/design.md, 7.3). */
export function Workspace() {
  const app = useApp();
  const { active } = useTabs();
  const view = useRef<HTMLDivElement>(null);
  const activeId = active?.id;
  const shown = useRef<string>(undefined);
  const lastInput = useLastInput();

  // The focus goes along into the view of a tab that becomes active, but not
  // when the window opens. A view with objects gets it where their keys work.
  useEffect(() => {
    if (shown.current !== undefined && activeId !== undefined && shown.current !== activeId) {
      const area = view.current?.querySelector<HTMLElement>('[data-object-actions]');
      const isByPointer = lastInput.current === 'pointerdown';
      (area ?? view.current)?.focus({
        preventScroll: true,
        ...(isByPointer && { focusVisible: false }),
      });
    }
    shown.current = activeId;
  }, [activeId, lastInput]);

  const Content = active?.content;
  return (
    <main className="workspace" aria-label={frameTexts.workspace} {...zone('workspace')}>
      <TabBar />
      <ProjectBanners />
      <div
        ref={view}
        id={VIEW}
        className="workspace__view focus-inside"
        tabIndex={-1}
        data-zone-start=""
        {...(active && {
          role: 'tabpanel',
          'aria-label': pageText(active.title),
          'data-page': active.id,
        })}
      >
        {active &&
          (Content ? (
            // A mistake in one view leaves the others and the window alone.
            <ErrorBoundary key={active.id} onError={app.messages.unexpected}>
              <Content />
            </ErrorBoundary>
          ) : (
            <div className="view-bar" />
          ))}
      </div>
    </main>
  );
}

/**
 * What the user has touched last. The ring belongs to work with the keys
 * (docs/design.md, 14.1), and the browser only guesses that when code moves the
 * focus: a menu opened with the pointer counts as keys for it, as long as
 * nothing else was clicked before.
 */
function useLastInput() {
  const last = useRef<string>(undefined);
  useEffect(() => {
    const types = ['pointerdown', 'keydown'] as const;
    const remember = ({ type }: Event) => {
      last.current = type;
    };
    for (const type of types) document.addEventListener(type, remember, true);
    return () => {
      for (const type of types) document.removeEventListener(type, remember, true);
    };
  }, []);
  return last;
}

function TabBar() {
  const app = useApp();
  const session = useSession();
  const { tabs, active } = useTabs();
  const { bar, room } = useRoom(tabs.length);

  // The active tab is always one of those that can be seen.
  const isShown = (page: PageDef, index: number) => {
    const place = active ? tabs.indexOf(active) : -1;
    return place >= room ? index < room - 1 || page === active : index < room;
  };
  const shown = tabs.filter(isShown);
  const hidden = tabs.filter((page, index) => !isShown(page, index));
  const roving = useRoving(
    shown.map(({ id }) => id),
    active?.id,
    'row',
  );

  return (
    <div className="tab-bar" ref={bar}>
      <div
        className="tab-bar__tabs"
        role="tablist"
        aria-label={frameTexts.openViews}
        onKeyDown={roving.onKeyDown}
      >
        {shown.map((page) => {
          const title = pageText(page.title);
          const isActive = page === active;
          return (
            <div
              key={page.id}
              className={classes('tab', isActive && 'tab--active')}
              role="presentation"
              // The middle button closes a tab, as everywhere.
              onAuxClick={(event) => {
                if (event.button === 1) session.frame.closePage(page.id);
              }}
            >
              <button
                type="button"
                role="tab"
                className="tab__main focus-inside"
                aria-selected={isActive}
                aria-controls={isActive ? VIEW : undefined}
                {...roving.entry(page.id)}
                onClick={() => {
                  app.openPage(page.id);
                }}
              >
                {isIconName(page.icon) && <Icon name={page.icon} />}
                <span className="tab__title">{title}</span>
              </button>
              <Tooltip text={actionTexts['tab.close']}>
                <button
                  type="button"
                  className="tab__close"
                  // Main key and W closes the active one.
                  tabIndex={-1}
                  aria-label={`${actionTexts['tab.close']}: ${title}`}
                  onClick={() => {
                    session.frame.closePage(page.id);
                  }}
                >
                  <Icon name="close" />
                </button>
              </Tooltip>
            </div>
          );
        })}
      </div>
      {hidden.length > 0 && (
        <Menu
          align="end"
          items={hidden.map((page) => ({
            kind: 'action',
            label: pageText(page.title),
            ...(isIconName(page.icon) && { icon: page.icon }),
            run: () => {
              app.openPage(page.id);
            },
          }))}
        >
          <button type="button" className="tab-bar__more focus-inside">
            {frameTexts.moreTabs(hidden.length)}
            <Icon name="chevron-down" />
          </button>
        </Menu>
      )}
    </div>
  );
}

/** How many tabs fit when each is as narrow as it may get. */
function useRoom(count: number) {
  const bar = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const element = bar.current;
    if (!element) return undefined;
    const measure = () => {
      setWidth(element.clientWidth);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => {
      sizes.disconnect();
    };
  }, []);
  const narrowest = tokens['size.tab.min-width'];
  // The button for the others is about as wide as a narrow tab.
  const room =
    width === undefined || count * narrowest <= width
      ? count
      : Math.max(1, Math.floor((width - narrowest) / narrowest));
  return { bar, room };
}
