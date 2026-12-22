import { checkRequest, checkServiceMessage, PROTOCOL_VERSION } from '@platform/protocol';
import type {
  Channel,
  CommandError,
  Method,
  MethodMap,
  Success,
  Topic,
  TopicMap,
} from '@platform/protocol';

/** What came of a call. A failure is a value; no call ever throws or rejects. */
export type Answer<M extends Method> =
  { readonly ok: true; readonly result: MethodMap[M]['result'] } | Failed;

export interface ServiceClient {
  call<M extends Method>(method: M, params: MethodMap[M]['params']): Promise<Answer<M>>;
  /** Calls the listener with the content of every event about this topic. Gives the way to stop. */
  on<T extends Topic>(topic: T, listener: (payload: TopicMap[T]) => void): () => void;
  /**
   * The service sent something that is no answer to a call and no event of the
   * protocol. An event may be lost with it, so the copy of the model may be old.
   */
  onUnreadable(listener: (error: CommandError) => void): () => void;
}

type Outcome = Success | Failed;
interface Failed {
  readonly ok: false;
  readonly error: CommandError;
}

interface Waiting {
  readonly method: Method;
  settle(outcome: Outcome): void;
}

const connectionClosed: CommandError = {
  code: 'internal',
  message: { key: 'error.internal.connection-closed' },
};

export function createServiceClient(channel: Channel): ServiceClient {
  const waiting = new Map<number, Waiting>();
  const listeners = new Map<Topic, Set<(payload: never) => void>>();
  const unreadable = new Set<(error: CommandError) => void>();
  let nextId = 1;
  let isOpen = true;

  /** false if nobody waits for it. */
  const settle = (id: number, outcome: Outcome): boolean => {
    const call = waiting.get(id);
    waiting.delete(id);
    call?.settle(outcome);
    return call !== undefined;
  };

  channel.onMessage((received) => {
    const checked = checkServiceMessage(received, (id) => waiting.get(id)?.method);
    if (!checked.ok) {
      const { id, error } = checked;
      if (id !== undefined && settle(id, checked)) return;
      for (const listener of [...unreadable]) listener(error);
      return;
    }
    const { message } = checked;
    if (message.kind === 'response') {
      settle(message.id, message);
      return;
    }
    for (const listener of [...(listeners.get(message.topic) ?? [])]) {
      // Listeners stand under their topic, and the check knows what belongs to it.
      listener(message.payload as never);
    }
  });

  channel.onClose(() => {
    isOpen = false;
    for (const id of [...waiting.keys()]) settle(id, { ok: false, error: connectionClosed });
  });

  return {
    call: <M extends Method>(method: M, params: MethodMap[M]['params']) =>
      new Promise<Answer<M>>((resolve) => {
        if (!isOpen) {
          resolve({ ok: false, error: connectionClosed });
          return;
        }
        const id = nextId++;
        // What the service would refuse stays here. It may not even fit through the channel.
        const request = { v: PROTOCOL_VERSION, kind: 'request', id, method, params };
        const checked = checkRequest(request);
        if (!checked.ok) {
          resolve({ ok: false, error: checked.error });
          return;
        }
        waiting.set(id, {
          method,
          settle: (outcome) => {
            // The result was checked with the rule of this method.
            resolve(
              outcome.ok
                ? { ok: true, result: outcome.result as MethodMap[M]['result'] }
                : { ok: false, error: outcome.error },
            );
          },
        });
        channel.send(request);
      }),
    on: (topic, listener) => {
      const ofTopic = listeners.get(topic) ?? new Set();
      listeners.set(topic, ofTopic.add(listener));
      return () => {
        ofTopic.delete(listener);
      };
    },
    onUnreadable: (listener) => {
      unreadable.add(listener);
      return () => {
        unreadable.delete(listener);
      };
    },
  };
}
