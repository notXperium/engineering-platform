import { tableTexts } from '@platform/texts';
import { useRef, useState, type PointerEvent } from 'react';
import { classes } from '../components/classes.ts';
import { Shortened } from '../components/tooltip.tsx';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import type { Field } from '../fields/field.ts';
import type { SortConfig } from './view-config.ts';

export interface ShownColumn {
  readonly field: Field;
  readonly width: number;
}

export interface TableHeadProps {
  readonly columns: readonly ShownColumn[];
  readonly sort: readonly SortConfig[];
  /** Path of the field whose head has the cursor. */
  readonly cursor: string | undefined;
  readonly cellId: (column: number) => string;
  readonly onSort: (field: string) => void;
  /** Every step while the edge is pulled; then once more with `isDone`. */
  readonly onResize: (field: string, width: number, isDone: boolean) => void;
  /** Makes the column as wide as its content. */
  readonly onFit: (field: string) => void;
  /** Puts the column in front of the one that stands at this place now. */
  readonly onMove: (field: string, place: number) => void;
}

/** Numbers stand at the right, and so do their heads (docs/design.md, 10.7). */
export const isNumber = ({ kind }: Field): boolean =>
  kind === 'integer' || kind === 'number' || kind === 'quantity';

/** The next one after a click: ascending, descending, none (docs/design.md, 10.3). */
export function nextSort(sort: readonly SortConfig[], field: string): readonly SortConfig[] {
  const now = sort.find((one) => one.field === field);
  if (!now) return [{ field, dir: 'asc' }];
  return now.dir === 'asc' ? [{ field, dir: 'desc' }] : [];
}

/** A head is pulled only when the pointer has moved this far; less is a click. */
const PULL = tokens['space.2'];

export function TableHead(props: TableHeadProps) {
  const { columns, sort, cursor, cellId, onSort, onResize, onFit, onMove } = props;
  /** The head that is pulled, and the place in front of which it would be put. */
  const [pulled, setPulled] = useState<{ readonly field: string; readonly place: number }>();
  const start = useRef<{ readonly x: number; readonly field: string } | undefined>(undefined);
  /** A click follows the release of the button, and then it must not sort. */
  const wasPulled = useRef(false);

  const placeAt = (event: PointerEvent<HTMLElement>): number => {
    const heads = [...(event.currentTarget.parentElement?.children ?? [])];
    const found = heads.findIndex((head) => {
      const { left, width } = head.getBoundingClientRect();
      return event.clientX < left + width / 2;
    });
    return found < 0 ? heads.length : found;
  };
  const end = () => {
    start.current = undefined;
    setPulled(undefined);
  };

  return (
    <div className="table__head" role="row" aria-rowindex={1}>
      {columns.map(({ field, width }, index) => {
        const { path } = field;
        const dir = sort.find((one) => one.field === path)?.dir;
        return (
          <div
            key={path}
            id={cellId(index)}
            role="columnheader"
            aria-colindex={index + 1}
            aria-label={field.name}
            aria-sort={dir === undefined ? undefined : dir === 'asc' ? 'ascending' : 'descending'}
            data-field={path}
            className={classes(
              'table__cell',
              isNumber(field) && 'table__cell--number',
              dir !== undefined && 'table__cell--sorted',
              cursor === path && 'table__cell--focus',
              pulled?.field === path && 'table__cell--pulled',
              pulled?.place === index && 'table__cell--drop',
              pulled?.place === columns.length &&
                index === columns.length - 1 &&
                'table__cell--drop-after',
            )}
            onClick={() => {
              if (!wasPulled.current) onSort(path);
            }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              wasPulled.current = false;
              start.current = { x: event.clientX, field: path };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const { current } = start;
              if (current?.field !== path) return;
              if (!wasPulled.current && Math.abs(event.clientX - current.x) < PULL) return;
              wasPulled.current = true;
              setPulled({ field: path, place: placeAt(event) });
            }}
            onPointerUp={() => {
              if (pulled && pulled.place !== index && pulled.place !== index + 1) {
                onMove(path, pulled.place);
              }
              end();
            }}
            onPointerCancel={end}
          >
            <Shortened text={field.shortName} />
            {dir !== undefined && <Icon name={dir === 'asc' ? 'sort-up' : 'sort-down'} />}
            <Edge field={field} width={width} onResize={onResize} onFit={onFit} />
          </div>
        );
      })}
    </div>
  );
}

interface EdgeProps extends Pick<TableHeadProps, 'onResize' | 'onFit'> {
  readonly field: Field;
  readonly width: number;
}

/** The grip on the right edge. The keyboard changes the width from the head itself. */
function Edge({ field, width, onResize, onFit }: EdgeProps) {
  const [grip, setGrip] = useState<{ readonly x: number; readonly width: number }>();
  const widthAt = (event: PointerEvent) =>
    grip === undefined
      ? width
      : Math.round(
          Math.max(tokens['size.table.column-min-width'], grip.width + event.clientX - grip.x),
        );
  const release = (event: PointerEvent) => {
    if (!grip) return;
    const next = widthAt(event);
    setGrip(undefined);
    if (next !== grip.width) onResize(field.path, next, true);
  };
  return (
    <span
      className="table__resize"
      role="separator"
      aria-orientation="vertical"
      aria-label={tableTexts.resizeColumn(field.name)}
      aria-valuenow={width}
      {...(grip && { 'data-active': '' })}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        onFit(field.path);
      }}
      onPointerDown={(event) => {
        event.stopPropagation();
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setGrip({ x: event.clientX, width });
      }}
      onPointerMove={(event) => {
        if (!grip) return;
        event.stopPropagation();
        onResize(field.path, widthAt(event), false);
      }}
      onPointerUp={(event) => {
        event.stopPropagation();
        release(event);
      }}
      onPointerCancel={release}
    />
  );
}
