// The copy of the model that the window reads from (02-befehle.md, section 8).
// It follows the events of the service and never changes on its own.

import { createGraph, type Graph, type GraphChange } from '@platform/core/model';
import type { CommandError, Snapshot, TopicMap } from '@platform/protocol';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { Answer } from '../service-client.ts';

type Changed = TopicMap['session.changed'];

export interface CopyState {
  readonly graph: Graph;
  readonly rev: number;
  /** What can be taken back and repeated. */
  readonly undo: Snapshot['undo'];
  readonly redo: Snapshot['redo'];
}

export interface ModelCopy {
  readonly store: StoreApi<CopyState>;
  /** Takes in one event. If one before it is missing, the copy is fetched anew. */
  readonly apply: (event: Changed) => void;
  /** Puts a whole state in place, whatever was there. */
  readonly replace: (snapshot: Snapshot) => void;
  /** Something may have been lost: asks the service for the whole state. */
  readonly refresh: () => Promise<void>;
}

export interface ModelCopyOptions {
  readonly snapshot: Snapshot;
  readonly fetch: () => Promise<Answer<'session.snapshot'>>;
  /** Told once a change is part of the copy. */
  readonly onChanged?: (event: Changed) => void;
  readonly onError: (error: CommandError) => void;
}

export function createModelCopy(options: ModelCopyOptions): ModelCopy {
  const store = createStore<CopyState>(() => stateOf(options.snapshot));
  /** Events that arrive while the whole state is on its way. */
  let early: Changed[] | undefined;
  /** Something was lost after the state was asked for. */
  let isStale = false;

  const take = (event: Changed): boolean => {
    const { rev, graph } = store.getState();
    // Already part of a snapshot.
    if (event.rev <= rev) return true;
    if (event.rev !== rev + 1) return false;
    const { undo, redo } = event;
    store.setState({ graph: graph.with(changeOf(event)), rev: event.rev, undo, redo });
    options.onChanged?.(event);
    return true;
  };

  const fetchAll = async (): Promise<void> => {
    early = [];
    try {
      do {
        isStale = false;
        const answer = await options.fetch();
        if (!answer.ok) {
          options.onError(answer.error);
          return;
        }
        // Never back to a state before the one on the screen.
        if (answer.result.rev >= store.getState().rev) store.setState(stateOf(answer.result));
        const waiting: readonly Changed[] = early;
        early = [];
        if (!waiting.every(take)) isStale = true;
      } while (isStale);
    } finally {
      early = undefined;
    }
  };

  let running: Promise<void> | undefined;
  const refresh = (): Promise<void> => {
    if (running) {
      isStale = true;
      return running;
    }
    running = fetchAll().finally(() => {
      running = undefined;
    });
    return running;
  };

  return {
    store,
    apply: (event) => {
      if (early) early.push(event);
      else if (!take(event)) refresh().catch(rethrow);
    },
    replace: (snapshot) => {
      store.setState(stateOf(snapshot));
    },
    refresh,
  };
}

/** "refresh" turns every failure into a value; anything else is a mistake in here. */
function rethrow(cause: unknown): void {
  queueMicrotask(() => {
    throw cause;
  });
}

function stateOf({ rev, undo, redo, ...content }: Snapshot): CopyState {
  return { graph: createGraph(content), rev, undo, redo };
}

function changeOf({ changes }: Changed): GraphChange {
  const objects = changes.filter((change) => change.kind === 'object');
  const links = changes.filter((change) => change.kind === 'link');
  const project = changes.findLast((change) => change.kind === 'project')?.after;
  return {
    ...(project && { project }),
    putObjects: objects.flatMap(({ after }) => (after ? [after] : [])),
    deleteObjects: objects.flatMap(({ id, after }) => (after ? [] : [id])),
    putLinks: links.flatMap(({ after }) => (after ? [after] : [])),
    deleteLinks: links.flatMap(({ id, after }) => (after ? [] : [id])),
  };
}
