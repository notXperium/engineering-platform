import type { CommandError, TopicMap } from '@platform/protocol';
import { createChannelPair, createStandInService } from '@platform/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createServiceClient } from './service-client.ts';

const info = {
  appVersion: '1.2.3',
  formatVersion: 1,
  protocolVersion: 1,
  os: { platform: 'linux', version: '6.18', arch: 'x64' },
};
const error = {
  code: 'constraint',
  message: { key: 'error.constraint.root-element' },
  issues: [{ path: '', code: 'root-element', message: { key: 'error.constraint.root-element' } }],
};
/** What came cannot be read. */
const unreadable = { code: 'internal', message: { key: 'error.internal' } };

/** A client whose calls are all answered with this message. */
function answeredWith(message: object) {
  const { client: channel, service } = createChannelPair();
  const received: unknown[] = [];
  service.onMessage((request) => {
    received.push(request);
    service.send({ v: 1, kind: 'response', id: 1, ...message });
  });
  return { client: createServiceClient(channel), received };
}

describe('a call', () => {
  it('gets the answer with its id, in any order', async () => {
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
    expect(answers).toEqual([
      { ok: true, result: { ...info, appVersion: 'answer 1' } },
      { ok: true, result: { ...info, appVersion: 'answer 2' } },
    ]);
  });

  it('gives the error of the service as a value', async () => {
    const { client } = answeredWith({ ok: false, error });
    expect(await client.call('projects.list', null)).toEqual({ ok: false, error });
  });

  it.each([
    ['a malformed result', { ok: true, result: {} }],
    ['a malformed error', { ok: false, error: { ...error, cause: 'TypeError' } }],
    ['another version of the protocol', { v: 2, ok: true, result: info }],
  ])('gives an error as a value for %s, and does not wait forever', async (_, message) => {
    const { client } = answeredWith(message);
    const problems: CommandError[] = [];
    client.onUnreadable((problem) => problems.push(problem));
    const answer = await client.call('app.info', null);
    expect(answer).toMatchObject({ ok: false, error: unreadable });
    expect(problems).toEqual([]);
  });

  it('that the service would refuse is not sent', async () => {
    const { client, received } = answeredWith({ ok: true, result: null });
    // A function would not even fit through the channel.
    const value = (() => 1) as unknown as string;
    const answer = await client.call('local.set', { sessionId: 's', key: 'ui', value });
    expect(answer).toMatchObject({
      ok: false,
      error: { code: 'invalid-input', issues: [{ path: 'value', code: 'not-json' }] },
    });
    expect(received).toEqual([]);
  });

  it('gives an error as a value, too, if it cannot be sent', async () => {
    const { client, received } = answeredWith({ ok: true, result: null });
    // Looks like plain JSON, but no channel can copy it.
    const value = new Proxy({}, {});
    const params = { sessionId: 's', key: 'ui', value };
    expect(await client.call('local.set', params)).toEqual({ ok: false, error: unreadable });
    const broken = {
      get sessionId(): string {
        throw new Error('no session');
      },
    };
    expect(await client.call('projects.close', broken)).toEqual({ ok: false, error: unreadable });
    expect(received).toEqual([]);
  });

  it('fails once the connection is gone, open or later', async () => {
    const pair = createChannelPair();
    const client = createServiceClient(pair.client);
    const open = client.call('app.info', null);
    pair.close();
    const closed = {
      ok: false,
      error: { code: 'internal', message: { key: 'error.internal.connection-closed' } },
    };
    expect(await open).toEqual(closed);
    expect(await client.call('app.info', null)).toEqual(closed);
  });
});

describe('an event', () => {
  it('goes to the listeners of its topic until they stop', async () => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const saved: TopicMap['session.saved'][] = [];
    const other: unknown[] = [];
    const stop = client.on('session.saved', (payload) => saved.push(payload));
    client.on('session.findingsChanged', (payload) => other.push(payload));
    const event = (rev: number) => ({
      v: 1,
      kind: 'event',
      topic: 'session.saved',
      payload: { sessionId: 's', rev },
    });
    service.send(event(1));
    await Promise.resolve();
    stop();
    service.send(event(2));
    await Promise.resolve();
    expect(saved).toEqual([{ sessionId: 's', rev: 1 }]);
    expect(other).toEqual([]);
  });

  it.each([
    ['malformed', { v: 1, kind: 'event', topic: 'session.saved', payload: { sessionId: 's' } }],
    ['unknown', { v: 1, kind: 'event', topic: 'session.other', payload: null }],
    ['an answer to no call', { v: 1, kind: 'response', id: 9, ok: true, result: null }],
    ['no message at all', 'x'],
  ])('that is %s is reported instead', async (_, message) => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const seen: unknown[] = [];
    const problems: CommandError[] = [];
    client.on('session.saved', (payload) => seen.push(payload));
    const stop = client.onUnreadable((problem) => problems.push(problem));
    service.send(message);
    await Promise.resolve();
    stop();
    service.send(message);
    await Promise.resolve();
    expect(seen).toEqual([]);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatchObject(unreadable);
  });
});

