import { isMessage, methods, PROTOCOL_VERSION } from '@platform/protocol';
import type { Channel, Method, MethodMap, Request, ServiceError } from '@platform/protocol';

export interface ServiceClient {
  /** Calls the service. Rejects with a ServiceCallError if the call fails. */
  call<M extends Method>(
    method: M,
    params: MethodMap[M]['params'],
  ): Promise<MethodMap[M]['result']>;
}

export class ServiceCallError extends Error {
  /** What the service answered; undefined if the connection is gone. */
  readonly reason: ServiceError | undefined;

  constructor(message: string, reason?: ServiceError) {
    super(message);
    this.name = 'ServiceCallError';
    this.reason = reason;
  }
}

interface Waiting {
  settle(result: unknown): void;
  fail(error: ServiceCallError): void;
}

export function createServiceClient(channel: Channel): ServiceClient {
  const waiting = new Map<number, Waiting>();
  let nextId = 1;
  let isOpen = true;

  channel.onMessage((message) => {
    if (!isMessage(message) || message.kind !== 'response') return;
    const call = waiting.get(message.id);
    if (!call) return;
    waiting.delete(message.id);
    if (message.ok) call.settle(message.result);
    else call.fail(new ServiceCallError(message.error.code, message.error));
  });

  channel.onClose(() => {
    isOpen = false;
    for (const call of waiting.values()) call.fail(new ServiceCallError('connection closed'));
    waiting.clear();
  });

  return {
    call: (method, params) =>
      new Promise((resolve, reject) => {
        if (!isOpen) {
          reject(new ServiceCallError('connection closed'));
          return;
        }
        const id = nextId++;
        waiting.set(id, {
          settle: (result) => {
            if (methods[method].isResult(result)) resolve(result);
            else reject(new ServiceCallError(`malformed result of ${method}`));
          },
          fail: reject,
        });
        const request: Request = { v: PROTOCOL_VERSION, kind: 'request', id, method, params };
        channel.send(request);
      }),
  };
}
