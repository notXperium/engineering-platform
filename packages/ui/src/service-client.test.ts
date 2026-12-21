import { createChannelPair } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createServiceClient } from './service-client.ts';

const info = {
  appVersion: '1.2.3',
  formatVersion: 1,
  protocolVersion: 1,
  os: { platform: 'linux', version: '6.18', arch: 'x64' },
};

describe('the service client', () => {
  it('matches answers to calls by their id, in any order', async () => {
    const { client: channel, service } = createChannelPair();
    const ids: number[] = [];
    service.onMessage((message) => {
      ids.push((message as { id: number }).id);
      if (ids.length < 2) return;
      for (const id of ids.toReversed()) {
        const result = { ...info, appVersion: `answer ${String(id)}` };
        service.send({ v: 1, kind: 'response', id, ok: true, result });
      }
    });
    const client = createServiceClient(channel);
    const answers = await Promise.all([
      client.call('app.info', null),
      client.call('app.info', null),
    ]);
    expect(answers.map((answer) => answer.appVersion)).toEqual(['answer 1', 'answer 2']);
  });

  it('rejects with the error of the service', async () => {
    const { client: channel, service } = createChannelPair();
    const error = { code: 'internal', message: { key: 'error.internal' } };
    service.onMessage(() => {
      service.send({ v: 1, kind: 'response', id: 1, ok: false, error });
    });
    await expect(createServiceClient(channel).call('app.info', null)).rejects.toMatchObject({
      reason: error,
    });
  });

  it('rejects a malformed result', async () => {
    const { client: channel, service } = createChannelPair();
    service.onMessage(() => {
      service.send({ v: 1, kind: 'response', id: 1, ok: true, result: {} });
    });
    await expect(createServiceClient(channel).call('app.info', null)).rejects.toThrow('malformed');
  });

  it('rejects open and later calls once the connection is gone', async () => {
    const pair = createChannelPair();
    const client = createServiceClient(pair.client);
    const open = client.call('app.info', null);
    pair.close();
    await expect(open).rejects.toThrow('connection closed');
    await expect(client.call('app.info', null)).rejects.toThrow('connection closed');
  });
});
