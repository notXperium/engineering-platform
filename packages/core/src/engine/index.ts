// Executing commands, transactions, undo, checks, migration logic (AP2, AP3).
// Runs in the service only, never in the user interface.
export { applyChanges, type AppliedChanges, type ConflictCode } from './apply-changes.ts';
export type { Change, ChangeSet, Origin } from './change-set.ts';
export {
  issue,
  refuse,
  type CommandError,
  type CommandErrorCode,
  type CommandIssue,
  type IssueDetails,
} from './command-error.ts';
export { idInput, propsInput, type InputCode } from './command-input.ts';
export {
  defineCommand,
  type CommandDef,
  type LinkPatch,
  type ObjectPatch,
  type ProjectPatch,
  type Transaction,
} from './command.ts';
export { kernelCommands } from './commands/index.ts';
export {
  BATCH,
  createEngine,
  type BatchResult,
  type CommandCall,
  type CommandOrigin,
  type CommandResult,
  type Engine,
  type EngineOptions,
  type PreviewResult,
} from './engine.ts';
export {
  migrateFiles,
  type MigrationPlan,
  type MigrationProblem,
  type MigrationResult,
  type MigrationStep,
} from './migration.ts';
export {
  createModelState,
  redo,
  undo,
  UNDO_LIMIT,
  type ModelState,
  type Refusal,
  type StepResult,
} from './model-state.ts';
export {
  createLink,
  createObject,
  deleteLinks,
  deleteObjects,
  requireLink,
  requireObject,
  type CreatedObject,
  type NewLink,
  type NewObject,
} from './objects.ts';
export { boxOf, changeLinks } from './positions.ts';
export type { ConstraintCode } from './result-check.ts';
export { evaluateRules, type RuleDef } from './rules.ts';
export type { EnginePorts } from './transaction.ts';
