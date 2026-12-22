// What the inspector remembers while a project is open: which sections are
// open (docs/design.md, 8.15) and notes that were begun and not added yet. This
// computer keeps both, so that nothing typed is lost with the project.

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

const SECTIONS = 'inspector-sections';
const DRAFTS = 'inspector-drafts';
const savedSections = z.record(z.string(), z.boolean()).catch({});
const savedDrafts = z.record(z.string(), z.string()).catch({});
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
  leave(session.local.get(SECTIONS).then(remember));
  leave(
    session.local.get(DRAFTS).then((saved) => {
      const { graph } = session.store.getState();
      const known = Object.entries(savedDrafts.parse(saved ?? {})).filter(([id]) =>
        graph.object(id),
      );
      store.setState(({ drafts }) => ({ drafts: { ...Object.fromEntries(known), ...drafts } }));
    }),
  );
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
      leave(session.local.set(SECTIONS, store.getState().sections));
    },
  ];
}

/** The text, how to change it, and how to have this computer keep it as it is now. */
export function useDraft(id: Id): readonly [string, (text: string) => void, () => void] {
  const session = useSession();
  const store = memoryOf(session);
  const text = useStore(store, ({ drafts }) => drafts[id] ?? '');
  return [
    text,
    (next) => {
      store.setState(({ drafts }) => {
        const others = Object.entries(drafts).filter(([one]) => one !== id);
        return { drafts: Object.fromEntries(next === '' ? others : [...others, [id, next]]) };
      });
    },
    () => {
      leave(session.local.set(DRAFTS, store.getState().drafts));
    },
  ];
}
