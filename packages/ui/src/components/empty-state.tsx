import type { ReactNode } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';

export interface EmptyStateProps {
  /** For a whole view. Without it, the short form for a panel or a section. */
  readonly icon?: IconName;
  readonly title: string;
  /** How to begin, in one sentence. */
  readonly text?: string;
  /** At most one button. */
  readonly action?: ReactNode;
}

export function EmptyState({ icon, title, text, action }: EmptyStateProps) {
  return (
    <div className={classes('empty', icon && 'empty--full')}>
      {icon && <Icon name={icon} size={32} />}
      <h2 className="empty__title">{title}</h2>
      {text !== undefined && <p className="empty__text">{text}</p>}
      {action}
    </div>
  );
}
