// What the user interface gets to see of a model, as plain JSON. The service
// and the one for tests both say it with these functions.

import type { ChangeSet, ModelState } from '@platform/core/engine';
import type { MethodMap, Snapshot } from './methods.ts';
import type { TopicMap } from './topics.ts';

export function snapshotOf(state: ModelState): Snapshot {
  const { graph, rev } = state;
  const { project, schema } = graph;
  return { rev, project, schema, objects: graph.objects(), links: graph.links(), ...steps(state) };
}

/** What can be undone and redone. */
function steps({ undoStack, redoStack }: ModelState): Pick<Snapshot, 'undo' | 'redo'> {
  const top = (stack: readonly ChangeSet[]) => {
    const next = stack.at(-1);
    return next ? { can: true, label: next.label } : { can: false };
  };
  return { undo: top(undoStack), redo: top(redoStack) };
}

/** Each changed record with its new state only. */
export function changedEvent(
  sessionId: string,
  state: ModelState,
  { rev, origin, label, changes }: ChangeSet,
): TopicMap['session.changed'] {
  return {
    sessionId,
    rev,
    origin,
    label,
    changes: changes.map((change) => {
      if (change.kind === 'project') return { kind: change.kind, after: change.after };
      const { kind, id } = change;
      return kind === 'object'
        ? { kind, id, after: change.after }
        : { kind, id, after: change.after };
    }),
    ...steps(state),
  };
}

type Json = MethodMap['local.get']['result'];

/** Commands without a result give undefined, and a batch gives a list of such. */
export function asJson(result: unknown): Json {
  return result === undefined ? null : (JSON.parse(JSON.stringify(result)) as Json);
}
