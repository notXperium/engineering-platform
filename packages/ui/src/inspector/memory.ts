// What the inspector remembers while a project is open: which sections are
// open (this computer keeps it, docs/design.md, 8.15) and notes that were begun
// and not added yet.

import { z, type Id, type JsonValue } from '@platform/core/model';
import { useStore } from 'zustand';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { useSession } from '../state/context.ts';
import { leave, type Session } from '../state/session.ts';

interface Memory {
  /** For each type and section whether the user has opened or closed it: "element.links". */
  readonly sections: Readonly<Record<string, boolean>>;
  /** For each object the text of a note that is not added yet. */
  readonly drafts: Readonly<Record<Id, string>>;
}

const SETTING = 'inspector-sections';
const savedSections = z.record(z.string(), z.boolean()).catch({});
const memories = new WeakMap<Session, StoreApi<Memory>>();

function memoryOf(session: Session): StoreApi<Memory> {
  const known = memories.get(session);
  if (known) return known;
  const store = createStore<Memory>(() => ({ sections: {}, drafts: {} }));
  memories.set(session, store);
  const remember = (saved: JsonValue) => {
    // Whatever was opened or closed in the meantime is newer.
    store.setState(({ sections }) => ({
      sections: { ...savedSections.parse(saved ?? {}), ...sections },
    }));
  };
  leave(session.local.get(SETTING).then(remember));
  return store;
}

/** undefined: the user has never said anything about this section. */
export function useSectionMemory(
  type: string,
  section: string,
): readonly [boolean | undefined, (isOpen: boolean) => void] {
  const session = useSession();
  const store = memoryOf(session);
  const name = `${type}.${section}`;
  const isOpen = useStore(store, ({ sections }) => sections[name]);
  return [
    isOpen,
    (next) => {
      store.setState(({ sections }) => ({ sections: { ...sections, [name]: next } }));
      leave(session.local.set(SETTING, store.getState().sections));
    },
  ];
}

export function useDraft(id: Id): readonly [string, (text: string) => void] {
  const store = memoryOf(useSession());
  const text = useStore(store, ({ drafts }) => drafts[id] ?? '');
  return [
    text,
    (next) => {
      store.setState(({ drafts }) => {
        const others = Object.entries(drafts).filter(([one]) => one !== id);
        return { drafts: Object.fromEntries(next === '' ? others : [...others, [id, next]]) };
      });
    },
  ];
}