describe('a listener that throws', () => {
  const broken = () => {
    throw new Error('listener broke');
  };
  const cause = new Error('listener broke');
  /** From now on, collects what would be thrown in a step of its own, where the window reports it. */
  const catchLeftovers = () => {
    const tasks: (() => void)[] = [];
    vi.spyOn(globalThis, 'queueMicrotask').mockImplementation((task) => tasks.push(task));
    return tasks;
  };
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is never overlooked: without anybody to report to, the cause goes to the window', async () => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const seen: unknown[] = [];
    client.on('session.saved', broken);
    client.on('session.saved', (payload) => seen.push(payload));
    const payload = { sessionId: 's', rev: 1 };
    service.send({ v: 1, kind: 'event', topic: 'session.saved', payload });
    const leftovers = catchLeftovers();
    await Promise.resolve();
    expect(seen).toEqual([payload]);
    expect(leftovers).toHaveLength(1);
    expect(leftovers[0]).toThrow(cause);
  });

  it('is not overlooked either if it was to report the errors of others', async () => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const causes: unknown[] = [];
    client.onUnreadable(broken);
    client.onListenerError(broken);
    client.onListenerError((thrown) => causes.push(thrown));
    service.send('x');
    const leftovers = catchLeftovers();
    await Promise.resolve();
    expect(causes).toEqual([cause]);
    expect(leftovers).toHaveLength(1);
    expect(leftovers[0]).toThrow(cause);
  });

  it('keeps no event from the others, and is reported', async () => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const seen: unknown[] = [];
    const causes: unknown[] = [];
    client.on('session.saved', broken);
    client.on('session.saved', (payload) => seen.push(payload));
    const others: unknown[] = [];
    const stop = client.onListenerError((thrown) => causes.push(thrown));
    client.onListenerError((thrown) => others.push(thrown));
    const payload = { sessionId: 's', rev: 1 };
    const event = { v: 1, kind: 'event', topic: 'session.saved', payload };
    service.send(event);
    await Promise.resolve();
    expect(seen).toEqual([payload]);
    expect(causes).toEqual([cause]);
    stop();
    service.send(event);
    await Promise.resolve();
    expect(seen).toEqual([payload, payload]);
    expect(causes).toEqual([cause]);
    expect(others).toEqual([cause, cause]);
  });

  it('does the same when it listens for what cannot be read', async () => {
    const { client: channel, service } = createChannelPair();
    const client = createServiceClient(channel);
    const problems: unknown[] = [];
    const causes: unknown[] = [];
    client.onUnreadable(broken);
    client.onUnreadable((problem) => problems.push(problem));
    client.onListenerError((thrown) => causes.push(thrown));
    service.send('x');
    await Promise.resolve();
    expect(problems).toMatchObject([unreadable]);
    expect(causes).toEqual([cause]);
  });
});

it('works with the service for tests', async () => {
  const pair = createChannelPair();
  createStandInService().serve(pair.service);
  const client = createServiceClient(pair.client);
  const created = await client.call('projects.create', {
    title: 'Lamp',
    viewTitle: 'Graph',
    phases: [{ id: 'concept', title: 'Concept' }],
  });
  if (!created.ok) throw new Error(created.error.message.key);
  const opened = await client.call('projects.open', created.result);
  if (!opened.ok) throw new Error(opened.error.message.key);
  const { sessionId, snapshot } = opened.result;
  const changes: TopicMap['session.changed'][] = [];
  client.on('session.changed', (payload) => changes.push(payload));
  const command = { name: 'object.create', input: { type: 'note', title: 'Buy a bulb' } };
  const answer = await client.call('session.execute', { sessionId, command });
  expect(answer).toMatchObject({ ok: true, result: { rev: snapshot.rev + 1 } });
  expect(changes).toMatchObject([
    { rev: 1, changes: [{ kind: 'object', after: { title: 'Buy a bulb' } }] },
  ]);
});
