import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';
import { Tooltip } from './tooltip.tsx';

export type Tone = 'positive' | 'attention' | 'negative' | 'neutral';

export interface StatusProps {
  /** Which state has which tone, sign and word, says docs/design.md, section 13. */
  readonly tone: Tone;
  readonly icon: IconName;
  readonly word: string;
  /** Only where there is no room, in the graph and in counters. The tooltip then says the word. */
  readonly iconOnly?: boolean;
}

/** The one form in which every state appears: a sign and a word. */
export function Status({ tone, icon, word, iconOnly }: StatusProps) {
  if (iconOnly) {
    return (
      <Tooltip text={word}>
        <span className={classes('status', `status--${tone}`)} role="img" aria-label={word}>
          <Icon name={icon} />
        </span>
      </Tooltip>
    );
  }
  return (
    <span className={classes('status', `status--${tone}`)}>
      <Icon name={icon} />
      {word}
    </span>
  );
}
