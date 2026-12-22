import type { ChangeSet, ModelState } from '@platform/core/engine';
import { loadSampleProject, openProject } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { asJson, changedEvent, checkServiceMessage, snapshotOf } from './index.ts';

const graph = openProject(loadSampleProject());
const { project } = graph;
const [note] = graph.objects('note');
if (!note) throw new Error('The sample project has no note.');
const links = graph.linksOf(note.id);
const none = { can: false };

/** The note is deleted, with its links, and the project gets another title. */
const deletion: ChangeSet = {
  rev: 5,
  origin: 'user',
  command: { name: 'object.delete', input: { ids: [note.id] } },
  label: { key: 'command.object.delete', params: { type: 'note', count: 1 } },
  changes: [
    { kind: 'object', id: note.id, before: note, after: null, missing: [note.id] },
    ...links.map((link) => ({ kind: 'link', id: link.id, before: link, after: null }) as const),
    { kind: 'project', before: project, after: { ...project, title: 'New' } },
  ],
};
const renaming: ChangeSet = { ...deletion, rev: 4, label: { key: 'command.project.rename' } };

const stateWith = (steps: Partial<ModelState>): ModelState => ({
  graph,
  rev: 7,
  undoStack: [],
  redoStack: [],
  ...steps,
});

/** Whether the window would take it. */
const isTaken = (topic: string, payload: unknown): boolean =>
  checkServiceMessage({ v: 1, kind: 'event', topic, payload }, () => undefined).ok;

describe('a snapshot', () => {
  it('has the whole model, its schema and its revision', () => {
    const snapshot = snapshotOf(stateWith({}));
    expect(snapshot).toEqual({
      rev: 7,
      project,
      schema: graph.schema,
      objects: graph.objects(),
      links: graph.links(),
      undo: none,
      redo: none,
    });
    const reloaded = { sessionId: 's', reason: 'outside', snapshot };
    expect(isTaken('session.reloaded', reloaded)).toBe(true);
  });

  it('names the last step that can be undone, and the last that can be redone', () => {
    const { undo, redo } = snapshotOf(
      stateWith({ undoStack: [deletion, renaming], redoStack: [renaming, deletion] }),
    );
    expect(undo).toEqual({ can: true, label: renaming.label });
    expect(redo).toEqual({ can: true, label: deletion.label });
  });
});

describe('the event about a change', () => {
  it('has only the new state of every record, and what can be undone now', () => {
    const state = stateWith({ undoStack: [deletion], redoStack: [renaming] });
    const payload = changedEvent('s', state, deletion);
    expect(links.length).toBeGreaterThan(0);
    expect(payload).toEqual({
      sessionId: 's',
      rev: 5,
      origin: 'user',
      label: deletion.label,
      changes: [
        { kind: 'object', id: note.id, after: null },
        ...links.map(({ id }) => ({ kind: 'link', id, after: null })),
        { kind: 'project', after: { ...project, title: 'New' } },
      ],
      undo: { can: true, label: deletion.label },
      redo: { can: true, label: renaming.label },
    });
    expect(isTaken('session.changed', payload)).toBe(true);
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
