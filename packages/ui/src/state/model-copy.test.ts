// The copy of the model against the stand-in service (02-befehle.md, section 8).

import type { JsonValue } from '@platform/core/model';
import type { Channel, Snapshot } from '@platform/protocol';
import {
  createChannelPair,
  createStandInService,
  loadSampleProject,
  referenceContributions,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';
import { createMessages } from '../messages/messages.ts';
import { createServiceClient } from '../service-client.ts';
import { openSession, type Session } from './session.ts';

const modules = referenceContributions;

/** Everything the copy holds, in the form of a snapshot. */
function held(session: Session): Snapshot {
  const { graph, rev, undo, redo } = session.store.getState();
  const { project, schema } = graph;
  return { rev, project, schema, objects: graph.objects(), links: graph.links(), undo, redo };
}

/** `tamper` stands between the service and the window. */
async function open(tamper: (message: unknown, pass: (message: unknown) => void) => void) {
  const service = createStandInService({ projects: [{ files: loadSampleProject() }] });
  const { client: end, service: other } = createChannelPair();
  service.serve(other);
  const channel: Channel = {
    ...end,
    send: (message) => {
      end.send(message);
    },
    onMessage: (receiver) => {
      end.onMessage((message) => {
        tamper(message, receiver);
      });
    },
    onClose: (listener) => {
      end.onClose(listener);
    },
  };
  const client = createServiceClient(channel);
  const list = await client.call('projects.list', null);
  const projectId = list.ok ? (list.result[0]?.id ?? '') : '';
  const messages = createMessages();
  const opened = await openSession({ client, projectId, modules, messages });
  if (!opened.ok) throw new Error(opened.error.message.key);
  const { session } = opened;
  const fresh = async () => {
    const answer = await client.call('session.snapshot', { sessionId: session.sessionId });
    if (!answer.ok) throw new Error(answer.error.message.key);
    return answer.result;
  };
  return { service, client, session, messages, fresh };
}

const pass = (message: unknown, on: (message: unknown) => void) => {
  on(message);
};
const isEvent = (message: unknown, topic: string) =>
  (message as { readonly topic?: string }).topic === topic;

const elements = (session: Session) => session.store.getState().graph.objects('element');
const rename = (session: Session, title: string, index = 3) =>
  session.execute('object.update', {
    id: elements(session)[index]?.id ?? '',
    patch: { title },
  });

describe('the copy of the model', () => {
  it('holds the whole project after opening', async () => {
    const { session, fresh } = await open(pass);
    expect(held(session)).toEqual(await fresh());
    expect(elements(session).length).toBeGreaterThan(10);
  });

  it('has a change as soon as the command is answered', async () => {
    const { session, fresh } = await open(pass);
    const outcome = await rename(session, 'Another name');
    expect(outcome.ok).toBe(true);
    expect(elements(session)[3]?.title).toBe('Another name');
    expect(held(session)).toEqual(await fresh());
    expect(session.store.getState().undo).toEqual({
      can: true,
      label: { key: 'command.object.rename', params: { type: 'element' } },
    });
  });

  it('keeps what a change does not touch, so that views can compare', async () => {
    const { session } = await open(pass);
    const before = session.store.getState().graph;
    await rename(session, 'Another name');
    const after = session.store.getState().graph;
    expect(after).not.toBe(before);
    expect(after.objects('interface')).toBe(before.objects('interface'));
  });

  it('stays right if the answer came before the event', async () => {
    const waiting: (() => void)[] = [];
    const { session, fresh } = await open((message, on) => {
      if (isEvent(message, 'session.changed'))
        waiting.push(() => {
          on(message);
        });
      else on(message);
    });
    await rename(session, 'Late');
    expect(elements(session)[3]?.title).toBe('Late');
    // The event finds its change in the copy already.
    waiting.splice(0).forEach((late) => {
      late();
    });
    expect(held(session)).toEqual(await fresh());
  });

  it.each(['execute', 'undo', 'redo'] as const)(
    'notices from the answer to "%s" that the event about it was lost, also if it was the last one',
    async (call) => {
      let isLossy = false;
      const { session, client, fresh } = await open((message, on) => {
        if (!isLossy || !isEvent(message, 'session.changed')) on(message);
      });
      await rename(session, 'Old');
      if (call === 'redo') await session.undo();
      isLossy = true;
      if (call === 'execute') await rename(session, 'Lost');
      else await session[call]();
      expect(held(session)).toEqual(await fresh());
      expect(session.store.getState().rev).toBe(call === 'redo' ? 3 : 2);
      // Without a loss, nobody asks for the whole state.
      isLossy = false;
      const calls = vi.spyOn(client, 'call');
      await rename(session, 'Next');
      expect(calls.mock.calls.map(([method]) => method)).toEqual(['session.execute']);
    },
  );

  it('notices from a gap that an event before was lost', async () => {
    const { session, service, fresh } = await open(pass);
    const state = await fresh();
    const { sessionId } = session;
    const label = { key: 'command.object.rename' };
    const unfetched = session.store.getState().rev;
    service.send('session.changed', {
      sessionId,
      rev: unfetched + 2,
      origin: 'user',
      label,
      changes: [],
      undo: { can: true, label },
      redo: { can: false },
    });
    await vi.waitFor(() => {
      expect(session.store.getState().undo.can).toBe(false);
    });
    // The gap was not taken in: the copy is what the service says.
    expect(held(session)).toEqual(state);
  });

  it('fetches the whole state after something unreadable', async () => {
    let isBroken = false;
    const { session, fresh } = await open((message, on) => {
      if (isBroken && isEvent(message, 'session.changed')) {
        isBroken = false;
        on({ ...(message as object), payload: { nonsense: true } });
      } else on(message);
    });
    isBroken = true;
    await rename(session, 'Broken');
    await vi.waitFor(() => {
      expect(elements(session)[3]?.title).toBe('Broken');
    });
    expect(held(session)).toEqual(await fresh());
  });

  it('misses nothing that happens while the whole state is on its way', async () => {
    const { session, service, fresh } = await open(pass);
    const release = service.hold('session.snapshot');
    const refreshed = session.refresh();
    // The service answers in order, so these wait behind the snapshot.
    const renamed = [rename(session, 'First'), rename(session, 'Second', 4)];
    release();
    await Promise.all([refreshed, ...renamed]);
    expect(elements(session)[3]?.title).toBe('First');
    expect(held(session)).toEqual(await fresh());
  });

  it('never goes back to an older state', async () => {
    const { session, client, fresh } = await open(pass);
    const old = await fresh();
    await rename(session, 'Newer');
    const call = vi.spyOn(client, 'call');
    call.mockResolvedValueOnce({ ok: true, result: old });
    await session.refresh();
    expect(elements(session)[3]?.title).toBe('Newer');
  });

  it('tells the user if the whole state cannot be fetched', async () => {
    const { session, service, messages } = await open(pass);
    service.failNext('session.snapshot', {
      code: 'not-found',
      message: { key: 'error.not-found.session' },
    });
    await session.refresh();
    expect(messages.store.getState().toasts).toMatchObject([
      { kind: 'refusal', text: 'The project is no longer open. Open it again.' },
    ]);
  });

  it('takes over a state that was loaded anew, and what became of the unsaved steps', async () => {
    const { session, service, fresh } = await open((message, on) => {
      // Nothing is saved, so the steps are still at stake.
      if (!isEvent(message, 'session.saved')) on(message);
    });
    await rename(session, 'One');
    await rename(session, 'Two');
    await rename(session, 'Three');
    const snapshot = {
      ...(await fresh()),
      undo: { can: false },
      redo: { can: false },
      rev: 9,
    };
    const { sessionId } = session;
    const label = { key: 'command.object.rename', params: { type: 'element' } };
    service.send('session.reloaded', {
      reason: 'outside',
      sessionId,
      snapshot,
      skipped: [{ label }],
    });
    await vi.waitFor(() => {
      expect(session.store.getState().rev).toBe(9);
    });
    expect(held(session)).toEqual(snapshot);
    expect(session.store.getState().reloaded).toEqual({ skipped: ['Rename element'], unsaved: 3 });
  });
});

// ------------------------------------------------ any sequence of commands

type Step =
  | { readonly kind: 'undo' | 'redo' }
  | { readonly kind: 'rename' | 'delete'; readonly object: number; readonly title: string }
  | { readonly kind: 'create'; readonly type: string; readonly title: string }
  | { readonly kind: 'link'; readonly source: number; readonly target: number };

const number = fc.nat(200);
const title = fc.constantFrom('A', 'B', 'Case', 'Ω “quoted”');
const step: fc.Arbitrary<Step> = fc.oneof(
  { weight: 3, arbitrary: fc.record({ kind: fc.constantFrom('undo', 'redo') }) },
  {
    weight: 3,
    arbitrary: fc.record({ kind: fc.constantFrom('rename', 'delete'), object: number, title }),
  },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant('create'),
      type: fc.constantFrom('function', 'requirement', 'note'),
      title,
    }),
  },
  {
    weight: 2,
    arbitrary: fc.record({ kind: fc.constant('link'), source: number, target: number }),
  },
);

