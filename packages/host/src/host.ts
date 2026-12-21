import { FORMAT_VERSION } from '@platform/core/model';
import { isMessage, isMethod, messageId, methods, PROTOCOL_VERSION } from '@platform/protocol';
import type {
  Channel,
  Method,
  MethodMap,
  OsInfo,
  Request,
  Response,
  ServiceError,
} from '@platform/protocol';

/** What the shell around the service knows and the service does not. */
export interface HostOptions {
  readonly appVersion: string;
  readonly os: OsInfo;
}

/** The service. It knows neither Electron nor the kind of channel. */
export interface Host {
  /** Answers the requests that arrive on this channel. */
  serve(channel: Channel): void;
}

type Handlers = {
  readonly [M in Method]: (params: MethodMap[M]['params']) => MethodMap[M]['result'];
};

export function createHost(options: HostOptions): Host {
  const handlers: Handlers = {
    'app.info': () => ({
      appVersion: options.appVersion,
      formatVersion: FORMAT_VERSION,
      protocolVersion: PROTOCOL_VERSION,
      os: options.os,
    }),
  };

  return {
    serve(channel) {
      channel.onMessage((message) => {
        if (isMessage(message)) {
          if (message.kind === 'request') channel.send(answer(handlers, message));
          return;
        }
        // Without an id nobody waits for an answer.
        const id = messageId(message);
        if (id !== undefined) channel.send(failure(id, 'invalid-input', 'error.invalid-message'));
      });
    },
  };
}

function answer(handlers: Handlers, request: Request): Response {
  const { id, method, params } = request;
  if (!isMethod(method)) return failure(id, 'not-found', 'error.unknown-method');
  if (!methods[method].isParams(params)) return failure(id, 'invalid-input', 'error.invalid-input');
  return { v: PROTOCOL_VERSION, kind: 'response', id, ok: true, result: handlers[method](params) };
}

function failure(id: number, code: ServiceError['code'], key: string): Response {
  return {
    v: PROTOCOL_VERSION,
    kind: 'response',
    id,
    ok: false,
    error: { code, message: { key } },
  };
}
