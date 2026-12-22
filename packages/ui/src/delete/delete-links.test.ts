// @vitest-environment jsdom
// Deleting links and taking it back, whoever asks for it (docs/design.md, 15.5, rule 5).

import {
  createChannelPair,
  createStandInService,
  loadSampleProject,
  referenceContributions,
} from '@platform/testing';
import { titleOf, type Id } from '@platform/core/model';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, type App } from '../state/app.ts';
import type { Session } from '../state/session.ts';
import { deleteLinks } from './delete-links.ts';

let app: App;
let session: Session;
let end: () => void;

/** `legacy`: a field that no version knows, in the first end of an interface. */
async function open(legacy?: string) {
  const files = { ...loadSampleProject() };
  if (legacy !== undefined) {
    const lines = (files['data/links.jsonl'] ?? '').trimEnd().split('\n');
    const place = lines.findIndex((line) => line.includes('"connects"'));
    const line = JSON.parse(lines[place] ?? '') as Record<string, string>;
    lines[place] = JSON.stringify({ ...line, legacy });
    files['data/links.jsonl'] = `${lines.join('\n')}\n`;
  }
  const pair = createChannelPair();
  end = () => {
    pair.close();
  };
  createStandInService({ projects: [{ files }] }).serve(pair.service);
  app = createApp({
    channel: pair.client,
    shell: {
      setAppearance: vi.fn(),
      reportMenu: vi.fn(),
      run: vi.fn(),
      copyKey: vi.fn(),
      onAppearance: vi.fn(),
      onAction: vi.fn(),
    },
    system: 'mac',
    moduleUis: [],
    moduleModels: referenceContributions.map((module) => ({ ...module, hideable: false })),
  });
  const list = await app.client.call('projects.list', null);
  const opened = await app.openProject((list.ok && list.result[0]?.id) || '');
  if (!opened.ok) throw new Error('The project does not open');
  ({ session } = opened);
}
beforeEach(() => open());
afterEach(() => {
  end();
});

const graph = () => session.store.getState().graph;
const ends = () => graph().links('connects');
const texts = () => app.messages.store.getState().toasts.map(({ text }) => text);
const undo = () => {
  const { toasts } = app.messages.store.getState();
  toasts.find(({ action }) => action)?.action?.run();
};
const nameOf = (id: Id = '') => {
  const object = graph().object(id);
  return (object && titleOf(object)) ?? '';
};
const changeSomethingElse = () => {
  const [object] = graph().objects('function');
  return session.execute('object.update', { id: object?.id ?? '', patch: { title: 'Other' } });
};

describe('a deleted link', () => {
  it('is named by both of its ends, or by the other one', async () => {
    const [first, second] = ends();
    await deleteLinks(app, session, [first?.id ?? '']);
    expect(texts()).toEqual([
      `Deleted the link between “${nameOf(first?.source)}” and “${nameOf(first?.target)}”.`,
    ]);
    await deleteLinks(app, session, [second?.id ?? ''], second?.source);
    expect(texts()).toEqual([`Deleted the link to “${nameOf(second?.target)}”.`]);
  });

  it('comes back with an ordinary step while it is the last one', async () => {
    const [first] = ends();
    const { undo: before } = session.store.getState();
    await deleteLinks(app, session, [first?.id ?? '']);
    undo();
    await vi.waitFor(() => {
      expect(graph().link(first?.id ?? '')).toEqual(first);
    });
    expect(session.store.getState().undo).toEqual(before);
  });

  it('comes back alone after other changes, several of them in one step', async () => {
    const links = ends().slice(0, 3);
    await deleteLinks(
      app,
      session,
      links.map(({ id }) => id),
    );
    expect(texts()).toEqual(['Deleted 3 links.']);
    await changeSomethingElse();
    const { rev } = session.store.getState();
    undo();
    await vi.waitFor(() => {
      expect(links.map(({ id }) => graph().link(id))).toEqual(links);
    });
    expect(session.store.getState().rev).toBe(rev + 1);
    expect(graph().objects('function')[0]?.title).toBe('Other');
  });

  it('does not come back halfway if something of it could not be written again', async () => {
    await app.closeProject();
    end();
    await open('x');
    const [first] = ends();
    expect(first?.['legacy']).toBe('x');
    await deleteLinks(app, session, [first?.id ?? '']);
    await changeSomethingElse();
    undo();
    expect(texts()).toContain('Can’t undo: there are newer changes. Undo them first.');
    expect(graph().link(first?.id ?? '')).toBeUndefined();
  });

  it('says nothing if there is none', async () => {
    expect(await deleteLinks(app, session, ['none'])).toBe(false);
    expect(texts()).toEqual([]);
  });
});
