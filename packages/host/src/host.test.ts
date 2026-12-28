import { createChannelPair, TestComputer } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';

const os = { platform: 'linux', version: '6.18', arch: 'x64' };

async function ask(message: unknown): Promise<unknown> {
  const { client, service } = createChannelPair();
  createHost(new TestComputer().application()).serve(service);
  return new Promise((resolve) => {
    client.onMessage(resolve);
    client.send(message);
  });
}

describe('the service', () => {
  it('answers app.info with the versions and the operating system', async () => {
    const request = { v: 1, kind: 'request', id: 5, method: 'app.info', params: null };
    expect(await ask(request)).toEqual({
      v: 1,
      kind: 'response',
      id: 5,
      ok: true,
      result: { appVersion: '1.2.3', formatVersion: 1, protocolVersion: 1, os },
    });
  });

  it.each([
    ['an unknown method', { method: 'app.unknown', params: null }, 'not-found'],
    ['wrong input', { method: 'app.info', params: { x: 1 } }, 'invalid-input'],
    ['a message in another protocol version', { v: 2, method: 'app.info' }, 'invalid-input'],
  ])('rejects %s', async (_, part, code) => {
    const response = await ask({ v: 1, kind: 'request', id: 9, ...part });
    expect(response).toMatchObject({ kind: 'response', id: 9, ok: false, error: { code } });
  });
});
