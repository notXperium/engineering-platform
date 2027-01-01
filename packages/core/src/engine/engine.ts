// Runs commands: input, command, result, each with its check
// (02-befehle.md, sections 2 to 5).

import { z, type FieldPath, type Id, type JsonValue, type TextRef } from '../model/index.ts';
import { changesBetween, type ChangeSet, type Origin } from './change-set.ts';
import { CommandFailure, hasIssues, issue, refuse, type CommandIssue } from './command-error.ts';
import { copyJson, inputIssue, parseInput } from './command-input.ts';
import type { CommandDef, KnownModule } from './command.ts';
import { afterCommand, type ModelState, type Refusal } from './model-state.ts';
import { resultIssues } from './result-check.ts';
import { GraphTransaction, type EnginePorts } from './transaction.ts';

export interface CommandCall {
  readonly name: string;
  /** Only JSON values. */
  readonly input: unknown;
}

export interface EngineOptions extends EnginePorts {
  /** The commands of all modules. "batch" is always there. */
  readonly commands: readonly CommandDef[];
  /** All modules that the application brings along, also those that a project does not use. */
  readonly modules: readonly KnownModule[];
}

export type CommandOrigin = Exclude<Origin, 'undo' | 'redo'>;

interface Success {
  readonly ok: true;
  /** What changed. undefined if the command changed nothing: then there is no new revision. */
  readonly changeSet: ChangeSet | undefined;
  readonly result: unknown;
}

export type CommandResult = (Success & { readonly state: ModelState }) | Refusal;
export type PreviewResult = Success | Refusal;

/** What the caller allows for one call. */
export interface Permission {
  /** Internal commands, also those in a batch. Only for calls that the service makes up itself. */
  readonly internal: boolean;
}

export interface Engine {
  /**
   * The state afterwards, or why there is none. The given state never changes.
   * Without the permission, an internal command is refused like an unknown one.
   */
  execute(
    state: ModelState,
    call: CommandCall,
    origin?: CommandOrigin,
    permission?: Permission,
  ): CommandResult;
  /**
   * What execute would give, without a new state. Several commands count as
   * one step, like the commands of a batch. Internal commands are never allowed.
   */
  preview(state: ModelState, calls: readonly CommandCall[]): PreviewResult;
}

export const BATCH = 'batch';

export interface BatchResult {
  /** One for each command, in order. */
  readonly results: readonly unknown[];
  /** The identifier behind each placeholder "$new:<name>", by its name. */
  readonly ids: Readonly<Record<string, Id>>;
}

const batchInput = z.strictObject({
  commands: z.array(z.strictObject({ name: z.string(), input: z.custom<JsonValue>() })),
  label: z
    .strictObject({
      key: z.string(),
      params: z.record(z.string(), z.union([z.string(), z.number()])).exactOptional(),
    })
    .optional(),
});

/** What running a command gave, before its result is checked. */
interface Ran {
  readonly result: unknown;
  readonly label: () => TextRef;
  /** Internal, or a batch of nothing but internal commands. */
  readonly isInternal: boolean;
}

/** Two commands with one name are a mistake in putting the application together. */
export function createEngine({ commands, ...ports }: EngineOptions): Engine {
  const byName = new Map(commands.map((command) => [command.name, command]));
  if (byName.size < commands.length || byName.has(BATCH)) {
    throw new Error('Every command needs a name of its own.');
  }

  const runCommand = (
    tx: GraphTransaction,
    { internal }: Permission,
    name: string,
    input: JsonValue,
    path: FieldPath = [],
  ): Ran => {
    const command = byName.get(name);
    if (!command || (command.internal === true && !internal))
      return refuse('invalid-input', [unknownCommand(name)]);
    const before = tx.graph;
    const parsed = parseInput(command.input, input, path, tx.placeholders);
    const result = command.run(tx, parsed);
    const isInternal = command.internal === true;
    return { result, label: () => command.label(parsed, result, before), isInternal };
  };

  const runBatch = (tx: GraphTransaction, permission: Permission, input: JsonValue): Ran => {
    const { commands: calls, label } = parseInput(batchInput, input);
    const ran = calls.map((call, index) => {
      const path = ['commands', index];
      if (call.name === BATCH) refuse('invalid-input', [inputIssue('nested-batch', path)]);
      return runCommand(tx, permission, call.name, call.input, [...path, 'input']);
    });
    const results = ran.map((one) => one.result);
    const result: BatchResult = { results, ids: tx.placeholders?.ids ?? {} };
    const several = { key: 'command.batch', params: { count: calls.length } };
    return {
      result,
      label: () => label ?? several,
      isInternal: ran.every((one) => one.isInternal),
    };
  };

  const run = (
    state: ModelState,
    call: CommandCall,
    origin: CommandOrigin,
    permission: Permission,
  ): CommandResult => {
    const input = copyJson(call.input);
    const isBatch = call.name === BATCH;
    const tx = new GraphTransaction(state.graph, ports, isBatch);
    const { result, label, isInternal } = isBatch
      ? runBatch(tx, permission, input)
      : runCommand(tx, permission, call.name, input);
    const { graph, writtenObjects, writtenLinks, issuedIds } = tx;
    const changes = changesBetween(state.graph, graph, writtenObjects, writtenLinks);
    const issues = resultIssues(state.graph, graph, changes, issuedIds);
    if (hasIssues(issues)) refuse('constraint', issues);
    if (changes.length === 0) return { ok: true, state, changeSet: undefined, result };
    // What the service enters late names its command. That is how the steps to undo tell it from a
    // foreign change, which a public command with this origin stands for.
    const isNamed = origin === 'external' ? isInternal : origin !== 'sync';
    const changeSet: ChangeSet = Object.freeze({
      rev: state.rev + 1,
      origin,
      ...(isNamed && { command: { name: call.name, input } }),
      label: label(),
      changes,
    });
    return { ok: true, state: afterCommand(state, graph, changeSet), changeSet, result };
  };

  const execute: Engine['execute'] = (
    state,
    call,
    origin = 'user',
    permission = { internal: false },
  ) => {
    try {
      return run(state, call, origin, permission);
    } catch (cause) {
      if (cause instanceof CommandFailure) return { ok: false, error: cause.error };
      return { ok: false, error: { code: 'internal', message: { key: 'error.internal' } }, cause };
    }
  };

  return {
    execute,
    preview(state, calls) {
      const [only, ...others] = calls;
      const isOne = only !== undefined && others.length === 0;
      const done = execute(state, isOne ? only : { name: BATCH, input: { commands: calls } });
      if (!done.ok) return done;
      const { changeSet, result } = done;
      return { ok: true, changeSet, result };
    },
  };
}

function unknownCommand(command: string): CommandIssue {
  return issue('invalid-input', 'unknown-command', { params: { command } });
}
