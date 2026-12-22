// How the window is set up for one project: panels, tabs, the last view of each
// area. This computer remembers it (docs/design.md, sections 7.3 and 7.8).

import { z, type JsonValue } from '@platform/core/model';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { tokens } from '../tokens/values.ts';

const frame = z.object({
  navigation: z.boolean().catch(true),
  inspector: z.boolean().catch(true),
  /** Closed until the user opens it for the first time. */
  review: z.boolean().catch(false),
  inspectorWidth: z
    .number()
    .min(tokens['size.inspector.min-width'])
    .max(tokens['size.inspector.max-width'])
    .catch(tokens['size.inspector.width']),
  reviewHeight: z
    .number()
    .min(tokens['size.review.min-height'])
    .catch(tokens['size.review.default-height']),
  /** Pages that are open as tabs, from left to right. */
  tabs: z.array(z.string()).readonly().catch([]),
  activeTab: z.string().nullable().catch(null),
  /** For each area the view that was used last. */
  lastPages: z.record(z.string(), z.string()).readonly().catch({}),
});

export type FrameState = z.infer<typeof frame>;

/** Never fails: whatever does not fit, falls back to the default. */
export function readFrame(saved: JsonValue): FrameState {
  const known = typeof saved === 'object' && saved !== null && !Array.isArray(saved) ? saved : {};
  return frame.parse(known);
}

export interface FrameStore extends StoreApi<FrameState> {
  /** Opens the page as a tab, or makes its tab the active one. Never two tabs for one page. */
  readonly openPage: (page: string) => void;
  readonly closePage: (page: string) => void;
  readonly toggle: (panel: 'navigation' | 'inspector' | 'review') => void;
}

/** `save` is called after every change. */
export function createFrameStore(first: FrameState, save: (state: FrameState) => void): FrameStore {
  const store = createStore<FrameState>(() => first);
  store.subscribe(save);
  return {
    ...store,
    openPage: (page) => {
      const { tabs, activeTab } = store.getState();
      if (activeTab === page && tabs.includes(page)) return;
      store.setState({
        activeTab: page,
        ...(!tabs.includes(page) && { tabs: [...tabs, page] }),
      });
    },
    closePage: (page) => {
      const { tabs, activeTab } = store.getState();
      const place = tabs.indexOf(page);
      if (place < 0) return;
      const rest = tabs.filter((other) => other !== page);
      const next = rest[place] ?? rest.at(-1) ?? null;
      store.setState({ tabs: rest, ...(activeTab === page && { activeTab: next }) });
    },
    toggle: (panel) => {
      store.setState((state) => ({ [panel]: !state[panel] }));
    },
  };
}
