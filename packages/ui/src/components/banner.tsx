import type { ReactNode } from 'react';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';

export interface BannerProps {
  readonly kind: 'info' | 'warning' | 'problem';
  /** Default: the sign of its kind. */
  readonly icon?: 'info' | 'warning' | 'problem';
  /** One sentence. */
  readonly text: string;
  /** At most two buttons, the more important one first, the other one "subtle". */
  readonly children?: ReactNode;
}

/**
 * A state that lasts and touches the work. It lies below the head of its view,
 * or below the tabs if it is about the whole project.
 */
export function Banner({ kind, icon = kind, text, children }: BannerProps) {
  return (
    <div className={classes('banner', kind !== 'info' && `banner--${kind}`)} role="status">
      <Icon name={icon} />
      <span>{text}</span>
      {children !== undefined && <div className="banner__actions">{children}</div>}
    </div>
  );
}
