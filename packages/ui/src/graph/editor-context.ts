import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { EditorState, GraphEditor } from './editor.ts';
import type { FlowStore } from './flow.ts';

/** Everything that belongs to one graph on the screen. */
export interface Desk {
  readonly editor: GraphEditor;
  readonly flow: FlowStore;
  /** The box or line below the pointer. Not part of the editor: it changes nothing. */
  readonly hovered: StoreApi<{ readonly id: string | undefined }>;
}

export const createHovered = (): Desk['hovered'] => createStore(() => ({ id: undefined }));

const DeskContext = createContext<Desk | undefined>(undefined);
export const DeskProvider = DeskContext.Provider;

export function useDesk(): Desk {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error('This component stands outside of the graph');
  return desk;
}

export function useEditor(): GraphEditor {
  return useDesk().editor;
}

/** Choose something that stays the same as long as nothing changed. */
export function useEditorState<Value>(select: (state: EditorState) => Value): Value {
  return useStore(useDesk().editor.store, select);
}

export function useIsHovered(id: string): boolean {
  return useStore(useDesk().hovered, (state) => state.id === id);
}
