// Contract for the entry "model" of a module (03-module.md, section 2): plain
// data and functions that only read. The user interface loads it.

import type { GraphReader, RuleDef, SchemaContribution } from '@platform/core/model';

/** Reads the model and changes nothing. Every rule of the domain stands in one place this way. */
export interface QueryDef<Params = unknown, Result = unknown> {
  /** "architecture.unplacedElements" */
  readonly name: string;
  run(graph: GraphReader, params: Params): Result;
}

export interface ModuleModel extends SchemaContribution {
  /** May the user hide it? Hiding deletes nothing. */
  readonly hideable?: boolean;
  /** Modules without which this one cannot work. */
  readonly requires?: readonly string[];
  readonly rules?: readonly RuleDef[];
  readonly queries?: readonly QueryDef[];
}
