// The forms of the core that travel in messages, as rules. The types stay those
// of the core; the compiler complains when one of them gets a field that its
// rule does not have. That a value is JSON all the way down is checked once for
// the whole message (check.ts).

import type { Change, CommandError, CommandIssue, Origin } from '@platform/core/engine';
import {
  isId,
  z,
  type Finding,
  type Id,
  type JsonValue,
  type Link,
  type MetricDef,
  type ModelObject,
  type Project,
  type PropDef,
  type PropDefs,
  type RelationDef,
  type RelationEnd,
  type Schema,
  type TextRef,
  type TypeDef,
} from '@platform/core/model';
import { EXPECTS_ID } from './check.ts';

/** A rule for every field of a form, also for the ones that can be missing. */
type FieldsOf<Form> = { readonly [Field in keyof Form]-?: z.ZodType };

export const id: z.ZodType<Id> = z.string().refine(isId, { params: EXPECTS_ID });

/** Any JSON value. The rules say nothing about what is in it. */
export const json: z.ZodType<JsonValue> = z.custom<JsonValue>((value) => value !== undefined);

export const rev = z.int().min(0);

const texts = z.array(z.string()).readonly();

const textParams = z.custom<Readonly<Record<string, string | number>>>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((param) => typeof param === 'string' || typeof param === 'number'),
);

export const textRef: z.ZodType<TextRef> = z.strictObject({
  key: z.string().min(1),
  params: textParams.exactOptional(),
} satisfies FieldsOf<TextRef>);

const commandIssue: z.ZodType<CommandIssue> = z.strictObject({
  path: z.string(),
  code: z.string(),
  message: textRef,
  objectId: id.exactOptional(),
} satisfies FieldsOf<CommandIssue>);

export const commandIssues = z.array(commandIssue).readonly();

/** Nothing besides these fields: what was thrown ("cause") stays in the service. */
export const commandError: z.ZodType<CommandError> = z.strictObject({
  code: z.enum(['invalid-input', 'not-found', 'constraint', 'read-only', 'conflict', 'internal']),
  message: textRef,
  issues: commandIssues.exactOptional(),
} satisfies FieldsOf<CommandError>);

// Records: only what the core is certain of. Every other field can be missing or
// faulty in a project, and is a finding there.

const modelObject: z.ZodType<ModelObject> = z.object({ id, type: z.string() }).catchall(json);

const link: z.ZodType<Link> = z
  .object({ id, type: z.string(), source: id, target: id })
  .catchall(json);

const project: z.ZodType<Project> = z
  .object({ formatVersion: z.int().min(1), id, root: id })
  .catchall(json);

export const origin: z.ZodType<Origin> = z.enum([
  'user',
  'undo',
  'redo',
  'ai',
  'import',
  'migration',
  'external',
  'sync',
]);

type ChangeOf<Kind extends Change['kind']> = Extract<Change, { kind: Kind }>;
const missing = z.array(id).readonly().exactOptional();

/** A change with the record as it was before and as it is after. */
export const change: z.ZodType<Change> = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('object'),
    id,
    before: modelObject.nullable(),
    after: modelObject.nullable(),
    missing,
  } satisfies FieldsOf<ChangeOf<'object'>>),
  z.strictObject({
    kind: z.literal('link'),
    id,
    before: link.nullable(),
    after: link.nullable(),
    missing,
  } satisfies FieldsOf<ChangeOf<'link'>>),
  z.strictObject({
    kind: z.literal('project'),
    before: project,
    after: project,
  } satisfies FieldsOf<ChangeOf<'project'>>),
]);

/** A change with the new state only: null if the record is gone. */
export const newState = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('object'), id, after: modelObject.nullable() }),
  z.strictObject({ kind: z.literal('link'), id, after: link.nullable() }),
  z.strictObject({ kind: z.literal('project'), after: project }),
]);

type PropDefOf<Type extends PropDef['type']> = Extract<PropDef, { type: Type }>;
const required = z.boolean().exactOptional();

