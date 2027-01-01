// What a command is (02-befehle.md, section 2). Modules register their
// commands in this form; the engine runs them.

import type { GraphReader, Id, JsonValue, Link, ModelObject, TextRef, z } from '../model/index.ts';

/**
 * A change to some fields, as JSON Merge Patch (RFC 7386): null removes a
 * field, objects are merged, everything else is replaced.
 */
export type Patch<Field extends string> = { readonly [F in Field]?: JsonValue | undefined };
export type ObjectPatch = Patch<'title' | 'status' | 'variants' | 'props' | 'description'>;
export type LinkPatch = Patch<'source' | 'target' | 'variants' | 'props'>;
/** Short names have counters; those rise with nextKey and in no other way. */
export type ProjectPatch = Patch<
  'title' | 'description' | 'phase' | 'phases' | 'currency' | 'modules'
>;

/** What the core has to know about a module. The full description of a module fits as well. */
export interface KnownModule {
  /** "requirements" */
  readonly id: string;
  /** May the user hide it (03-module.md, section 5)? */
  readonly hideable?: boolean;
}

/** The only way a command reads and changes the model. */
export interface Transaction {
  /** The modules that this application brings along. */
  readonly modules: readonly KnownModule[];
  /**
   * The model with everything this transaction has changed so far. It is a
   * snapshot: ask for it again after writing.
   */
  readonly graph: GraphReader;
  /** Adds the object, or puts it in the place of the one with the same id. */
  putObject(object: ModelObject): void;
  /** Does nothing if there is no such object; the same goes for patches and links. */
  patchObject(id: Id, patch: ObjectPatch): void;
  /** Only the object itself. See deleteObjects for everything that hangs on it. */
  deleteObject(id: Id): void;
  putLink(link: Link): void;
  patchLink(id: Id, patch: LinkPatch): void;
  deleteLink(id: Id): void;
  patchProject(patch: ProjectPatch): void;
  newId(): Id;
  /** The next short name for a prefix. It counts as given from now on. */
  nextKey(prefix: string): string;
  /** The time of the transaction in UTC, the same for every call. */
  now(): string;
}

export interface CommandDef<Input = unknown, Result = unknown> {
  /** "<area>.<verb>", unique in the application: "element.move". */
  readonly name: string;
  /** The module it belongs to: "kernel", "architecture", ... */
  readonly module: string;
  /**
   * Needs what only the service knows, such as the hash of a file. The engine
   * runs it only for a caller that allows it for this one call.
   */
  readonly internal?: boolean;
  /** Form of the input. Use idInput wherever an identifier stands, then placeholders work. */
  readonly input: z.ZodType<Input>;
  /** Changes the model through `tx`. Refuses by throwing, see `refuse`. The result is JSON. */
  run(tx: Transaction, input: Input): Result;
  /** What the user reads after "Undo:". `before` is the model as the command found it. */
  label(input: Input, result: Result, before: GraphReader): TextRef;
}

/** Checks a command where it is written and gives it the form in which all are listed. */
export function defineCommand<Input, Result>(def: CommandDef<Input, Result>): CommandDef {
  return def;
}
