import { tableTexts } from '@platform/texts';
import type { ButtonHTMLAttributes, Ref } from 'react';
import { Icon } from '../icons/icon.tsx';
import { Tooltip } from './tooltip.tsx';

export interface FilterChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type' | 'value'
> {
  /** "Status" */
  readonly field: string;
  /** "is" */
  readonly condition: string;
  /** "Draft"; missing where the condition needs none. */
  readonly value?: string | undefined;
  readonly onRemove: () => void;
  /** For the button that opens the form. */
  readonly ref?: Ref<HTMLButtonElement>;
}

/**
 * A condition of a filter that is set (docs/design.md, 8.24). A click opens its
 * form; everything a popover gives its button goes to that button.
 */
export function FilterChip(props: FilterChipProps) {
  const { field, condition, value, onRemove, ref, ...rest } = props;
  return (
    <span className="chip">
      <button
        type="button"
        {...rest}
        ref={ref}
        className="chip__main"
        aria-label={[field, condition, value].filter((part) => part !== undefined).join(' ')}
      >
        <span className="chip__field">{field}</span>
        <span className="chip__op">{condition}</span>
        {value !== undefined && <span className="chip__value">{value}</span>}
      </button>
      <Tooltip text={tableTexts.removeFilter}>
        <button
          type="button"
          className="chip__remove"
          aria-label={`${tableTexts.removeFilter}: ${field}`}
          onClick={onRemove}
        >
          <Icon name="close" />
        </button>
      </Tooltip>
    </span>
  );
}