/** The types of a property that have nothing to add. */
const plainPropDef = <Type extends 'text' | 'number' | 'boolean' | 'date' | 'phase' | 'quantity'>(
  type: Type,
) => z.strictObject({ type: z.literal(type), required } satisfies FieldsOf<PropDefOf<'text'>>);

const propDef: z.ZodType<PropDef> = z.lazy(() =>
  z.discriminatedUnion('type', [
    plainPropDef('text'),
    plainPropDef('number'),
    plainPropDef('boolean'),
    plainPropDef('date'),
    plainPropDef('phase'),
    plainPropDef('quantity'),
    z.strictObject({
      type: z.literal('string'),
      required,
      max: z.int().exactOptional(),
    } satisfies FieldsOf<PropDefOf<'string'>>),
    z.strictObject({
      type: z.literal('integer'),
      required,
      min: z.int().exactOptional(),
      default: z.int().exactOptional(),
    } satisfies FieldsOf<PropDefOf<'integer'>>),
    z.strictObject({
      type: z.literal('datetime'),
      required,
      default: z.literal('now').exactOptional(),
    } satisfies FieldsOf<PropDefOf<'datetime'>>),
    z.strictObject({
      type: z.literal('enum'),
      required,
      values: texts,
    } satisfies FieldsOf<PropDefOf<'enum'>>),
    z.strictObject({
      type: z.literal('ref'),
      required,
      to: texts,
    } satisfies FieldsOf<PropDefOf<'ref'>>),
    z.strictObject({
      type: z.literal('list'),
      required,
      of: propDef,
      set: z.boolean().exactOptional(),
    } satisfies FieldsOf<PropDefOf<'list'>>),
    z.strictObject({
      type: z.literal('map'),
      required,
      keys: z.enum(['id', 'metric', 'string']),
      of: propDef,
    } satisfies FieldsOf<PropDefOf<'map'>>),
    z.strictObject({
      type: z.literal('object'),
      required,
      fields: propDefs,
    } satisfies FieldsOf<PropDefOf<'object'>>),
  ]),
);

const propDefs: z.ZodType<PropDefs> = z.record(z.string(), propDef);

const typeDef: z.ZodType<TypeDef> = z.strictObject({
  id: z.string(),
  module: z.string(),
  file: z.string(),
  keyPrefix: z.string().exactOptional(),
  statuses: texts.exactOptional(),
  linkable: z.boolean(),
  props: propDefs,
} satisfies FieldsOf<TypeDef>);

const relationEnd: z.ZodType<RelationEnd> = z.union([z.enum(['any', 'all']), texts]);

const relationDef: z.ZodType<RelationDef> = z.strictObject({
  id: z.string(),
  module: z.string(),
  from: relationEnd,
  to: relationEnd,
  props: propDefs,
  maxIn: z.int().exactOptional(),
  acyclic: z.boolean().exactOptional(),
  symmetric: z.boolean().exactOptional(),
} satisfies FieldsOf<RelationDef>);

const metricDef: z.ZodType<MetricDef> = z.strictObject({
  id: z.string(),
  units: z.record(z.string(), z.number()),
  aggregate: z.enum(['sum', 'none']),
} satisfies FieldsOf<MetricDef>);

const schema: z.ZodType<Schema> = z.strictObject({
  types: z.array(typeDef).readonly(),
  relations: z.array(relationDef).readonly(),
  metrics: z.array(metricDef).readonly(),
} satisfies FieldsOf<Schema>);

/** The whole model and the effective schema. */
export const snapshot = z.strictObject({
  rev,
  project,
  schema,
  objects: z.array(modelObject).readonly(),
  links: z.array(link).readonly(),
});

const findingSource = z.strictObject({
  file: z.string(),
  line: z.int().min(1).exactOptional(),
} satisfies FieldsOf<NonNullable<Finding['source']>>);

export const finding: z.ZodType<Finding> = z.strictObject({
  rule: z.string(),
  severity: z.enum(['info', 'warning', 'problem']),
  objects: z.array(id).readonly(),
  source: findingSource.exactOptional(),
  message: textRef,
} satisfies FieldsOf<Finding>);
