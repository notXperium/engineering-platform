// Where a view registers entries of its own for the context menu of an object
// (docs/design.md, 8.10): "Collapse" in the graph, "Derive requirement" in the
// table of the requirements.

import type { Id } from '@platform/core/model';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { MenuItem } from '../components/menu.tsx';
import type { App } from '../state/app.ts';
import { useApp } from '../state/context.ts';

/** What there is for the selected objects. An empty list adds nothing to the menu. */
export type OwnEntries = (ids: readonly Id[]) => readonly MenuItem[];

const registered = new WeakMap<App, StoreApi<readonly OwnEntries[]>>();

export function ownEntriesIn(app: App): StoreApi<readonly OwnEntries[]> {
  const known = registered.get(app);
  if (known) return known;
  const store = createStore<readonly OwnEntries[]>(() => []);
  registered.set(app, store);
  return store;
}

/**
 * Adds a group between the entries that every object has and "Delete", as long as the view is
 * on the screen. It belongs to the menu of this view, not to those of the
 * inspector and the review.
 */
export function useObjectMenu(entries: OwnEntries): void {
  const store = ownEntriesIn(useApp());
  const latest = useRef(entries);
  useLayoutEffect(() => {
    latest.current = entries;
  });
  useEffect(() => {
    const own: OwnEntries = (ids) => latest.current(ids);
    store.setState((all) => [...all, own], true);
    return () => {
      store.setState((all) => all.filter((one) => one !== own), true);
    };
  }, [store]);
}
