import { choiceTexts, componentTexts, tableTexts, valueTexts } from '@platform/texts';
import { useState, type ReactElement } from 'react';
import { Button } from '../components/button.tsx';
import { TextField } from '../components/field.tsx';
import { Popover } from '../components/popover.tsx';
import { Select } from '../components/select.tsx';
import type { Field } from '../fields/field.ts';
import {
  conditionKinds,
  needsValue,
  readText,
  type Condition,
  type ConditionKind,
} from '../fields/value-text.ts';
import { conditionOf } from './view-config.ts';

export const conditionTexts = choiceTexts.view['props.filter.op'];

export interface FilterPopoverProps {
  readonly fields: readonly Field[];
  /** The condition that is changed. Without one, a new one is added. */
  readonly condition?: Condition;
  readonly onApply: (condition: Condition) => void;
  readonly trigger: ReactElement;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

/** The form for one condition (docs/design.md, 10.4). */
export function FilterPopover(props: FilterPopoverProps) {
  const { fields, condition, onApply, trigger, open, onOpenChange } = props;
  return (
    <Popover trigger={trigger} title={tableTexts.filter} open={open} onOpenChange={onOpenChange}>
      <FilterForm
        fields={fields}
        condition={condition}
        onCancel={() => {
          onOpenChange(false);
        }}
        onApply={(next) => {
          onApply(next);
          onOpenChange(false);
        }}
      />
    </Popover>
  );
}

interface FilterFormProps {
  readonly fields: readonly Field[];
  readonly condition: Condition | undefined;
  readonly onCancel: () => void;
  readonly onApply: (condition: Condition) => void;
}

/** A reference and a value without a field of its own can only be searched. */
const conditionsFor = (field: Field | undefined): readonly ConditionKind[] =>
  field && ['object', 'objects', 'other'].includes(field.kind)
    ? conditionKinds.filter((op) => op !== 'eq' && op !== 'ne')
    : conditionKinds;

function FilterForm({ fields, condition, onCancel, onApply }: FilterFormProps) {
  const [path, setPath] = useState(condition?.field);
  const [chosenOp, setOp] = useState<ConditionKind>(condition?.op ?? 'eq');
  const [value, setValue] = useState(condition?.value ?? '');
  const field = fields.find((one) => one.path === path);
  const allowed = conditionsFor(field);
  const op = allowed.includes(chosenOp) ? chosenOp : (allowed[0] ?? 'contains');
  const canApply = field !== undefined && (!needsValue(op) || value.trim() !== '');
  const options = optionsOf(field);
  const [error, setError] = useState<string>();
  const apply = () => {
    if (!canApply) return;
    // A typed number or date has to be one, as in a cell. "contains" looks for any text.
    const isCompared = (op === 'eq' || op === 'ne') && !options;
    const reading = isCompared ? readText(field, value) : undefined;
    if (reading?.ok === false) setError(reading.sentence);
    else onApply(conditionOf(field.path, op, value.trim()));
  };

  return (
    <div
      className="filter-form"
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
        // A list with a search has its own Enter; it does not come through here.
        event.preventDefault();
        apply();
      }}
    >
      <div className="filter-form__row">
        <Select
          label={tableTexts.field}
          placeholder={valueTexts.choose(tableTexts.field)}
          options={fields.map((one) => ({ value: one.path, label: one.name }))}
          value={path}
          onChange={(next) => {
            setPath(next);
            setValue('');
            setError(undefined);
          }}
        />
        <Select
          label={tableTexts.condition}
          options={allowed.map((one) => ({ value: one, label: conditionTexts[one] }))}
          value={op}
          onChange={(next) => {
            setOp(allowed.find((one) => one === next) ?? op);
            setError(undefined);
          }}
        />
      </div>
      {needsValue(op) &&
        (options && op !== 'contains' ? (
          <Select
            label={tableTexts.value}
            placeholder={valueTexts.choose(tableTexts.value)}
            options={options}
            value={value === '' ? undefined : value}
            onChange={setValue}
          />
        ) : (
          <TextField
            label={tableTexts.value}
            value={value}
            onEdit={(next) => {
              setValue(next);
              setError(undefined);
            }}
            onCommit={setValue}
            {...(error !== undefined && { error })}
          />
        ))}
      <div className="popover__actions">
        <Button label={componentTexts.cancel} onClick={onCancel} />
        <Button
          kind="primary"
          label={condition ? tableTexts.changeFilter : tableTexts.addFilter}
          disabled={!canApply}
          onClick={apply}
        />
      </div>
    </div>
  );
}

/** What can be chosen as the value; undefined where it is typed. */
function optionsOf(field: Field | undefined) {
  if (field?.kind === 'boolean') {
    return [
      { value: 'true', label: valueTexts.yes },
      { value: 'false', label: valueTexts.no },
    ];
  }
  return field && field.options.length > 0 ? field.options : undefined;
}
