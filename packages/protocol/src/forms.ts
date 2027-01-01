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

/**
 * A rule for every field of a form, also for the ones that can be missing. Of
 * several forms it takes the fields of all of them.
 */
export type FieldsOf<Form> = {
  readonly [Field in Form extends unknown ? keyof Form : never]: z.ZodType;
};

/**
 * Hands on a rule for a type of the core. It does not compile unless the rule
 * allows every value and every kind that the type has, and nothing else. A new
 * field that can be missing slips through here; for those there is FieldsOf.
 */
export const covering =
  <Type>() =>
  <Rule extends z.ZodType<Type>>(
    rule: Rule & ([Type] extends [z.infer<Rule>] ? unknown : never),
  ): z.ZodType<Type> =>
    rule;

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

export const textRef = covering<TextRef>()(
  z.strictObject({
    key: z.string().min(1),
    params: textParams.exactOptional(),
  } satisfies FieldsOf<TextRef>),
);

const commandIssue = covering<CommandIssue>()(
  z.strictObject({
    path: z.string(),
    code: z.string(),
    message: textRef,
    objectId: id.exactOptional(),
  } satisfies FieldsOf<CommandIssue>),
);

export const commandIssues = z.array(commandIssue).readonly();

/** Nothing besides these fields: what was thrown ("cause") stays in the service. */
export const commandError = covering<CommandError>()(
  z.strictObject({
    code: z.enum(['invalid-input', 'not-found', 'constraint', 'read-only', 'conflict', 'internal']),
    message: textRef,
    issues: commandIssues.exactOptional(),
  } satisfies FieldsOf<CommandError>),
);

// Records: only what the core is certain of. Every other field can be missing or
// faulty in a project, and is a finding there.

const modelObject: z.ZodType<ModelObject> = z.object({ id, type: z.string() }).catchall(json);

const link: z.ZodType<Link> = z
  .object({ id, type: z.string(), source: id, target: id })
  .catchall(json);

const project: z.ZodType<Project> = z
  .object({ formatVersion: z.int().min(1), id, root: id })
  .catchall(json);

export const origin = covering<Origin>()(
  z.enum(['user', 'undo', 'redo', 'ai', 'import', 'migration', 'external', 'sync']),
);

type ChangeOf<Kind extends Change['kind']> = Extract<Change, { kind: Kind }>;
const missing = z.array(id).readonly().exactOptional();

/** A change with the record as it was before and as it is after. */
export const change = covering<Change>()(
  z.discriminatedUnion('kind', [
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
  ]),
);

type NewState = {
  [Kind in Change['kind']]: Omit<ChangeOf<Kind>, 'before' | 'missing'>;
}[Change['kind']];

/** A change with the new state only: null if the record is gone. */
export const newState = covering<NewState>()(
  z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('object'), id, after: modelObject.nullable() }),
    z.strictObject({ kind: z.literal('link'), id, after: link.nullable() }),
    z.strictObject({ kind: z.literal('project'), after: project }),
  ]),
);

type PropDefOf<Type extends PropDef['type']> = Extract<PropDef, { type: Type }>;
/** What a property of any type may say. */
const base = { required: z.boolean().exactOptional(), hidden: z.boolean().exactOptional() };

/** The types of a property that have nothing to add. */
type PlainType = 'text' | 'number' | 'boolean' | 'date' | 'phase' | 'quantity';
const plainPropDef = <Type extends PlainType>(type: Type) =>
  z.strictObject({ type: z.literal(type), ...base } satisfies FieldsOf<PropDefOf<PlainType>>);

