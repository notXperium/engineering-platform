import { tableTexts } from '@platform/texts';
import { useRef, useState, type PointerEvent } from 'react';
import { classes } from '../components/classes.ts';
import { Checkbox } from '../components/toggles.tsx';
import type { Field } from '../fields/field.ts';
import { Icon } from '../icons/icon.tsx';
import type { ColumnConfig } from './view-config.ts';

export interface ColumnListProps {
  readonly fields: readonly Field[];
  readonly columns: readonly ColumnConfig[];
  /** Columns that name the object; they cannot be taken away. */
  readonly fixed: readonly string[];
  readonly onChange: (make: (now: readonly ColumnConfig[]) => readonly ColumnConfig[]) => void;
}

/** Every field with a box to tick; those that are shown first, in their order (10.6). */
export function ColumnList({ fields, columns, fixed, onChange }: ColumnListProps) {
  const list = useRef<HTMLDivElement>(null);
  /** The row that is pulled, and the place in front of which it would be put. */
  const [pulled, setPulled] = useState<{ readonly field: string; readonly place: number }>();
  const shown = columns.map(({ field }) => field);
  const rows = [
    ...shown.flatMap((path) => fields.find((one) => one.path === path) ?? []),
    ...fields.filter(({ path }) => !shown.includes(path)),
  ];
  const move = (path: string, place: number) => {
    onChange((now) => {
      const from = now.findIndex((one) => one.field === path);
      const moved = now[from];
      if (!moved) return now;
      const others = now.filter((one) => one !== moved);
      return others.toSpliced(place > from ? place - 1 : place, 0, moved);
    });
  };
  const placeAt = (event: PointerEvent): number => {
    const heads = [...(list.current?.children ?? [])].slice(0, shown.length);
    const found = heads.findIndex((row) => {
      const { top, height } = row.getBoundingClientRect();
      return event.clientY < top + height / 2;
    });
    return found < 0 ? shown.length : found;
  };

  return (
    <div className="column-list" ref={list}>
      {rows.map(({ path, name }, index) => {
        const isShown = shown.includes(path);
        return (
          <div
            key={path}
            className={classes(
              'column-list__row',
              pulled?.field === path && 'column-list__row--pulled',
              pulled?.place === index && isShown && 'column-list__row--drop',
              pulled?.place === shown.length &&
                index === shown.length - 1 &&
                'column-list__row--drop-after',
            )}
          >
            <button
              type="button"
              className="column-list__grip"
              aria-label={tableTexts.moveColumn(name)}
              // Only what is shown has a place among the columns.
              disabled={!isShown}
              onKeyDown={(event) => {
                const step = { ArrowUp: -1, ArrowDown: 2 }[event.key];
                if (step === undefined) return;
                event.preventDefault();
                const place = index + step;
                if (place >= 0 && place <= shown.length) move(path, place);
              }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setPulled({ field: path, place: index });
              }}
              onPointerMove={(event) => {
                if (pulled) setPulled({ field: path, place: placeAt(event) });
              }}
              onPointerUp={() => {
                if (pulled && pulled.place !== index && pulled.place !== index + 1) {
                  move(path, pulled.place);
                }
                setPulled(undefined);
              }}
              onPointerCancel={() => {
                setPulled(undefined);
              }}
            >
              <Icon name="grip" />
            </button>
            <Checkbox
              label={name}
              checked={isShown}
              disabled={fixed.includes(path)}
              onChange={(isOn) => {
                onChange((now) =>
                  isOn
                    ? [...now.filter(({ field }) => field !== path), { field: path }]
                    : now.filter(({ field }) => field !== path),
                );
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
