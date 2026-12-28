// Contract for the entry "engine" of a module (03-module.md, section 2):
// everything that changes the model. Only the service loads it.

import type { CommandDef, MigrationStep } from '@platform/core/engine';

export interface ModuleEngine {
  /** The same as in the entry "model". */
  readonly id: string;
  readonly commands?: readonly CommandDef[];
  /** Steps for the module's own types, part of the versions of the file format. */
  readonly migrations?: readonly MigrationStep[];
}
