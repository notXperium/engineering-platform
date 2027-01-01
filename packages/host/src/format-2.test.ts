// From format version 1 to 2 (01-datenschema.md, section 9.2): with the files of
// v0.1a as they were, through the modules of the application and its store.

import { migrateFiles, type MigrationStep } from '@platform/core/engine';
import { composeSchema, readProject, writeProject } from '@platform/core/model';
import {
  loadBrokenProject,
  loadMigration,
  ProtocolClient,
  TestComputer,
  type MigratedProject,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { createHost } from './host.ts';
import { moduleEngines, moduleModels } from './modules.ts';

const steps = moduleEngines.flatMap(({ migrations = [] }) => migrations);
const composed = composeSchema(moduleModels);
if (!composed.ok) throw new Error(JSON.stringify(composed.problems));
const { schema } = composed;
const projects: readonly MigratedProject[] = ['sample-project', 'edge-cases'];

describe('a project of version 1', () => {
  it.each(projects)('%s: has the bytes that version 2 wants', (name) => {
    const { before, after } = loadMigration(1, name);
    const result = migrateFiles(before, { steps });
    expect(result).toEqual({ ok: true, files: after, versions: [1, 2] });
    // Nothing but the number is another one, and what comes out is strictly written.
    const changed = Object.keys(after).filter((file) => after[file] !== before[file]);
    expect(changed).toEqual(['project.json']);
    const read = readProject(after, schema);
    if (!read.ok) throw new Error(read.problem.code);
    expect(writeProject(read.graph)).toEqual(after);
  });

  it('goes on to version 3 in the same run, when there is one', () => {
    const { before, after } = loadMigration(1, 'edge-cases');
    const next: MigrationStep = {
      from: 2,
      migrate: ({ 'data/notes.jsonl': notes = '', ...others }) => ({
        ...others,
        'data/memos.jsonl': notes,
      }),
    };
    const result = migrateFiles(before, { steps: [next, ...steps], target: 3 });
    if (!result.ok) throw new Error(result.problem.code);
    expect(result.versions).toEqual([1, 2, 3]);
    expect(result.files['project.json']).toContain('"formatVersion": 3');
    expect(result.files['data/memos.jsonl']).toBe(after['data/notes.jsonl']);
  });

  it.each(projects)('%s: is opened by the application, after a backup', async (name) => {
    const { before, after } = loadMigration(1, name);
    const computer = new TestComputer();
    await computer.addProject({ files: before, folder: 'old' });
    const client = ProtocolClient.of(createHost(computer.application()));
    const [listed] = await client.get('projects.list', null);
    expect(listed).toMatchObject({ formatVersion: 1 });
    expect(listed).not.toHaveProperty('problem');

    const { project } = await client.open(listed?.id ?? '');
    expect(project.formatVersion).toBe(2);
    expect(await computer.projectFiles('old')).toEqual(after);
    const [entry] = await client.get('projects.list', null);
    expect(entry).toMatchObject({ formatVersion: 2 });
    expect(entry?.backups.map(({ reason }) => reason)).toContain('migration');

    // The way back leads to the files of version 1, and from there forward again.
    await client.close();
    const backup = entry?.backups.find(({ reason }) => reason === 'migration');
    const projectId = listed?.id ?? '';
    await client.get('projects.restoreBackup', { projectId, backupId: backup?.id ?? '' });
    expect(await computer.projectFiles('old')).toEqual(before);
    await client.open(projectId);
    expect(await computer.projectFiles('old')).toEqual(after);
  });
});

describe('a project of version 3', () => {
  it('is not opened, and nothing is written', async () => {
    const files = loadBrokenProject('newer-format');
    expect(files['project.json']).toContain('"formatVersion": 3');
    const computer = new TestComputer();
    await computer.addProject({ files, folder: 'new' });
    const client = ProtocolClient.of(createHost(computer.application()));
    const [listed] = await client.get('projects.list', null);
    expect(listed).toMatchObject({ formatVersion: 3, problem: { code: 'newer-format' } });
    const refused = await client.refusal('projects.open', { projectId: listed?.id ?? '' });
    expect(refused?.message.key).toBe('error.open-project.newer-format');
    expect(await computer.projectFiles('new')).toEqual(files);
  });
});
