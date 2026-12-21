// Executing commands, transactions, undo, checks, migration logic (AP2, AP3).
// Runs in the service only, never in the user interface.
export {
  migrateFiles,
  type MigrationPlan,
  type MigrationProblem,
  type MigrationResult,
  type MigrationStep,
} from './migration.ts';
