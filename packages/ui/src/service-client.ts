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
  /**
   * A listener has thrown this. The others got the event all the same, but
   * whatever the listener keeps, such as the copy of the model, may be old.
   * Without anybody here, the window reports it like any uncaught error.
   */
  onListenerError(listener: (cause: unknown) => void): () => void;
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

type Listener<Value> = (value: Value) => void;

/** For a call that did not get out. */
const notSent: CommandError = { code: 'internal', message: { key: 'error.internal' } };
const connectionClosed: CommandError = {
  code: 'internal',
  message: { key: 'error.internal.connection-closed' },
};

export function createServiceClient(channel: Channel): ServiceClient {
  const waiting = new Map<number, Waiting>();
  const listeners = new Map<Topic, Set<Listener<never>>>();
  const unreadable = new Set<Listener<CommandError>>();
  const listenerErrors = new Set<Listener<unknown>>();
  let nextId = 1;
  let isOpen = true;

  /** false if nobody waits for it. */
  const settle = (id: number, outcome: Outcome): boolean => {
    const call = waiting.get(id);
    waiting.delete(id);
    call?.settle(outcome);
    return call !== undefined;
  };

  const tell = <Value>(those: Iterable<Listener<Value>>, value: Value): void => {
    tellAll(those, value, (cause) => {
      if (listenerErrors.size === 0) leaveToWindow(cause);
      // One that listens for errors and throws itself would be told without end.
      else tellAll(listenerErrors, cause, leaveToWindow);
    });
  };

  channel.onMessage((received) => {
    const checked = checkServiceMessage(received, (id) => waiting.get(id)?.method);
    if (!checked.ok) {
      const { id, error } = checked;
      if (id !== undefined && settle(id, checked)) return;
      tell(unreadable, error);
      return;
    }
    const { message } = checked;
    if (message.kind === 'response') {
      settle(message.id, message);
      return;
    }
    // Listeners stand under their topic, and the check knows what belongs to it.
    tell(listeners.get(message.topic) ?? [], message.payload as never);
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
        const request = { v: PROTOCOL_VERSION, kind: 'request', id, method, params };
        try {
          // What the service would refuse stays here.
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
        } catch {
          // Some things look like JSON, but do not fit through the channel.
          waiting.delete(id);
          resolve({ ok: false, error: notSent });
        }
      }),
    on: (topic, listener) => {
      const ofTopic = listeners.get(topic) ?? new Set();
      listeners.set(topic, ofTopic);
      return listen(ofTopic, listener);
    },
    onUnreadable: (listener) => listen(unreadable, listener),
    onListenerError: (listener) => listen(listenerErrors, listener),
  };
}

/** Tells every listener, whatever the others do. Nothing gets out into the channel. */
function tellAll<Value>(
  those: Iterable<Listener<Value>>,
  value: Value,
  onError: Listener<unknown>,
): void {
  for (const listener of [...those]) {
    try {
      listener(value);
    } catch (cause) {
      onError(cause);
    }
  }
}

/** Throws in a step of its own: nobody overlooks it, and nothing here is disturbed. */
function leaveToWindow(cause: unknown): void {
  queueMicrotask(() => {
    throw cause;
  });
}

function listen<Value>(those: Set<Listener<Value>>, listener: Listener<Value>): () => void {
  those.add(listener);
  return () => {
    those.delete(listener);
  };
}
