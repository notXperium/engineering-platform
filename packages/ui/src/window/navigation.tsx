import type { NavEntry } from '@platform/extension-api/ui';
import { actionTexts, frameTexts, pageText, pageTexts } from '@platform/texts';
import { shortcutText } from '../actions/shortcuts.ts';
import { classes } from '../components/classes.ts';
import { ScrollArea } from '../components/scroll-area.tsx';
import { Tooltip } from '../components/tooltip.tsx';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { areas, type Area } from '../state/app.ts';
import { useApp, useFrame, useVisibleModel } from '../state/context.ts';
import { useRoving } from './roving.ts';
import { useTabs } from './use-tabs.ts';
import { zone } from './zones.ts';

const SETTINGS = 'settings';

interface AreaRow {
  readonly id: Area | typeof SETTINGS;
  readonly icon: IconName;
  readonly label: string;
  readonly views: readonly NavEntry[];
}

/** The areas of the application and their views (docs/design.md, 7.2). */
export function Navigation() {
  const app = useApp();
  // Which contributions there are depends on the visible modules.
  useVisibleModel();
  const isOpen = useFrame((frame) => frame.navigation);
  const { active } = useTabs();

  const rows: readonly AreaRow[] = areas
    .map((id) => ({ id, icon: id, label: pageTexts[`area.${id}`], views: app.viewsOf(id) }))
    // An area without a single view has nothing to open. "Projects" is a page itself.
    .filter(({ id, views }) => id === 'projects' || views.length > 0);
  const settings: AreaRow = {
    id: SETTINGS,
    icon: SETTINGS,
    label: actionTexts['app.settings'],
    views: [],
  };

  const isActive = ({ id, views }: AreaRow) =>
    active !== undefined && (active.id === id || views.some(({ page }) => page === active.id));
  const entries = [...rows, settings].flatMap((row) => [
    row.id,
    ...(isOpen && isActive(row) ? row.views.map(({ id }) => id) : []),
  ]);
  const activeView = rows.flatMap(({ views }) => views).find(({ page }) => page === active?.id);
  const roving = useRoving(entries, activeView && isOpen ? activeView.id : undefined, 'column');

  const areaRow = (row: AreaRow) => {
    const isCurrent = isActive(row);
    // With its views below, the area is only open; alone it stands for them.
    const isMarked = isCurrent && (!isOpen || row.views.length === 0);
    const shortcut = row.id === SETTINGS ? 'Mod+Comma' : `Mod+${String(areas.indexOf(row.id) + 1)}`;
    const button = (
      <button
        type="button"
        {...roving.entry(row.id)}
        className={classes(
          'nav__item focus-inside',
          isCurrent && !isMarked && 'nav__item--open',
          isMarked && 'nav__item--active',
        )}
        aria-label={isOpen ? undefined : row.label}
        aria-current={isMarked ? 'page' : undefined}
        aria-expanded={isOpen && row.views.length > 0 ? isCurrent : undefined}
        onClick={() => {
          if (row.id === SETTINGS) app.openPage(SETTINGS);
          else app.openArea(row.id);
        }}
      >
        <Icon name={row.icon} />
        {isOpen && <span className="nav__label">{row.label}</span>}
      </button>
    );
    return isOpen ? (
      button
    ) : (
      <Tooltip text={row.label} shortcut={shortcutText(shortcut, app.system)} side="right">
        {button}
      </Tooltip>
    );
  };

  return (
    <nav
      className={classes('nav', !isOpen && 'nav--collapsed')}
      aria-label={frameTexts.navigation}
      onKeyDown={roving.onKeyDown}
      {...zone('navigation', !isOpen)}
    >
      <ScrollArea className="nav__areas" tabIndex={-1}>
        <ul className="nav__list">
          {rows.map((row) => (
            <li key={row.id}>
              {areaRow(row)}
              {isOpen && isActive(row) && row.views.length > 0 && (
                <ul className="nav__list nav__views">
                  {row.views.map((view) => (
                    <li key={view.id}>
                      <button
                        type="button"
                        {...roving.entry(view.id)}
                        className={classes(
                          'nav__item focus-inside',
                          view === activeView && 'nav__item--active',
                        )}
                        aria-current={view === activeView ? 'page' : undefined}
                        onClick={() => {
                          app.openPage(view.page);
                        }}
                      >
                        <span className="nav__label">{pageText(view.title)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <div className="nav__foot">{areaRow(settings)}</div>
    </nav>
  );
}
