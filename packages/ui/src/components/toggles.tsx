import {
  Checkbox as RadixCheckbox,
  RadioGroup as RadixRadio,
  Switch as RadixSwitch,
} from 'radix-ui';
import { useId } from 'react';
import { Icon } from '../icons/icon.tsx';
import { classes } from './classes.ts';

export interface CheckboxProps {
  readonly label: string;
  /** "mixed": some of what it stands for is on. */
  readonly checked: boolean | 'mixed';
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
}

/** For something that takes effect only with a further step. */
export function Checkbox({ label, checked, onChange, disabled }: CheckboxProps) {
  const id = useId();
  return (
    <div className={classes('checkbox', disabled && 'checkbox--disabled')}>
      <RadixCheckbox.Root
        id={id}
        className="checkbox__box"
        checked={checked === 'mixed' ? 'indeterminate' : checked}
        disabled={disabled ?? false}
        onCheckedChange={(next) => {
          onChange(next === true);
        }}
      >
        <RadixCheckbox.Indicator>
          <Icon name={checked === 'mixed' ? 'subtract' : 'check'} />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export interface SwitchProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
}

/** For something that takes effect at once. */
export function Switch({ label, checked, onChange, disabled }: SwitchProps) {
  const id = useId();
  return (
    <div className={classes('switch', disabled && 'switch--disabled')}>
      <RadixSwitch.Root
        id={id}
        className="switch__track"
        checked={checked}
        disabled={disabled ?? false}
        onCheckedChange={onChange}
      >
        <RadixSwitch.Thumb className="switch__thumb" />
      </RadixSwitch.Root>
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export interface RadioGroupProps {
  /** Read aloud. */
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    /** What it means, below the label. */
    readonly hint?: string;
    readonly disabled?: boolean;
  }[];
}

/** Exactly one of a few possibilities that need an explanation. */
export function RadioGroup({ label, value, onChange, options }: RadioGroupProps) {
  const id = useId();
  return (
    <RadixRadio.Root
      className="radio-group"
      aria-label={label}
      value={value}
      onValueChange={onChange}
    >
      {options.map((option) => {
        const controlId = `${id}-${option.value}`;
        return (
          <div
            key={option.value}
            className={classes('radio', option.disabled && 'radio--disabled')}
          >
            <RadixRadio.Item
              id={controlId}
              className="radio__dot"
              value={option.value}
              disabled={option.disabled ?? false}
              aria-describedby={option.hint === undefined ? undefined : `${controlId}-hint`}
            >
              <RadixRadio.Indicator className="radio__point" />
            </RadixRadio.Item>
            <label htmlFor={controlId}>
              {option.label}
              {option.hint !== undefined && (
                <span className="radio__hint" id={`${controlId}-hint`}>
                  {option.hint}
                </span>
              )}
            </label>
          </div>
        );
      })}
    </RadixRadio.Root>
  );
}
