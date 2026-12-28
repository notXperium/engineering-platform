// Schema description, graph, reading functions, deterministic notation (AP2).
// May run in the user interface: it only reads.
export { boxOf } from './boxes.ts';
export { filesToWrite, withFiles, type ChangedRecord, type FilesToWrite } from './changed-files.ts';
export { FORMAT_VERSION } from './format-version.ts';
export type { Finding, TextRef } from './finding.ts';
export {
  createGraph,
  otherEnd,
  type Direction,
  type Graph,
  type GraphChange,
  type GraphContent,
  type GraphReader,
  type LinkFilter,
  type LinkProblem,
  type LoadNotes,
  type SetAsideLine,
  type SetAsideReason,
} from './graph.ts';
export { creationTime, formatKey, isId, parseKey, type Id } from './identifiers.ts';
export { compareText, type JsonObject, type JsonValue } from './json.ts';
export { nextKey } from './keys.ts';
export { linkProblem, variantsOverlap } from './link-rules.ts';
export {
  damagedLineFindings,
  duplicateKeyFindings,
  faultyFieldFindings,
  modelFindings,
  rootReplacedFindings,
  unknownFieldFindings,
} from './model-findings.ts';
export { newProject, type NewProject, type NewProjectResult } from './new-project.ts';
export { normalizeLink, normalizeObject, normalizeProject } from './normal-form.ts';
export { compactJson, prettyJson } from './notation.ts';
export {
  dataFileName,
  dataFilePath,
  PROJECT_FILE,
  SCHEMA_FILE,
  type ProjectFiles,
} from './project-files.ts';
export { readBack, type ReadBackResult } from './read-back.ts';
export {
  readFormatVersion,
  readProject,
  type FormatVersionResult,
  type OpenProblem,
  type OpenProblemCode,
  type ReadResult,
  type RootReplacement,
} from './read-project.ts';
export {
  counterOf,
  currencyOf,
  DEFAULT_CURRENCY,
  descriptionOf,
  keyOf,
  phaseIdsOf,
  propsOf,
  raiseCounter,
  ROOT_TYPE,
  statusOf,
  STRUCTURE_RELATION,
  titleOf,
  variantsOf,
  type Link,
  type ModelObject,
  type Project,
} from './record.ts';
export { searchObjects, type FoundObject, type SearchOptions } from './search.ts';
export { evaluateRules, type RuleDef } from './rules.ts';
export {
  allowsType,
  composeSchema,
  dataFileNames,
  LINKS_FILE,
  schemaIndex,
  type ComposedSchema,
  type MetricDef,
  type PropDef,
  type PropDefs,
  type RelationDef,
  type RelationEnd,
  type Schema,
  type SchemaContribution,
  type SchemaIndex,
  type SchemaProblem,
  type TypeDef,
} from './schema.ts';
export { referencesTo, type Reference } from './references.ts';
export { z } from './values.ts';
export {
  fieldOf,
  linkViolations,
  newViolations,
  objectViolations,
  projectViolations,
  type FieldPath,
  type Violation,
  type ViolationCode,
} from './violation.ts';
export { writeDataFile, writeProject, writeProjectFile, writeSchemaFile } from './write-project.ts';
