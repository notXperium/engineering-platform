// The schema is data: what types, relations, properties and metrics exist
// (01-datenschema.md, sections 7, 8 and 12). Rules and notation follow from it.

import { compareText } from './json.ts';

interface PropBase {
  readonly required?: boolean;
  /** The user interface shows it nowhere. It still stands in the model and in the file. */
  readonly hidden?: boolean;
}

export type PropDef = PropBase &
  (
    | { readonly type: 'string'; readonly max?: number }
    | { readonly type: 'text' }
    | {
        readonly type: 'integer';
        readonly min?: number;
        readonly default?: number;
        /** Only for showing it: a number of bytes reads as "640 kB". */
        readonly format?: 'bytes';
      }
    | { readonly type: 'number' }
    | { readonly type: 'boolean' }
    | { readonly type: 'date' }
    /** With "now", object.create sets the current time if none is given. */
    | { readonly type: 'datetime'; readonly default?: 'now' }
    | { readonly type: 'enum'; readonly values: readonly string[] }
    | { readonly type: 'ref'; readonly to: readonly string[] }
    /** Identifier of a phase from project.json. */
    | { readonly type: 'phase' }
    | { readonly type: 'quantity' }
    | { readonly type: 'list'; readonly of: PropDef; readonly set?: boolean }
    | { readonly type: 'map'; readonly keys: 'id' | 'metric' | 'string'; readonly of: PropDef }
    | { readonly type: 'object'; readonly fields: PropDefs }
  );

export type PropDefs = Readonly<Record<string, PropDef>>;

export interface TypeDef {
  readonly id: string;
  readonly module: string;
  /** Name of the data file, without its ending. */
  readonly file: string;
  /** Prefix of the short names. Without it, objects of this type have none. */
  readonly keyPrefix?: string;
  /** The first one is the status of a new object. */
  readonly statuses?: readonly string[];
  /** May be an end of relations that allow "any" type. */
  readonly linkable: boolean;
  /**
   * Fields that only the commands of its module set, not object.create and
   * object.update: "title", "props.path".
   */
  readonly managed?: readonly string[];
  readonly props: PropDefs;
}

/** "any": every type that is linkable. "all": every type. */
export type RelationEnd = readonly string[] | 'any' | 'all';

export interface RelationDef {
  readonly id: string;
  readonly module: string;
  readonly from: RelationEnd;
  readonly to: RelationEnd;
  readonly props: PropDefs;
  /** Largest number of incoming links of this type per target. */
  readonly maxIn?: number;
  readonly acyclic?: boolean;
  readonly symmetric?: boolean;
}

export interface MetricDef {
  readonly id: string;
  /** Unit and its factor to the base unit. */
  readonly units: Readonly<Record<string, number>>;
  readonly aggregate: 'sum' | 'none';
}

/** The effective schema of a project. A plain JSON value, so it can be sent to the window. */
export interface Schema {
  readonly types: readonly TypeDef[];
  readonly relations: readonly RelationDef[];
  readonly metrics: readonly MetricDef[];
}

/** What a module adds to the schema (03-module.md, section 2). */
export interface SchemaContribution {
  readonly id: string;
  readonly kind: 'kernel' | 'core' | 'optional' | 'integration';
  readonly types?: readonly TypeDef[];
  readonly relations?: readonly RelationDef[];
  readonly extendTypes?: readonly { readonly type: string; readonly props: PropDefs }[];
  readonly extendRelations?: readonly {
    readonly relation: string;
    readonly from?: readonly string[];
    readonly to?: readonly string[];
  }[];
  readonly metrics?: readonly MetricDef[];
}

export interface SchemaProblem {
  /** "not-linkable": an end that allows "any" type cannot be widened by one that is not linkable. */
  readonly code: 'duplicate' | 'unknown-target' | 'not-linkable';
  readonly module: string;
  readonly what: 'type' | 'relation' | 'metric' | 'file' | 'key-prefix' | 'property';
  readonly id: string;
}

export type ComposedSchema =
  | { readonly ok: true; readonly schema: Schema }
  | { readonly ok: false; readonly problems: readonly SchemaProblem[] };

/** All links stand in one file, so no type may use this name. */
export const LINKS_FILE = 'links';

const kindOrder = { kernel: 0, core: 1, optional: 2, integration: 2 } as const;

/**
 * Puts the effective schema together: kernel, core modules, then the enabled
 * other modules, each group in the given order. schema.json of the project
 * adds nothing yet.
 */
