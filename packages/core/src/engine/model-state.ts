// The model of an open project with what can be undone and redone. A state
// never changes; every step gives a new one (02-befehle.md, sections 5 and 6).

import type { Graph } from '../model/index.ts';
import { applyChanges } from './apply-changes.ts';
import type { Change, ChangeSet, Origin } from './change-set.ts';
import { constraint, errorOf, type CommandError } from './command-error.ts';
import { withEntry } from './late-entries.ts';
import { isSameJson } from './same-json.ts';

export interface ModelState {
  readonly graph: Graph;
  /** Rises by one with every change set. */
  readonly rev: number;
  /** The last one is the next to be undone. */
  readonly undoStack: readonly ChangeSet[];
  /** The last one is the next to be redone. */
  readonly redoStack: readonly ChangeSet[];
}

export interface Refusal {
  readonly ok: false;
  readonly error: CommandError;
  /** For "internal": what was thrown. Not to be sent to the user interface. */
  readonly cause?: unknown;
}

export type StepResult =
  { readonly ok: true; readonly state: ModelState; readonly changeSet: ChangeSet } | Refusal;

export const UNDO_LIMIT = 200;

/** A state without a past: for a project that was just opened or loaded again. */
export function createModelState(graph: Graph, rev = 0): ModelState {
  return stateOf(graph, rev, [], []);
}

/** Entries of the application itself, because something changed outside, are never undone. */
const notForUndo: ReadonlySet<Origin> = new Set<Origin>(['external', 'sync', 'migration']);

/**
 * The state after a change set of a command. What the service enters late is no
 * step either, but the steps that are there take it in.
 */
export function afterCommand(state: ModelState, graph: Graph, changeSet: ChangeSet): ModelState {
  const { rev, origin, changes } = changeSet;
  if (origin === 'external' && changeSet.command) {
    const undoStack = withEntry(state.undoStack, changes, graph.schema);
    const redoStack = withEntry(state.redoStack, changes, graph.schema);
    return stateOf(graph, rev, undoStack, redoStack);
  }
  if (notForUndo.has(origin) || !changes.some(canBeTakenBack))
    return Object.freeze({ ...state, graph, rev });
  return stateOf(graph, rev, [...state.undoStack, changeSet].slice(-UNDO_LIMIT), []);
}

/** Frozen: whoever gets a state cannot change what will be undone. */
function stateOf(
  graph: Graph,
  rev: number,
  undoStack: readonly ChangeSet[],
  redoStack: readonly ChangeSet[],
): ModelState {
  return Object.freeze({
    graph,
    rev,
    undoStack: Object.freeze(undoStack),
    redoStack: Object.freeze(redoStack),
  });
}

/** Counters never go back, so a change of nothing else leaves nothing to undo. */
function canBeTakenBack(change: Change): boolean {
  if (change.kind !== 'project') return true;
  const [before, after] = [change.before, change.after].map((row) => ({ ...row, counters: {} }));
  return !isSameJson(before, after);
}

/**
 * Takes the last step back: every field it changed gets the value it had
 * before; all others stay as they are now. Refuses, and changes nothing, if
 * one of these fields was changed again since, by whatever is not on the stack.
 */
export function undo(state: ModelState): StepResult {
  return replay(state, 'undo');
}

/** Repeats the step that was undone last. The same rules apply. */
export function redo(state: ModelState): StepResult {
  return replay(state, 'redo');
}

function replay(state: ModelState, origin: 'undo' | 'redo'): StepResult {
  const { graph, undoStack, redoStack } = state;
  const step = (origin === 'undo' ? undoStack : redoStack).at(-1);
  if (!step) {
    return {
      ok: false,
      error: errorOf('constraint', [constraint(`nothing-to-${origin}`)]),
    };
  }
  const applied = applyChanges(graph, step.changes, origin === 'undo' ? 'backward' : 'forward');
  if (!applied.ok) return applied;
  const rev = state.rev + 1;
  const next =
    origin === 'undo'
      ? stateOf(applied.graph, rev, undoStack.slice(0, -1), [...redoStack, step])
      : stateOf(applied.graph, rev, [...undoStack, step], redoStack.slice(0, -1));
  const changeSet = Object.freeze({ ...step, rev, origin, changes: applied.changes });
  return { ok: true, state: next, changeSet };
}