async function take(session: Session, taken: Step): Promise<unknown> {
  const objects = session.store.getState().graph.objects();
  const id = (place: number) => objects[place % objects.length]?.id ?? '';
  const run = (name: string, input: JsonValue) => session.execute(name, input);
  switch (taken.kind) {
    case 'undo':
      return session.undo();
    case 'redo':
      return session.redo();
    case 'rename':
      return run('object.update', { id: id(taken.object), patch: { title: taken.title } });
    case 'delete':
      return run('object.delete', { ids: [id(taken.object)] });
    case 'create':
      return run('object.create', { type: taken.type, title: taken.title });
    case 'link':
      return run('link.create', {
        type: 'relates-to',
        source: id(taken.source),
        target: id(taken.target),
      });
  }
}

it('equals a fresh snapshot after any sequence of commands, undo and redo', async () => {
  let done = 0;
  await fc.assert(
    fc.asyncProperty(fc.array(step, { minLength: 1, maxLength: 12 }), async (steps) => {
      const { session, fresh } = await open(pass);
      // All at once, as a user who is faster than the service.
      await Promise.all(steps.map((taken) => take(session, taken)));
      done += session.store.getState().rev;
      expect(held(session)).toEqual(await fresh());
    }),
    { numRuns: 60 },
  );
  // Most steps really happen.
  expect(done).toBeGreaterThan(100);
}, 60_000);

it('equals a fresh snapshot although events get lost', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.array(fc.tuple(step, fc.boolean()), { minLength: 1, maxLength: 8 }),
      async (steps) => {
        const lost = steps.map(([, isLost]) => isLost);
        const { session, fresh } = await open((message, on) => {
          if (isEvent(message, 'session.changed') && lost.shift()) return;
          on(message);
        });
        for (const [taken] of steps) {
          await take(session, taken);
          expect(held(session)).toEqual(await fresh());
        }
      },
    ),
    { numRuns: 30 },
  );
}, 60_000);
