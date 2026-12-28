// The steps that are not on the disk yet, when the files were changed from
// outside: they are applied to what the files say now (06-speicher.md, section 5).

import { applyChanges, type ChangeSet } from '@platform/core/engine';
import type { Graph, TextRef } from '@platform/core/model';

export interface CarriedOver {
  readonly graph: Graph;
  /** Those that could be applied, with what they have really changed now. */
  readonly steps: readonly ChangeSet[];
  /** Those that could not, by what they were called. */
  readonly skipped: readonly { readonly label: TextRef }[];
}

/**
 * Applies the steps in their order and field by field, also steps of undo and
 * redo. `attempted` is the number of steps that a write has tried and failed
 * at: they may have reached the files all the same.
 */
export function carryOver(
  loaded: Graph,
  unsaved: readonly ChangeSet[],
  attempted: number,
): CarriedOver {
  const tried = unsaved.slice(0, attempted);
  const areThere = attempted > 0 && holds(loaded, tried);
  let graph = loaded;
  const steps: ChangeSet[] = [];
  const skipped: { label: TextRef }[] = [];
  for (const step of areThere ? unsaved.slice(attempted) : unsaved) {
    const applied = applyChanges(graph, step.changes, 'forward');
    if (applied.ok) {
      ({ graph } = applied);
      if (applied.changes.length > 0) steps.push({ ...step, changes: applied.changes });
    } else if (!tried.includes(step) || !holds(graph, [step])) {
      skipped.push({ label: step.label });
    }
  }
  return { graph, steps, skipped };
}

/** Whether the graph shows what these steps have done: then they can all be taken back. */
function holds(graph: Graph, steps: readonly ChangeSet[]): boolean {
  let state = graph;
  for (const step of steps.toReversed()) {
    const undone = applyChanges(state, step.changes, 'backward');
    if (!undone.ok) return false;
    state = undone.graph;
  }
  return true;
}
