import { FORMAT_VERSION } from '@platform/core/model';
import {
  checkRequest,
  failure,
  PROTOCOL_VERSION,
  success,
  unknownMethod,
} from '@platform/protocol';
import type { Channel, OsInfo, Request, Response } from '@platform/protocol';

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

export function createHost(options: HostOptions): Host {
  const answer = ({ id, method }: Request): Response =>
    method === 'app.info'
      ? success<'app.info'>(id, {
          appVersion: options.appVersion,
          formatVersion: FORMAT_VERSION,
          protocolVersion: PROTOCOL_VERSION,
          os: options.os,
        })
      : failure(id, unknownMethod(method));

  return {
    serve(channel) {
      channel.onMessage((message) => {
        const checked = checkRequest(message);
        if (checked.ok) channel.send(answer(checked.request));
        // Without an id nobody waits for an answer.
        else if (checked.id !== undefined) channel.send(failure(checked.id, checked.error));
      });
    },
  };
}
