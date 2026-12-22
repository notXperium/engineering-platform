import type { ButtonHTMLAttributes, Ref } from 'react';
import type { IconName } from '../icons/icon-table.ts';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';
import { Tooltip } from './tooltip.tsx';
import { Spinner } from './waiting.tsx';

type Native = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'aria-pressed'>;

export interface ButtonProps extends Native {
  /** Verb and object: "Create project". */
  readonly label: string;
  /** "primary" at most once for each dialog, form or empty state; "danger" only in a dialog. */
  readonly kind?: 'normal' | 'primary' | 'subtle' | 'danger';
  readonly small?: boolean;
  readonly icon?: IconName;
  /** For a button that switches something on and off. */
  readonly pressed?: boolean;
  /** The action is running: the button waits and shows it. */
  readonly loading?: boolean;
  readonly ref?: Ref<HTMLButtonElement>;
}

export function Button(props: ButtonProps) {
  const {
    label,
    kind = 'normal',
    small,
    icon,
    pressed,
    loading,
    disabled,
    className,
    ...rest
  } = props;
  return (
    <button
      type="button"
      {...rest}
      className={classes(
        'button',
        kind !== 'normal' && `button--${kind}`,
        small && 'button--sm',
        className,
      )}
      disabled={disabled === true || loading === true}
      aria-pressed={pressed}
      aria-busy={loading}
    >
      {loading ? <Spinner /> : icon && <Icon name={icon} />}
      {label}
    </button>
  );
}

export interface IconButtonProps extends Native {
  readonly icon: IconName;
  /** What it does. Shown as a tooltip and read aloud. */
  readonly label: string;
  /** Shown behind the label, as the system writes it. */
  readonly shortcut?: string;
  readonly pressed?: boolean;
  readonly small?: boolean;
  readonly ref?: Ref<HTMLButtonElement>;
}

/** A button that shows only an icon. It always has a tooltip. */
export function IconButton(props: IconButtonProps) {
  const { icon, label, shortcut, pressed, small, className, ...rest } = props;
  return (
    <Tooltip text={label} {...(shortcut !== undefined && { shortcut })}>
      <button
        type="button"
        {...rest}
        className={classes('icon-button', small && 'icon-button--sm', className)}
        aria-label={label}
        aria-pressed={pressed}
      >
        <Icon name={icon} />
      </button>
    </Tooltip>
  );
}

export interface LinkButtonProps extends Native {
  readonly label: string;
  /** In a finding and in a toast. */
  readonly strong?: boolean;
  readonly ref?: Ref<HTMLButtonElement>;
}

/** An action at the end of a row or a sentence, such as "Show". */
export function LinkButton({ label, strong, className, ...rest }: LinkButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={classes('link-button', strong && 'link-button--strong', className)}
    >
      {label}
    </button>
  );
}
