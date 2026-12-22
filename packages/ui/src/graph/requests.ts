import type { Id } from '@platform/core/model';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { Session } from '../state/session.ts';

interface Requests {
  /** Objects that the graph has to show as soon as it is on the screen. */
  readonly ids: readonly Id[] | undefined;
}

const requests = new WeakMap<Session, StoreApi<Requests>>();

export function requestsOf(session: Session): StoreApi<Requests> {
  const known = requests.get(session);
  if (known) return known;
  const store = createStore<Requests>(() => ({ ids: undefined }));
  requests.set(session, store);
  return store;
}
