// Passes the reference schema of stage 0 on to tests. Until the modules bring
// their own types (AP4), it is the schema all tests read projects with.

import { composeSchema, type Schema, type SchemaContribution } from '@platform/core/model';
import { METRICS, RELATIONS, TYPES } from 'handmodell-check/schema';

/** The types and relations, sorted by the module they belong to. */
export const referenceContributions: readonly SchemaContribution[] = (
  [
    ['kernel', 'kernel'],
    ['architecture', 'core'],
    ['requirements', 'core'],
    ['resources', 'core'],
  ] as const
).map(([id, kind]) => ({
  id,
  kind,
  types: TYPES.filter((type) => type.module === id),
  relations: RELATIONS.filter((relation) => relation.module === id),
  metrics: id === 'kernel' ? METRICS : [],
}));

export const referenceSchema: Schema = compose(referenceContributions);

function compose(contributions: readonly SchemaContribution[]): Schema {
  const composed = composeSchema(contributions);
  if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
  return composed.schema;
}
