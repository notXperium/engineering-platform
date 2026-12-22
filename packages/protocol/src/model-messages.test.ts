import { createEngine, createModelState, kernelCommands, undo } from '@platform/core/engine';
import {
  createFixedClock,
  createFixedIds,
  loadSampleProject,
  openProject,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { asJson, changedEvent, checkServiceMessage, snapshotOf } from './index.ts';

const engine = createEngine({
  commands: kernelCommands,
  modules: [],
  clock: createFixedClock(),
  ids: createFixedIds(),
});
const graph = openProject(loadSampleProject());
const { root } = graph.project;
const opened = createModelState(graph, 4);
const none = { can: false };

function run(state: typeof opened, name: string, input: unknown) {
  const done = engine.execute(state, { name, input });
  if (!done.ok || !done.changeSet) throw new Error(`${name} did nothing.`);
  return { state: done.state, changeSet: done.changeSet };
}

const event = (topic: string, payload: unknown) =>
  checkServiceMessage({ v: 1, kind: 'event', topic, payload }, () => undefined);

describe('a snapshot', () => {
  it('has the whole model, its schema and its revision', () => {
    const snapshot = snapshotOf(opened);
    expect(snapshot).toEqual({
      rev: 4,
      project: graph.project,
      schema: graph.schema,
      objects: graph.objects(),
      links: graph.links(),
      undo: none,
      redo: none,
    });
    const reloaded = { sessionId: 's', reason: 'outside', snapshot };
    expect(event('session.reloaded', reloaded)).toMatchObject({ ok: true });
  });

  it('says what can be undone and redone', () => {
    const first = run(opened, 'project.update', { title: 'A' });
    const second = run(first.state, 'object.update', { id: root, patch: { title: 'B' } });
    const undone = undo(second.state);
    if (!undone.ok) throw new Error('Undo was refused.');
    expect(snapshotOf(undone.state)).toMatchObject({
      rev: 7,
      undo: { can: true, label: first.changeSet.label },
      redo: { can: true, label: second.changeSet.label },
    });
  });
});

describe('the event about a change', () => {
  it('has only the new state of every record, and what can be undone now', () => {
    const [note] = graph.objects('note');
    const first = run(opened, 'object.delete', { ids: [note?.id] });
    const links = graph.linksOf(note?.id ?? '');
    expect(links.length).toBeGreaterThan(0);
    const payload = changedEvent('s', first.state, first.changeSet);
    expect(payload).toEqual({
      sessionId: 's',
      rev: 5,
      origin: 'user',
      label: first.changeSet.label,
      changes: [
        { kind: 'object', id: note?.id, after: null },
        ...links.map(({ id }) => ({ kind: 'link', id, after: null })),
      ],
      undo: { can: true, label: first.changeSet.label },
      redo: none,
    });
    expect(event('session.changed', payload)).toMatchObject({ ok: true });

    const undone = undo(first.state);
    if (!undone.ok) throw new Error('Undo was refused.');
    expect(changedEvent('s', undone.state, undone.changeSet)).toMatchObject({
      rev: 6,
      origin: 'undo',
      changes: [
        { kind: 'object', id: note?.id, after: note },
        ...links.map((after) => ({ kind: 'link', id: after.id, after })),
      ],
      undo: none,
      redo: { can: true, label: first.changeSet.label },
    });
  });

  it('names the project without an id', () => {
    const { state, changeSet } = run(opened, 'project.update', { title: 'A' });
    const { changes } = changedEvent('s', state, changeSet);
    expect(changes).toEqual([{ kind: 'project', after: state.graph.project }]);
  });
});

describe('the result of a command', () => {
  it('is null if there is none, also inside of a batch', () => {
    expect(asJson(undefined)).toBeNull();
    expect(asJson({ results: [undefined, { id: 'a', key: undefined }], ids: {} })).toEqual({
      results: [null, { id: 'a' }],
      ids: {},
    });
    expect(asJson(0)).toBe(0);
  });
});
