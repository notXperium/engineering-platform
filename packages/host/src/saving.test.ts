// The way of every change to the disk, above all if the disk refuses it
// (06-speicher.md, section 3).

import { createGraph, readProject, writeProject } from '@platform/core/model';
import {
  createFailingDisk,
  loadSampleProject,
  MemoryDisk,
  ProtocolClient,
  sampleWith,
  systemError,
  TestComputer,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { RETRY_AFTER_MS, SAVE_AFTER_MS } from './project-session.ts';

const sample = sampleWith();
const { id: projectId, root } = sample.project;
const folder = `tangara-${projectId.slice(-6)}`;

async function begin() {
  const memory = new MemoryDisk();
  const failing = createFailingDisk(memory);
  const computer = new TestComputer({ disk: memory, storeDisk: failing.disk });
  await computer.addProject({ files: loadSampleProject(), folder });
  const host = createHost(computer.application());
  const client = ProtocolClient.of(host);
  await client.open(projectId);
  failing.repair();
  const { sessionId } = client;
  const rename = (title: string) => client.run('project.update', { title });
  const isSaved = async () => {
    const files = await computer.projectFiles(folder);
    const read = readProject(files, sample.schema);
    const now = writeProject(createGraph(await client.snapshot()));
    return read.ok && JSON.stringify(writeProject(read.graph)) === JSON.stringify(now);
  };
  return { computer, failing, host, client, sessionId, rename, isSaved };
}

const full = { code: 'internal', message: { key: 'error.store.disk-failed' } } as const;

describe('a change', () => {
  it('is written at the latest 250 ms later, together with all the others until then', async () => {
    const { computer, failing, client, rename, isSaved } = await begin();
    await rename('A');
    computer.timer.pass(SAVE_AFTER_MS - 100);
    await rename('B');
    await client.snapshot();
    expect(failing.steps).toEqual([]);
    computer.timer.pass(100);
    expect(await client.event('session.saved')).toEqual({ sessionId: client.sessionId, rev: 2 });
    expect(failing.steps.filter((step) => step.startsWith('rename'))).toEqual([
      'rename pending.json.next',
      'rename project.json.next',
    ]);
    expect(await isSaved()).toBe(true);
    // Nothing waits any more, and nothing is written twice.
    expect(computer.timer.waiting).toEqual([]);
  });

  it('is written 250 ms after it was made, as 06-speicher.md, section 3, demands', async () => {
    const { computer, failing, client, rename } = await begin();
    await rename('A');
    expect(computer.timer.waiting).toEqual([250]);
    computer.timer.pass(249);
    await client.snapshot();
    expect(failing.steps).toEqual([]);
    computer.timer.pass(1);
    expect(await client.event('session.saved')).toMatchObject({ rev: 1 });
  });

  it('that comes while others are written is written after them', async () => {
    const { computer, client, rename, isSaved } = await begin();
    await rename('A');
    computer.timer.pass(SAVE_AFTER_MS);
    await Promise.all([rename('B'), client.event('session.saved')]);
    computer.timer.pass(SAVE_AFTER_MS);
    await client.until(() => client.eventsAbout('session.saved').at(-1)?.rev === 2);
    expect(await isSaved()).toBe(true);
  });

  it('is written before the project is closed', async () => {
    const { client, rename, isSaved, computer } = await begin();
    await rename('A');
    await client.close();
    expect(client.arrivals.slice(-2)).toEqual(['session.saved', 'answer to projects.close']);
    expect(computer.timer.waiting).toEqual([]);
    await client.open(projectId);
    expect(client.copy?.project.title).toBe('A');
    expect(await isSaved()).toBe(true);
  });
});

describe('if the disk refuses', () => {
  it('the work goes on, and the service tries again by itself, less and less often', async () => {
    const { computer, failing, client, sessionId, rename, isSaved } = await begin();
    failing.failWith(() => systemError('ENOSPC'));
    await rename('A');
    computer.timer.pass(SAVE_AFTER_MS);
    expect(await client.event('session.saveFailed')).toEqual({ sessionId, error: full });
    await client.get('session.undo', { sessionId });
    await client.get('session.redo', { sessionId });
    computer.timer.pass(250);
    await client.event('session.saveFailed', 2);
    for (const [index, pause] of [...RETRY_AFTER_MS.slice(1), 30_000].entries()) {
      expect(computer.timer.waiting).toEqual([pause]);
      computer.timer.pass(pause - 1);
      await client.snapshot();
      expect(client.eventsAbout('session.saveFailed')).toHaveLength(index + 2);
      computer.timer.pass(1);
      await client.event('session.saveFailed', index + 3);
    }
    expect(client.eventsAbout('session.saved')).toEqual([]);
    expect(await isSaved()).toBe(false);

    failing.repair();
    computer.timer.pass(30_000);
    expect(await client.event('session.saved')).toEqual({ sessionId, rev: client.rev });
    expect(await isSaved()).toBe(true);
    // From here on as if nothing had been.
    await rename('C');
    failing.failWith(() => systemError('ENOSPC'));
    computer.timer.pass(SAVE_AFTER_MS);
    await client.event('session.saveFailed', 8);
    expect(computer.timer.waiting).toEqual([RETRY_AFTER_MS[0]]);
  });

  it('a new change is tried within 250 ms, however long the service would wait by itself', async () => {
    const { computer, failing, client, rename, isSaved } = await begin();
    failing.failWith(() => systemError('ENOSPC'));
    await rename('A');
    computer.timer.pass(250);
    await client.event('session.saveFailed');
    for (const [index, pause] of RETRY_AFTER_MS.entries()) {
      computer.timer.pass(pause);
      await client.event('session.saveFailed', index + 2);
    }
    expect(computer.timer.waiting).toEqual([30_000]);
    failing.repair();
    await rename('B');
    expect(computer.timer.waiting).toEqual([250]);
    computer.timer.pass(250);
    await client.event('session.saved');
    expect(await isSaved()).toBe(true);
    expect(computer.timer.waiting).toEqual([]);
  });

  it('the short wait before a retry does not get longer by a new change', async () => {
    const { computer, failing, client, rename } = await begin();
    await rename('A');
    computer.timer.pass(200);
    await rename('B');
    expect(computer.timer.waiting).toEqual([50]);
    failing.failWith(() => systemError('ENOSPC'));
    computer.timer.pass(50);
    await client.event('session.saveFailed');
    computer.timer.pass(900);
    await rename('C');
    expect(computer.timer.waiting).toEqual([100]);
  });

  it('"session.save" tries at once and says why it did not work', async () => {
    const { computer, failing, client, sessionId, rename, isSaved } = await begin();
    failing.failWith(() => systemError('ENOSPC'));
    await rename('A');
    expect(await client.refusal('session.save', { sessionId })).toEqual(full);
    expect(client.arrivals.slice(-2)).toEqual(['session.saveFailed', 'answer to session.save']);
    await rename('B');
    failing.repair();
    expect(await client.get('session.save', { sessionId })).toBeNull();
    expect(client.arrivals.slice(-2)).toEqual(['session.saved', 'answer to session.save']);
    expect(client.eventsAbout('session.saved')).toEqual([{ sessionId, rev: 2 }]);
    expect(await isSaved()).toBe(true);
    expect(computer.timer.waiting).toEqual([]);
  });

  it('nothing is lost at whatever step it happens', async () => {
    const { failing: counting, client: first, sessionId, rename: once } = await begin();
    const change = async (client: ProtocolClient) => {
      await client.run('project.update', { title: 'A' });
      await client.run('object.create', { type: 'requirement', title: 'New' });
      await client.run('element.delete', { id: root, children: 'lift' }).catch(() => undefined);
    };
    await change(first);
    await first.get('session.save', { sessionId });
    const count = counting.steps.length;
    expect(count).toBeGreaterThan(8);
    await once('B');
    for (let step = 0; step < count; step++) {
      const { computer, failing, client, rename, isSaved } = await begin();
      // The store tries some steps several times before it gives up.
      failing.failWith((_, number) => (number >= step ? systemError('EIO') : undefined));
      await change(client);
      computer.timer.pass(SAVE_AFTER_MS);
      await client.until(() => client.topics().some((topic) => topic.startsWith('session.save')));
      await rename('C');
      failing.repair();
      computer.timer.pass(RETRY_AFTER_MS[0]);
      await client.until(() => client.eventsAbout('session.saved').at(-1)?.rev === client.rev);
      expect(client.eventsAbout('session.reloaded')).toEqual([]);
      expect(await isSaved()).toBe(true);
      await client.close();
      expect((await client.open(projectId)).project.title).toBe('C');
    }
  }, 60_000);

  it('the project stays open, until the user says that the changes may go', async () => {
    const { computer, failing, client, sessionId, rename } = await begin();
    failing.failWith(() => systemError('ENOSPC'));
    await rename('A');
    expect(await client.refusal('projects.close', { sessionId })).toEqual({
      code: 'conflict',
      message: { key: 'error.conflict.unsaved-changes' },
      issues: [{ path: '', code: 'internal', message: full.message }],
    });
    expect(await client.snapshot()).toMatchObject({ project: { title: 'A' }, undo: { can: true } });
    await client.get('projects.close', { sessionId, discardUnsaved: true });
    expect(computer.timer.waiting).toEqual([]);
    failing.repair();
    expect(await client.open(projectId)).toMatchObject({ project: { title: 'Tangara' } });
  });

  it('"discardUnsaved" discards nothing that can be written', async () => {
    const { client, sessionId, rename } = await begin();
    await rename('A');
    await client.get('projects.close', { sessionId, discardUnsaved: true });
    expect(await client.open(projectId)).toMatchObject({ project: { title: 'A' } });
  });
});

describe('the end of the application', () => {
  it('writes and closes everything', async () => {
    const { computer, host, client, sessionId, rename } = await begin();
    await rename('A');
    expect(await host.closeProjects()).toBe(true);
    expect(await client.refusal('session.snapshot', { sessionId })).toMatchObject({
      code: 'not-found',
    });
    expect((await computer.projectFiles(folder))['project.json']).toContain('"title": "A"');
    // Another application can open it.
    const next = ProtocolClient.of(createHost(computer.application(2)));
    expect(await next.open(projectId)).toMatchObject({ project: { title: 'A' } });
    expect(await createHost(computer.application()).closeProjects()).toBe(true);
  });

  it('does not come if something could not be written: all projects stay open', async () => {
    const { computer, failing, host, client, sessionId, rename } = await begin();
    const phases = [{ id: 'a', title: 'A' }];
    const init = { title: 'Lamp', viewTitle: 'Graph', phases };
    const { projectId: lamp } = await client.get('projects.create', init);
    const other = ProtocolClient.of(host);
    await other.get('projects.open', { projectId: lamp });
    await rename('A');
    failing.failWith(() => systemError('ENOSPC'));
    expect(await host.closeProjects()).toBe(false);
    expect(await client.snapshot()).toMatchObject({ project: { title: 'A' } });
    expect(await client.refusal('projects.remove', { projectId: lamp })).toMatchObject({
      code: 'conflict',
    });
    failing.repair();
    expect(await client.get('session.save', { sessionId })).toBeNull();
    expect(computer.timer.waiting).toEqual([]);
    expect(await host.closeProjects()).toBe(true);
  });
});
