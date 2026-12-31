import { titleOf, type GraphReader, type Id, type ModelObject } from '@platform/core/model';
import { newText, tableTexts } from '@platform/texts';
import { memo, useId, useState, type ReactNode } from 'react';
import { classes } from '../components/classes.ts';
import { LinkButton } from '../components/button.tsx';
import { Icon } from '../icons/icon.tsx';
import { tokens } from '../tokens/values.ts';
import { faultOf, valueAt, type Fault, type Field } from '../fields/field.ts';
import { FieldInput, type FieldEndedBy } from '../fields/field-input.tsx';
import { FieldValue } from '../fields/field-value.tsx';
import type { JsonValue } from '@platform/core/model';
import { isNumber, type ShownColumn } from './table-head.tsx';
import type { Line } from './table-rows.ts';

/** A cell that is a field right now. */
export interface Editing {
  readonly row: Id;
  readonly field: string;
  /** What was typed to begin. */
  readonly start?: string | undefined;
  /** Why the value was refused. */
  readonly sentence?: string | undefined;
  /** There is no room below: what hangs on the cell goes up. */
  readonly isAbove: boolean;
  /** What hangs at the cell begins at its right edge, because there is more room to the left. */
  readonly isAtEnd: boolean;
}

export interface EditingActions {
  readonly finish: (by: FieldEndedBy, value?: JsonValue | null) => void;
  readonly cancel: () => void;
  readonly tell: (sentence: string | undefined) => void;
}

interface Placed {
  /** Number of the line, and where it lies. */
  readonly index: number;
  readonly top: number;
  readonly cellId: (row: number, column: number) => string;
}

/** The head is the first row for whoever reads the table aloud. */
const rowNumber = (index: number): number => index + 2;

export interface ObjectRowProps extends Placed {
  readonly object: ModelObject;
  readonly columns: readonly ShownColumn[];
  readonly isSelected: boolean;
  readonly isIndented: boolean;
  /** Path of the field whose cell has the cursor. */
  readonly cursor: string | undefined;
  readonly editing: Editing | undefined;
  readonly actions: EditingActions;
  /** The whole model, with hidden modules: only there a reference is right or wrong. */
  readonly graph: GraphReader;
}

/** Drawn again only when something of its own changes: a table has many of them. */
export const ObjectRow = memo(function ObjectRow(props: ObjectRowProps) {
  const { object, columns, index, top, cellId, isSelected, isIndented, cursor } = props;
  const { editing, actions, graph } = props;
  /** Only the cell under the pointer can show a tooltip; all of them would be too many. */
  const [hovered, setHovered] = useState<string>();
  return (
    <div
      role="row"
      aria-rowindex={rowNumber(index)}
      aria-selected={isSelected}
      data-row={object.id}
      className={classes(
        'table__row',
        isSelected && 'table__row--selected',
        isIndented && 'table__row--in-group',
      )}
      style={{ top }}
      onPointerLeave={() => {
        setHovered(undefined);
      }}
    >
      {columns.map(({ field, width }, column) => {
        const { path } = field;
        const isEdited = editing?.field === path;
        const fault = faultOf(graph, object, field);
        const value = valueAt(object, path);
        const indent = isIndented && column === 0 ? tokens['size.table.group-indent'] : PADDING;
        return (
          <div
            key={path}
            id={cellId(index, column)}
            role="gridcell"
            aria-colindex={column + 1}
            aria-readonly={field.readOnly}
            data-field={path}
            className={classes(
              'table__cell',
              isNumber(field) && 'table__cell--number',
              cursor === path && !isEdited && 'table__cell--focus',
              isEdited && 'table__cell--editing',
              isEdited && field.kind === 'text' && 'table__cell--tall',
              isEdited && editing.sentence !== undefined && 'table__cell--error',
              isEdited && editing.isAbove && 'table__cell--above',
              isEdited && editing.isAtEnd && 'table__cell--at-end',
            )}
            onPointerEnter={() => {
              setHovered(path);
            }}
          >
            {isEdited ? (
              <CellInput
                field={field}
                objectName={titleOf(object)}
                value={value}
                fault={fault}
                editing={editing}
                actions={actions}
              />
            ) : (
              <FieldValue
                field={field}
                value={value}
                fault={fault}
                width={width - indent - PADDING}
                quiet={hovered !== path}
              />
            )}
          </div>
        );
      })}
    </div>
  );
});

const PADDING = tokens['space.4'];

