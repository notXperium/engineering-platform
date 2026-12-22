// What the window tells the user, and on which way (docs/design.md, section
// 15.1): toasts for what just happened, a dialog for what nobody expected.
// Findings, banners and messages at a field have places of their own.

import type { GraphReader } from '@platform/core/model';
import type { CommandError } from '@platform/protocol';
import { messageTexts } from '@platform/texts';
import { createStore, type StoreApi } from 'zustand/vanilla';
import { errorText } from './message-text.ts';

export type ToastKind = 'success' | 'refusal' | 'undo' | 'redo' | 'info';

export interface ToastContent {
  readonly kind: ToastKind;
  readonly text: string;
  readonly action?: { readonly label: string; readonly run: () => void };
}

export interface ToastEntry extends ToastContent {
  readonly id: number;
}

interface MessagesState {
  /** The newest one last. */
  readonly toasts: readonly ToastEntry[];
  readonly hasUnexpectedError: boolean;
}

export interface Messages {
  readonly store: StoreApi<MessagesState>;
  readonly toast: (content: ToastContent) => void;
  readonly closeToast: (id: number) => void;
  /** Something went wrong that nobody could foresee. */
  readonly unexpected: () => void;
  readonly closeUnexpected: () => void;
  /**
   * Tells why the service refused something that has no field to stand at.
   * `sentence` puts the reason into a longer text: "Can’t undo: …".
   */
  readonly refused: (
    error: CommandError,
    options?: { readonly graph?: GraphReader; readonly sentence?: (reason: string) => string },
  ) => void;
}

const MOST_TOASTS = 3;

export function createMessages(): Messages {
  const store = createStore<MessagesState>(() => ({ toasts: [], hasUnexpectedError: false }));
  let nextId = 1;

  const toast = (content: ToastContent) => {
    const entry = { ...content, id: nextId++ };
    store.setState(({ toasts }) => ({
      // A new one takes the place of the last one of its kind.
      toasts: [...toasts.filter(({ kind }) => kind !== entry.kind), entry].slice(-MOST_TOASTS),
    }));
  };
  const unexpected = () => {
    store.setState({ hasUnexpectedError: true });
  };

  return {
    store,
    toast,
    closeToast: (id) => {
      store.setState(({ toasts }) => ({ toasts: toasts.filter((entry) => entry.id !== id) }));
    },
    unexpected,
    closeUnexpected: () => {
      store.setState({ hasUnexpectedError: false });
    },
    refused: (error, { graph, sentence = (reason: string) => reason } = {}) => {
      // The banner about the service says it already, for as long as it lasts.
      if (isServiceGone(error)) return;
      if (isUnexpected(error)) unexpected();
      else toast({ kind: 'refusal', text: sentence(errorText(error, graph)) });
    },
  };
}

/** A mistake somewhere: there is no reason that the user could do anything about. */
function isUnexpected({ message: { key } }: CommandError): boolean {
  return (
    key === 'error.internal' ||
    key === 'error.store.unexpected' ||
    !Object.hasOwn(messageTexts, key)
  );
}

export function isServiceGone(error: CommandError): boolean {
  return error.message.key === 'error.internal.connection-closed';
}