const propDef: z.ZodType<PropDef> = z.lazy(() =>
  covering<PropDef>()(
    z.discriminatedUnion('type', [
      plainPropDef('text'),
      plainPropDef('number'),
      plainPropDef('boolean'),
      plainPropDef('date'),
      plainPropDef('phase'),
      plainPropDef('quantity'),
      z.strictObject({
        type: z.literal('string'),
        ...base,
        max: z.int().exactOptional(),
      } satisfies FieldsOf<PropDefOf<'string'>>),
      z.strictObject({
        type: z.literal('integer'),
        ...base,
        min: z.int().exactOptional(),
        default: z.int().exactOptional(),
        format: z.literal('bytes').exactOptional(),
      } satisfies FieldsOf<PropDefOf<'integer'>>),
      z.strictObject({
        type: z.literal('datetime'),
        ...base,
        default: z.literal('now').exactOptional(),
      } satisfies FieldsOf<PropDefOf<'datetime'>>),
      z.strictObject({
        type: z.literal('enum'),
        ...base,
        values: texts,
      } satisfies FieldsOf<PropDefOf<'enum'>>),
      z.strictObject({
        type: z.literal('ref'),
        ...base,
        to: texts,
      } satisfies FieldsOf<PropDefOf<'ref'>>),
      z.strictObject({
        type: z.literal('list'),
        ...base,
        of: propDef,
        set: z.boolean().exactOptional(),
      } satisfies FieldsOf<PropDefOf<'list'>>),
      z.strictObject({
        type: z.literal('map'),
        ...base,
        keys: z.enum(['id', 'metric', 'string']),
        of: propDef,
      } satisfies FieldsOf<PropDefOf<'map'>>),
      z.strictObject({
        type: z.literal('object'),
        ...base,
        fields: propDefs,
      } satisfies FieldsOf<PropDefOf<'object'>>),
    ]),
  ),
);

const propDefs: z.ZodType<PropDefs> = z.record(z.string(), propDef);

const typeDef = covering<TypeDef>()(
  z.strictObject({
    id: z.string(),
    module: z.string(),
    file: z.string(),
    keyPrefix: z.string().exactOptional(),
    statuses: texts.exactOptional(),
    linkable: z.boolean(),
    managed: texts.exactOptional(),
    props: propDefs,
  } satisfies FieldsOf<TypeDef>),
);

const relationEnd = covering<RelationEnd>()(z.union([z.enum(['any', 'all']), texts]));

const relationDef = covering<RelationDef>()(
  z.strictObject({
    id: z.string(),
    module: z.string(),
    from: relationEnd,
    to: relationEnd,
    props: propDefs,
    maxIn: z.int().exactOptional(),
    acyclic: z.boolean().exactOptional(),
    symmetric: z.boolean().exactOptional(),
  } satisfies FieldsOf<RelationDef>),
);

const metricDef = covering<MetricDef>()(
  z.strictObject({
    id: z.string(),
    units: z.record(z.string(), z.number()),
    aggregate: z.enum(['sum', 'none']),
  } satisfies FieldsOf<MetricDef>),
);

const schema = covering<Schema>()(
  z.strictObject({
    types: z.array(typeDef).readonly(),
    relations: z.array(relationDef).readonly(),
    metrics: z.array(metricDef).readonly(),
  } satisfies FieldsOf<Schema>),
);

/** Whether there is a step to take back or to repeat, and what it was. */
export const step = z.strictObject({ can: z.boolean(), label: textRef.exactOptional() });

/** The whole model, the effective schema, and what can be undone and redone. */
export const snapshot = z.strictObject({
  rev,
  project,
  schema,
  objects: z.array(modelObject).readonly(),
  links: z.array(link).readonly(),
  undo: step,
  redo: step,
});

const findingSource = z.strictObject({
  file: z.string(),
  line: z.int().min(1).exactOptional(),
} satisfies FieldsOf<NonNullable<Finding['source']>>);

export const finding = covering<Finding>()(
  z.strictObject({
    rule: z.string(),
    severity: z.enum(['info', 'warning', 'problem']),
    objects: z.array(id).readonly(),
    source: findingSource.exactOptional(),
    message: textRef,
  } satisfies FieldsOf<Finding>),
);