export function composeSchema(contributions: readonly SchemaContribution[]): ComposedSchema {
  const problems: SchemaProblem[] = [];
  const modules = [...contributions].sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind]);

  const collect = <T>(
    what: SchemaProblem['what'],
    items: readonly { readonly module: string; readonly id: string; readonly value: T }[],
  ): Map<string, T> => {
    const found = new Map<string, T>();
    for (const { module, id, value } of items) {
      if (found.has(id)) problems.push({ code: 'duplicate', module, what, id });
      else found.set(id, value);
    }
    return found;
  };
  const own = <T extends { readonly id: string }>(module: string, items: readonly T[] = []) =>
    items.map((value) => ({ module, id: value.id, value }));

  const types = collect(
    'type',
    modules.flatMap((module) => own(module.id, module.types)),
  );
  const relations = collect(
    'relation',
    modules.flatMap((module) => own(module.id, module.relations)),
  );
  const metrics = collect(
    'metric',
    modules.flatMap((module) => own(module.id, module.metrics)),
  );
  collect('file', [
    { module: 'kernel', id: LINKS_FILE, value: null },
    ...[...types.values()].map((type) => ({ module: type.module, id: type.file, value: null })),
  ]);
  collect(
    'key-prefix',
    [...types.values()].flatMap((type) =>
      type.keyPrefix === undefined
        ? []
        : [{ module: type.module, id: type.keyPrefix, value: null }],
    ),
  );

  for (const module of modules) {
    for (const extension of module.extendTypes ?? []) {
      const type = types.get(extension.type);
      if (!type) {
        problems.push({
          code: 'unknown-target',
          module: module.id,
          what: 'type',
          id: extension.type,
        });
        continue;
      }
      for (const id of Object.keys(extension.props)) {
        if (Object.hasOwn(type.props, id)) {
          problems.push({
            code: 'duplicate',
            module: module.id,
            what: 'property',
            id: `${type.id}.${id}`,
          });
        }
      }
      types.set(type.id, { ...type, props: { ...extension.props, ...type.props } });
    }
    for (const extension of module.extendRelations ?? []) {
      const relation = relations.get(extension.relation);
      if (!relation) {
        const id = extension.relation;
        problems.push({ code: 'unknown-target', module: module.id, what: 'relation', id });
        continue;
      }
      const widen = (end: RelationEnd, more: readonly string[] = []): RelationEnd => {
        if (end !== 'any' && end !== 'all') return [...new Set([...end, ...more])];
        for (const id of end === 'any' ? more : []) {
          if (types.get(id)?.linkable !== true) {
            problems.push({ code: 'not-linkable', module: module.id, what: 'type', id });
          }
        }
        return end;
      };
      relations.set(relation.id, {
        ...relation,
        from: widen(relation.from, extension.from),
        to: widen(relation.to, extension.to),
      });
    }
  }

  if (problems.length > 0) return { ok: false, problems };
  return {
    ok: true,
    schema: {
      types: [...types.values()],
      relations: [...relations.values()],
      metrics: [...metrics.values()],
    },
  };
}

export interface SchemaIndex {
  readonly types: ReadonlyMap<string, TypeDef>;
  readonly typesByFile: ReadonlyMap<string, TypeDef>;
  readonly relations: ReadonlyMap<string, RelationDef>;
  readonly metrics: ReadonlyMap<string, MetricDef>;
}

const indexes = new WeakMap<Schema, SchemaIndex>();

/** Looks up definitions by name. Built once per schema. */
export function schemaIndex(schema: Schema): SchemaIndex {
  const known = indexes.get(schema);
  if (known) return known;
  const index: SchemaIndex = {
    types: new Map(schema.types.map((type) => [type.id, type])),
    typesByFile: new Map(schema.types.map((type) => [type.file, type])),
    relations: new Map(schema.relations.map((relation) => [relation.id, relation])),
    metrics: new Map(schema.metrics.map((metric) => [metric.id, metric])),
  };
  indexes.set(schema, index);
  return index;
}

/** May an object of this type stand at this end of a relation? */
export function allowsType(schema: Schema, end: RelationEnd, typeId: string): boolean {
  const type = schemaIndex(schema).types.get(typeId);
  if (!type) return false;
  if (end === 'all') return true;
  return end === 'any' ? type.linkable : end.includes(typeId);
}

/** Names of all data files of a schema, without ending, in alphabetical order. */
export function dataFileNames(schema: Schema): readonly string[] {
  return [...schema.types.map((type) => type.file), LINKS_FILE].sort(compareText);
}