interface CellInputProps {
  readonly field: Field;
  readonly objectName?: string | undefined;
  readonly value: JsonValue | undefined;
  readonly fault?: Fault | undefined;
  readonly editing: Omit<Editing, 'row' | 'field' | 'isAtEnd'>;
  readonly actions: EditingActions;
}

function CellInput({ field, objectName, value, fault, editing, actions }: CellInputProps) {
  const errorId = useId();
  // A faulty value says why from the start, until something else is typed.
  const [isTouched, setIsTouched] = useState(false);
  const sentence = editing.sentence ?? (isTouched ? undefined : fault?.sentence);
  return (
    <>
      <FieldInput
        field={field}
        objectName={objectName}
        value={value}
        fault={fault}
        start={editing.start}
        errorId={editing.sentence === undefined ? undefined : errorId}
        onFinish={actions.finish}
        onCancel={actions.cancel}
        onProblem={(problem) => {
          setIsTouched(true);
          actions.tell(problem);
        }}
      />
      {sentence !== undefined && (
        <CellMessage id={errorId} text={sentence}>
          {fault && !field.required && (
            <LinkButton
              label={tableTexts.clear}
              // Before the field notices that the focus leaves it.
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              onClick={() => {
                actions.finish('pick', null);
              }}
            />
          )}
        </CellMessage>
      )}
    </>
  );
}

/** Why a value does not fit, on a small surface right at its cell (docs/design.md, 10.2). */
function CellMessage(props: {
  readonly id: string;
  readonly text: string;
  readonly children?: ReactNode;
}) {
  return (
    <div className="table__cell-message">
      <Icon name="problem" />
      <span id={props.id} role="alert">
        {props.text}
      </span>
      {props.children}
    </div>
  );
}

export interface GroupRowProps extends Placed {
  readonly group: Extract<Line, { kind: 'group' }>;
  readonly columnCount: number;
  readonly isCursor: boolean;
}

export function GroupRow({ group, index, top, cellId, columnCount, isCursor }: GroupRowProps) {
  return (
    <div
      role="row"
      aria-rowindex={rowNumber(index)}
      aria-expanded={group.isOpen}
      data-row={group.key}
      className={classes('table__row table__row--group', isCursor && 'table__row--focus')}
      style={{ top }}
    >
      <div
        id={cellId(index, 0)}
        role="gridcell"
        aria-colspan={columnCount}
        className="table__group"
      >
        <Icon name={group.isOpen ? 'chevron-down' : 'chevron-right'} />
        <span className="table__group-title">{group.title}</span>
        <span className="table__group-count">{group.count}</span>
      </div>
    </div>
  );
}

/** The last row: a title typed here makes a new object. */
export interface NewRowProps extends Placed {
  readonly type: string;
  readonly columns: readonly ShownColumn[];
  readonly isCursor: boolean;
  /** Undefined: only the row that invites to. `count` makes every new object start afresh. */
  readonly creating:
    (Pick<Editing, 'start' | 'sentence' | 'isAbove'> & { readonly count: number }) | undefined;
  readonly actions: EditingActions;
}

/** The row in `data-row` of the last row. */
export const NEW = 'new';

export function NewRow(props: NewRowProps) {
  const { type, columns, index, top, cellId, isCursor, creating, actions } = props;
  if (!creating) {
    return (
      <div
        role="row"
        aria-rowindex={rowNumber(index)}
        data-row={NEW}
        className={classes('table__row table__row--new', isCursor && 'table__row--focus')}
        style={{ top }}
      >
        <div
          id={cellId(index, 0)}
          role="gridcell"
          aria-colspan={columns.length}
          className="table__group"
        >
          <Icon name="add" />
          <span>{newText(type)}</span>
        </div>
      </div>
    );
  }
  return (
    <div
      role="row"
      aria-rowindex={rowNumber(index)}
      data-row={NEW}
      className="table__row"
      style={{ top }}
    >
      {columns.map(({ field }, column) => {
        const isTitle = field.path === 'title';
        return (
          <div
            key={field.path}
            id={cellId(index, column)}
            role="gridcell"
            aria-colindex={column + 1}
            className={classes(
              'table__cell',
              isTitle && 'table__cell--editing',
              isTitle && creating.sentence !== undefined && 'table__cell--error',
              isTitle && creating.isAbove && 'table__cell--above',
            )}
          >
            {isTitle && (
              <CellInput
                key={creating.count}
                field={field}
                value={undefined}
                editing={creating}
                actions={actions}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
