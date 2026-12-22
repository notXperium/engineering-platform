// A saved view of a table: which columns it has and what it shows
// (01-datenschema.md, section 7.6; docs/design.md, 10.4 to 10.6).

import {
  propsOf,
  schemaIndex,
  type GraphReader,
  type Id,
  type JsonObject,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { isObject } from '../fields/field.ts';
import {
  conditionKinds,
  needsValue,
  type Condition,
  type ConditionKind,
} from '../fields/value-text.ts';
import { tokens } from '../tokens/values.ts';

export interface ColumnConfig {
  readonly field: string;
  /** In pixels. Missing until the user has changed it. */
  readonly width?: number;
}

export interface SortConfig {
  readonly field: string;
  readonly dir: 'asc' | 'desc';
}

export interface TableConfig {
  readonly columns: readonly ColumnConfig[];
  readonly sort: readonly SortConfig[];
  /** All of them have to be met. */
  readonly filter: readonly Condition[];
  readonly group?: string;
}

/** What a view may change; `group: undefined` ends the groups. */
export type ConfigChange = { readonly [Part in keyof TableConfig]?: TableConfig[Part] | undefined };

export const VIEW = 'view';

/** The saved views of this table, the oldest first. */
export function viewsOf(graph: GraphReader, type: string): readonly ModelObject[] {
  return graph.objects(VIEW).filter((view) => {
    const { kind, target } = propsOf(view);
    return kind === 'table' && target === type;
  });
}

/** Columns that a table always has: what names the object (10.6). */
export function fixedColumns(graph: Pick<GraphReader, 'schema'>, type: string): readonly string[] {
  const def = schemaIndex(graph.schema).types.get(type);
  return def?.keyPrefix === undefined ? ['title'] : ['key', 'title'];
}

/** What stands in the file, as far as it fits. A view from outside may hold anything. */
export function configOf(view: ModelObject, fixed: readonly string[]): TableConfig {
  const { columns, sort, filter, group } = propsOf(view);
  const known = unique(
    entriesOf(columns).map(({ field, width }) => ({
      field,
      ...(typeof width === 'number' && width > 0 && { width }),
    })),
  );
  const missing = fixed.filter((field) => !known.some((column) => column.field === field));
  return {
    columns: [...missing.map((field) => ({ field })), ...known],
    sort: unique(
      entriesOf(sort).map(({ field, dir }) => ({ field, dir: dir === 'desc' ? 'desc' : 'asc' })),
    ),
    filter: entriesOf(filter).flatMap(({ field, op, value }): Condition[] => {
      const kind = conditionKinds.find((one) => one === op);
      if (!kind) return [];
      return [{ field, op: kind, ...(typeof value === 'string' && { value }) }];
    }),
    ...(typeof group === 'string' && { group }),
  };
}

type Entry = JsonObject & { readonly field: string };

function entriesOf(value: JsonValue | undefined): readonly Entry[] {
  if (!Array.isArray(value)) return [];
  return (value as readonly JsonValue[]).filter(
    (item): item is Entry => isObject(item) && typeof item['field'] === 'string',
  );
}

/** A column that stands there twice would be drawn over itself. */
function unique<Item extends { readonly field: string }>(items: readonly Item[]): readonly Item[] {
  return items.filter(
    ({ field }, index) => items.findIndex((other) => other.field === field) === index,
  );
}

/** The properties of the view that say this. null takes a property away. */
export function propsFor(change: ConfigChange): JsonObject {
  const { columns, sort, filter } = change;
  return {
    ...(columns && { columns: columns.map((column) => ({ ...column })) }),
    ...(sort && { sort: sort.length > 0 ? sort.map((one) => ({ ...one })) : null }),
    ...(filter && { filter: filter.length > 0 ? filter.map((one) => ({ ...one })) : null }),
    ...('group' in change && { group: change.group ?? null }),
  };
}

/** A condition as it is saved: without a value where there is none. */
export function conditionOf(field: string, op: ConditionKind, value: string): Condition {
  return needsValue(op) ? { field, op, value } : { field, op };
}

export const widthOf = ({ width }: ColumnConfig): number =>
  Math.max(tokens['size.table.column-min-width'], width ?? tokens['size.table.column-width']);

const signs = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/**
 * The identifier of the view "All elements". It follows from the project and
 * the type, so two windows, or two computers, never make two of them: the
 * second one finds the first. It is as old as the project, and so it stands
 * before all others.
 */
export function firstViewId(project: Id, type: string): Id {
  let id = project.slice(0, 10);
  const text = `${project} table ${type}`;
  // Numbers from the text that look like chance (FNV-1a, stirred once more).
  for (let place = 0; id.length < 26; place++) {
    let hash = 0x811c9dc5 ^ place;
    for (let index = 0; index < text.length; index++) {
      hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
    }
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x2c1b3c6d);
    hash ^= hash >>> 12;
    id += signs.charAt((hash >>> 0) % signs.length);
  }
  return id;
}
