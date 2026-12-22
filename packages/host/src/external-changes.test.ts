// Somebody else has changed the files (06-speicher.md, section 5): the project
// is loaded again, and steps that were not on the disk yet are applied to it.

import { applyChanges } from '@platform/core/engine';
import { createGraph, readProject, titleOf, writeProject, type Id } from '@platform/core/model';
import { anyStep, takeStep } from '@platform/testing/service-contract';
import {
  createFailingDisk,
  loadSampleProject,
  MemoryDisk,
  ProtocolClient,
  sampleWith,
  systemError,
  TestComputer,
  type TestComputerOptions,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { RETRY_AFTER_MS, SAVE_AFTER_MS } from './project-session.ts';
import { carryOver } from './unsaved-steps.ts';

const sample = sampleWith();
const { id: projectId, root } = sample.project;
const folder = `tangara-${projectId.slice(-6)}`;
const elements = 'data/elements.jsonl';
const [, second, third] = sample.objects('element');
if (!second || !third) throw new Error('The sample project has too few elements.');
const none = { can: false };
const renameElement = { key: 'command.object.rename', params: { type: 'element' } };

async function begin(options: TestComputerOptions = {}) {
  const computer = new TestComputer(options);
  await computer.addProject({ files: loadSampleProject(), folder });
  const host = createHost(computer.application());
  const client = ProtocolClient.of(host);
  await client.open(projectId);
  const rename = (id: Id, title: string) => client.run('object.update', { id, patch: { title } });
  /** Another program gives an element another title or description. */
  const editElement = (id: Id, change: Readonly<Record<string, string>>) =>
    computer.edit(folder, elements, (text) =>
      text
        .split('\n')
        .map((line) =>
          line.startsWith(`{"id":"${id}"`)
            ? JSON.stringify({ ...(JSON.parse(line) as object), ...change })
            : line,
        )
        .join('\n'),
    );
  /** The snapshot, the copy of the window and the files all say the same. */
  const expectOneState = async () => {
    const snapshot = await client.snapshot();
    const files = writeProject(createGraph(snapshot));
    expect(client.copy && writeProject(client.copy)).toEqual(files);
    expect(client.rev).toBe(snapshot.rev);
    const read = readProject(await computer.projectFiles(folder), snapshot.schema);
    expect(read.ok && writeProject(read.graph)).toEqual(files);
    return snapshot;
  };
  return { computer, host, client, rename, editElement, expectOneState };
}

const titleIn = (client: ProtocolClient, id: Id) =>
  titleOf(client.copy?.object(id) ?? sample.object(root) ?? { id, type: '' });

describe('files that were changed from outside', () => {
  it('are loaded when the window comes to the front', async () => {
    const { host, client, rename, editElement, expectOneState } = await begin();
    await rename(root, 'Player');
    await client.get('session.save', { sessionId: client.sessionId });
    await editElement(second.id, { title: 'From outside' });
    await host.checkForChanges();
    const { snapshot, ...event } = await client.event('session.reloaded');
    expect(event).toEqual({ sessionId: client.sessionId, reason: 'outside' });
    expect(snapshot).toMatchObject({ rev: 2, undo: none, redo: none });
    expect(titleIn(client, second.id)).toBe('From outside');
    expect(titleIn(client, root)).toBe('Player');
    expect(client.eventsAbout('session.saved').at(-1)?.rev).toBe(2);
    expect(await expectOneState()).toMatchObject({ undo: none, redo: none });
  });

  it('are left alone when nothing was changed', async () => {
    const { host, client } = await begin();
    await host.checkForChanges();
    await client.snapshot();
    expect(client.events).toEqual([]);
  });

  it('are never written over: the unsaved steps are applied to what they say now', async () => {
    const { computer, client, rename, editElement, expectOneState } = await begin();
    await rename(root, 'Player');
    await rename(third.id, 'Third');
    await editElement(root, { description: 'From outside' });
    computer.timer.pass(SAVE_AFTER_MS);
    const { skipped } = await client.event('session.reloaded');
    expect(skipped).toBeUndefined();
    await client.event('session.saved');
    const { objects, undo, redo } = await expectOneState();
    expect(objects.find(({ id }) => id === root)).toMatchObject({
      title: 'Player',
      description: 'From outside',
    });
    expect(titleIn(client, third.id)).toBe('Third');
    expect({ undo, redo }).toEqual({ undo: none, redo: none });
    // The files hold one state after the other, never one without the change from outside.
    expect(client.topics().filter((topic) => topic !== 'session.findingsChanged')).toEqual([
      'session.changed',
      'session.changed',
      'session.reloaded',
      'session.saved',
    ]);
  });

  it('tell that the findings are others, also if nobody asks for anything', async () => {
    const { computer, client, rename, editElement } = await begin();
    await rename(root, 'Player');
    await editElement(second.id, { legacyNote: 'From outside' });
    // The window stays where it is: only the writing in the background notices.
    computer.timer.pass(SAVE_AFTER_MS);
    await client.event('session.findingsChanged');
    expect(client.arrivals.slice(-3)).toEqual([
      'session.reloaded',
      'session.saved',
      'session.findingsChanged',
    ]);
    const { sessionId } = client;
    expect(await client.get('session.findings', { sessionId })).toMatchObject([
      { severity: 'info', objects: [second.id] },
    ]);
  });

  it('tell that the findings are others, also if the list of projects had them written', async () => {
    const { client, rename, editElement } = await begin();
    await rename(root, 'Player');
    await editElement(second.id, { legacyNote: 'From outside' });
    await client.get('projects.list', null);
    await client.event('session.findingsChanged');
    expect(client.topics()).toEqual([
      'session.changed',
      'session.reloaded',
      'session.saved',
      'session.findingsChanged',
    ]);
    const { sessionId } = client;
    expect(await client.get('session.findings', { sessionId })).toMatchObject([
      { severity: 'info', objects: [second.id] },
    ]);
  });

  it('keep an undo and a redo that were not saved yet', async () => {
    const { computer, client, rename, editElement, expectOneState } = await begin();
    const { sessionId } = client;
    await rename(second.id, 'Second');
    await rename(third.id, 'Third');
    await client.get('session.save', { sessionId });
    await client.get('session.undo', { sessionId });
    await client.get('session.undo', { sessionId });
    await client.get('session.redo', { sessionId });
    await editElement(root, { description: 'From outside' });
    computer.timer.pass(SAVE_AFTER_MS);
    expect((await client.event('session.reloaded')).skipped).toBeUndefined();
    await client.event('session.saved', 2);
    await expectOneState();
    expect(titleIn(client, second.id)).toBe('Second');
    expect(titleIn(client, third.id)).toBe(titleOf(third));
  });

  it('say which steps do not fit them any more, and keep all others', async () => {
    const { computer, client, rename, editElement, expectOneState } = await begin();
    await client.run('project.update', { title: 'Mine' });
    await rename(second.id, 'Mine');
    await rename(third.id, 'Third');
    const { result } = await client.run('element.create', { title: 'New', parent: second.id });
    await editElement(second.id, { title: 'Theirs' });
    computer.timer.pass(SAVE_AFTER_MS);
    expect((await client.event('session.reloaded')).skipped).toEqual([{ label: renameElement }]);
    await client.event('session.saved');
    await expectOneState();
    expect(client.copy?.project.title).toBe('Mine');
    expect(titleIn(client, second.id)).toBe('Theirs');
    expect(titleIn(client, third.id)).toBe('Third');
    expect(titleIn(client, (result as { id: Id }).id)).toBe('New');
  });

  it('take along whoever closes the project at that moment', async () => {
    const { computer, client, rename, editElement } = await begin();
    await rename(root, 'Player');
    await editElement(second.id, { title: 'From outside' });
    await client.close();
    expect(client.arrivals.slice(-3)).toEqual([
      'session.reloaded',
      'session.saved',
      'answer to projects.close',
    ]);
    const text = (await computer.projectFiles(folder))[elements];
    expect(text).toContain('"title":"Player"');
    expect(text).toContain('"title":"From outside"');
  });

  it('refuse a command that was made for the state before', async () => {
    const { host, client, editElement } = await begin();
    await editElement(second.id, { title: 'From outside' });
    await host.checkForChanges();
    const command = { name: 'project.update', input: { title: 'New' } };
    const { sessionId } = client;
    expect(
      await client.refusal('session.execute', { sessionId, command, baseRev: 0 }),
    ).toMatchObject({ code: 'conflict' });
    expect(await client.get('session.execute', { sessionId, command, baseRev: 1 })).toMatchObject({
      rev: 2,
    });
  });

  it('do not end the work if they cannot be read; it goes on when they can', async () => {
    const { computer, host, client, rename, editElement, expectOneState } = await begin();
    const good = (await computer.projectFiles(folder))['project.json'] ?? '';
    await rename(root, 'Player');
    await computer.edit(folder, 'project.json', () => 'nonsense');
    await host.checkForChanges();
    const { error } = await client.event('session.saveFailed');
    expect(error).toEqual({
      code: 'internal',
      message: { key: 'error.open-project.unreadable-file', params: { file: 'project.json' } },
    });
    await rename(third.id, 'Third');
    const { sessionId } = client;
    expect(await client.refusal('session.save', { sessionId })).toEqual(error);
    expect(client.eventsAbout('session.reloaded')).toEqual([]);

    await computer.edit(folder, 'project.json', () => good);
    await editElement(second.id, { title: 'From outside' });
    computer.timer.pass(RETRY_AFTER_MS[1]);
    await client.event('session.saved');
    await expectOneState();
    expect([root, second.id, third.id].map((id) => titleIn(client, id))).toEqual([
      'Player',
      'From outside',
      'Third',
    ]);
  });

  it('count as they are if a failed write has reached them after all', async () => {
    const memory = new MemoryDisk();
    const failing = createFailingDisk(memory);
    const { computer, client, rename, expectOneState } = await begin({
      disk: memory,
      storeDisk: failing.disk,
    });
    await rename(root, 'First');
    await rename(root, 'Player');
    // All files are ready, and only their way to their places fails: the write counts.
    failing.failWith((step) =>
      step === 'rename elements.jsonl.next' ? systemError('EIO') : undefined,
    );
    computer.timer.pass(SAVE_AFTER_MS);
    await client.event('session.saveFailed');
    failing.repair();
    await computer.edit(folder, 'data/notes.jsonl', (text) => `\n${text}`);
    await rename(third.id, 'Third');
    computer.timer.pass(RETRY_AFTER_MS[0]);
    expect(await client.event('session.reloaded')).not.toHaveProperty('skipped');
    await client.event('session.saved');
    await expectOneState();
    expect(titleIn(client, root)).toBe('Player');
    expect(titleIn(client, third.id)).toBe('Third');
  });

  // Many projects one after the other; the limit is there for a test that hangs.
  it(
    'keep every step that concerns something else, whatever the steps are',
    { timeout: 60_000 },
    async () => {
      await fc.assert(
        fc.asyncProperty(fc.array(anyStep, { minLength: 1, maxLength: 12 }), async (steps) => {
          const { computer, client, expectOneState } = await begin();
          const { sessionId } = client;
          for (const step of steps) {
            // Nothing is to be saved yet.
            if (step.way !== 11) await takeStep(client, step);
          }
          const before = client.copy;
          // A file that no command touches. It has nothing to do with the model.
          await computer.edit(folder, 'data/memos.jsonl', () => '{}');
          await client.get('session.save', { sessionId });
          computer.timer.pass(SAVE_AFTER_MS);
          const reloaded = client.eventsAbout('session.reloaded');
          expect(reloaded).toHaveLength(client.eventsAbout('session.changed').length > 0 ? 1 : 0);
          expect(reloaded[0]?.skipped).toBeUndefined();
          await expectOneState();
          expect(client.copy && writeProject(client.copy)).toEqual(before && writeProject(before));
        }),
        { seed: 20261222, numRuns: 25 },
      );
    },
  );
});

describe('unsaved steps', () => {
  const step = (title: string, was: string) => {
    const [before, after] = [was, title].map((each) => ({
      id: root,
      type: 'element',
      title: each,
    }));
    return {
      rev: 1,
      origin: 'user',
      label: { key: title },
      changes: [{ kind: 'object', id: root, before: before ?? null, after: after ?? null }],
    } as const;
  };
  const start = titleOf(sample.object(root) ?? { id: root, type: 'element' }) ?? '';
  const withTitle = (title: string) => {
    const applied = applyChanges(sample, step(title, start).changes, 'forward');
    if (!applied.ok) throw new Error('The title could not be changed.');
    return applied.graph;
  };
  const unsaved = [step('A', start), step('B', 'A'), step('C', 'B')];

  it.each([
    ['none of them is there', sample, 2, 'C', 3, []],
    ['those of the failed write are there', withTitle('B'), 2, 'C', 1, []],
    ['somebody else has changed the same', withTitle('X'), 0, 'X', 0, ['A', 'B', 'C']],
    ['somebody else has done the same', withTitle('A'), 0, 'C', 2, ['A']],
  ] as const)('are applied once: %s', (_, loaded, attempted, title, count, skipped) => {
    const carried = carryOver(loaded, unsaved, attempted);
    expect(carried.graph.object(root)?.title).toBe(title);
    expect(carried.steps).toHaveLength(count);
    expect(carried.skipped.map(({ label }) => label.key)).toEqual(skipped);
  });
});
