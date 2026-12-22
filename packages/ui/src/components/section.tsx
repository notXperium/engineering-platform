import { Collapsible, Tabs } from 'radix-ui';
import type { ReactNode } from 'react';
import { Icon } from '../icons/icon.tsx';

export interface SectionProps {
  readonly title: string;
  readonly count?: number;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** At the right end of the head, such as a button "Add". */
  readonly action?: ReactNode;
  readonly children: ReactNode;
}

/** Content of a panel below a head that opens and closes it. */
export function Section({ title, count, open, onOpenChange, action, children }: SectionProps) {
  return (
    <Collapsible.Root className="section" open={open} onOpenChange={onOpenChange}>
      <div className="section__head">
        <Collapsible.Trigger
          className="section__toggle focus-inside"
          onKeyDown={(event) => {
            const wanted = { ArrowRight: true, ArrowLeft: false }[event.key];
            if (wanted === undefined) return;
            event.preventDefault();
            if (wanted !== open) onOpenChange(wanted);
          }}
        >
          <Icon name={open ? 'chevron-down' : 'chevron-right'} />
          <span className="section__title">{title}</span>{' '}
          {count !== undefined && <span className="section__count">{count}</span>}
        </Collapsible.Trigger>
        {action}
      </div>
      <Collapsible.Content className="section__content">
        <div className="section__inner">{children}</div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

export interface MiniTabsProps {
  /** Read aloud. */
  readonly label: string;
  /** Two to four. */
  readonly tabs: readonly {
    readonly id: string;
    readonly title: string;
    readonly content: ReactNode;
  }[];
  readonly active: string;
  readonly onChange: (id: string) => void;
}

/** A few views inside of a panel or a popover. Never in the workspace. */
export function MiniTabs({ label, tabs, active, onChange }: MiniTabsProps) {
  return (
    <Tabs.Root className="mini-tabs" value={active} onValueChange={onChange}>
      <Tabs.List className="mini-tabs__list" aria-label={label}>
        {tabs.map(({ id, title }) => (
          <Tabs.Trigger key={id} value={id} className="mini-tab focus-inside">
            {title}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map(({ id, content }) => (
        <Tabs.Content key={id} value={id} className="mini-tabs__content focus-inside">
          {content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
