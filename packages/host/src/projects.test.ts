// What the shared tests cannot see: which folder goes into the trash, what the
// file manager gets, and what stays on the disk.

import {
  loadBrokenProject,
  loadSampleProject,
  ProtocolClient,
  sampleWith,
  TestComputer,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';

const { id: projectId } = sampleWith().project;
const folder = `tangara-${projectId.slice(-6)}`;
const refusedBySystem = Object.assign(new Error('/home/somebody/x'), { code: 'EPERM' });

async function begin() {
  const computer = new TestComputer();
  await computer.addProject({ files: loadSampleProject(), folder });
  return { computer, client: ProtocolClient.of(createHost(computer.application())) };
}

describe('a project that is removed', () => {
  it('only disappears from the list, also after a new start', async () => {
    const { computer, client } = await begin();
    const before = await computer.projectFiles(folder);
    await client.get('projects.remove', { projectId });
    expect(computer.trashed).toEqual([]);
    expect(await computer.projectFiles(folder)).toEqual(before);
    const next = ProtocolClient.of(createHost(computer.application()));
    expect(await next.get('projects.list', null)).toEqual([]);
  });

  it('goes into the trash with its whole folder if the files are to go as well', async () => {
    const { computer, client } = await begin();
    await client.get('projects.remove', { projectId, deleteFiles: true });
    expect(computer.trashed).toEqual([folder]);
    expect(await computer.projectFolders()).toEqual([]);
  });

  it('stays as it was if the system does not take its folder', async () => {
    const { computer, client } = await begin();
    const before = await computer.projectFiles(folder);
    computer.systemFailure = refusedBySystem;
    expect(await client.refusal('projects.remove', { projectId, deleteFiles: true })).toEqual({
      code: 'internal',
      message: { key: 'error.internal.trash-failed' },
    });
    expect(await computer.projectFiles(folder)).toEqual(before);
    expect(await client.get('projects.list', null)).toHaveLength(1);
    expect(computer.log.join()).toContain('"code":"EPERM"');
    expect(computer.log.join()).not.toContain('somebody');
  });
});

describe('a project that is shown in the file manager', () => {
  it('is named by its folder, and a file by the folder and its own place', async () => {
    const { computer, client } = await begin();
    await computer.edit(folder, 'data/gadgets.jsonl', () => '{}');
    const reveal = (file?: string) =>
      client.ask('projects.reveal', { projectId, ...(file !== undefined && { file }) });
    for (const file of [undefined, 'project.json', 'links.jsonl', 'gadgets.jsonl']) {
      expect(await reveal(file)).toEqual({ ok: true, result: null });
    }
    const shown = ['', '.platform/project.json', '.platform/data/links.jsonl'];
    expect(computer.revealed).toEqual(
      [...shown, '.platform/data/gadgets.jsonl'].map((place) => `${folder}/${place}`),
    );
    // Names that are allowed in a message, but are the name of no file.
    for (const file of ['%2e%2e', 'data', 'local', 'state.json', 'Links.jsonl']) {
      expect(await reveal(file)).toMatchObject({ ok: false, error: { code: 'not-found' } });
    }
    expect(computer.revealed).toHaveLength(4);
  });

  it('can be one that cannot be opened', async () => {
    const { computer, client } = await begin();
    await computer.addProject({ files: loadBrokenProject('project-not-json'), folder: 'lamp' });
    await client.get('projects.reveal', { projectId: 'lamp', file: 'project.json' });
    expect(computer.revealed).toEqual(['lamp/.platform/project.json']);
  });

  it('is not shown if the system does not do it', async () => {
    const { computer, client } = await begin();
    computer.systemFailure = refusedBySystem;
    expect(await client.refusal('projects.reveal', { projectId })).toEqual({
      code: 'internal',
      message: { key: 'error.internal.reveal-failed' },
    });
  });
});

describe('a project that is opened', () => {
  it('is one session, also if two windows ask at the same time', async () => {
    const { computer } = await begin();
    const host = createHost(computer.application());
    const [one, other] = [ProtocolClient.of(host), ProtocolClient.of(host)];
    await Promise.all([one.open(projectId), other.open(projectId)]);
    expect(one.sessionId).toBe(other.sessionId);
  });

  it('is refused if another application has it open', async () => {
    const { computer, client } = await begin();
    await client.open(projectId);
    // On a disk in memory all applications have the number that the test gives them.
    const other = ProtocolClient.of(createHost(computer.application()));
    expect(await other.refusal('projects.open', { projectId })).toEqual({
      code: 'conflict',
      message: { key: 'error.store.project-in-use' },
    });
  });

  it('changes no file by being opened, also with a damaged root element', async () => {
    const { computer, client } = await begin();
    const files = loadBrokenProject('root-line-damaged');
    await computer.addProject({ files, folder: 'broken' });
    const entry = (await client.get('projects.list', null)).find(({ id }) => id !== projectId);
    await client.open(entry?.id ?? '');
    const { sessionId } = client;
    await client.get('session.save', { sessionId });
    expect(await computer.projectFiles('broken')).toEqual(files);
    // The replacement is written with whatever comes first, and then it is there for good.
    await client.run('note.create', { text: 'New' });
    await client.close();
    const { objects, project } = await client.open(entry?.id ?? '');
    expect(objects.filter(({ id }) => id === project.root)).toHaveLength(1);
    const findings = await client.get('session.findings', { sessionId: client.sessionId });
    expect(findings.map(({ message }) => message.key)).not.toContain('finding.root-replaced');
  });
});
