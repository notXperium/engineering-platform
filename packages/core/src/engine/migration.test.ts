// The migrations here are samples. They exist only in this test.

import { loadMigration, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { FORMAT_VERSION, readProject, type ProjectFiles } from '../model/index.ts';
import { migrateFiles, type MigrationStep } from './index.ts';

const requirements = 'data/requirements.jsonl';

/** Imagined version 2: "priority" is called "weight" and has numbers. */
const priorityToWeight: MigrationStep = {
  from: 1,
  migrate: (files) => ({
    ...files,
    [requirements]: (files[requirements] ?? '')
      .replaceAll('"priority":"must"', '"weight":3')
      .replaceAll('"priority":"should"', '"weight":2')
      .replaceAll('"priority":"could"', '"weight":1'),
  }),
};

/** Imagined version 3: requirements stand in a file with another name. */
const renamedFile: MigrationStep = {
  from: 2,
  migrate: ({ [requirements]: content = '', ...others }) => ({
    ...others,
    'data/needs.jsonl': content.replaceAll('"type":"requirement"', '"type":"need"'),
  }),
};

function frozen(files: ProjectFiles): ProjectFiles {
  return Object.freeze({ ...files });
}

describe('migrateFiles', () => {
  const before = frozen(loadMigration(1, 'edge-cases').before);

  it('turns files of version 1 into files of version 2', () => {
    const result = migrateFiles(before, { steps: [priorityToWeight], target: 2 });
    expect(result).toEqual({
      ok: true,
      versions: [1, 2],
      files: {
        ...before,
        'project.json': before['project.json']?.replace('"formatVersion": 1', '"formatVersion": 2'),
        [requirements]: before[requirements]?.replace('"priority":"must"', '"weight":3'),
      },
    });
    expect(before[requirements]).toContain('"priority":"must"');
  });

  it('chains two steps, in the order of the versions', () => {
    const steps = [renamedFile, priorityToWeight];
    const result = migrateFiles(before, { steps, target: 3 });
    if (!result.ok) throw new Error(result.problem.code);
    expect(result.versions).toEqual([1, 2, 3]);
    expect(result.files).not.toHaveProperty([requirements]);
    expect(result.files['data/needs.jsonl']).toContain('"type":"need","key":"REQ-001"');
    expect(result.files['data/needs.jsonl']).toContain('"weight":3');
    expect(result.files['project.json']).toContain('"formatVersion": 3');
    // The same as one step after the other.
    const first = migrateFiles(before, { steps, target: 2 });
    if (!first.ok) throw new Error(first.problem.code);
    expect(migrateFiles(first.files, { steps, target: 3 })).toMatchObject({ files: result.files });
  });

  it('runs the steps of several modules for the same version, each once', () => {
    const calls: string[] = [];
    const step = (name: string, from: number): MigrationStep => ({
      from,
      migrate: (files) => {
        calls.push(name);
        return files;
      },
    });
    const steps = [step('a1', 1), step('b2', 2), step('b1', 1), step('a2', 2)];
    expect(migrateFiles(before, { steps, target: 3 }).ok).toBe(true);
    expect(calls).toEqual(['a1', 'b1', 'b2', 'a2']);
  });

  it('leaves files of the present version as they are', () => {
    const files = loadSampleProject();
    expect(migrateFiles(files, { steps: [priorityToWeight] })).toEqual({
      ok: true,
      files,
      versions: [FORMAT_VERSION],
    });
    expect(readProject(files, referenceSchema).ok).toBe(true);
  });

  it('changes nothing in project.json but the number', () => {
    const project =
      '\uFEFF{ "title" : "formatVersion", "x": {"formatVersion": 1, "y": [1]},\r\n' +
      '"format\\u0056ersion" :1 ,"9":1,"10":1 }';
    const files = { ...before, 'project.json': project };
    const result = migrateFiles(files, { steps: [priorityToWeight], target: 2 });
    expect(result.ok && result.files['project.json']).toBe(project.replace(' :1 ', ' :2 '));
  });

  it.each([
    ['a newer project', '"formatVersion": 9', [priorityToWeight], { code: 'newer-format' }],
    ['no version', '"formatVersion": "1"', [priorityToWeight], { code: 'invalid-project' }],
    [
      'a gap in the steps',
      '"formatVersion": 1',
      [renamedFile],
      { code: 'missing-step', version: 1 },
    ],
    [
      'a missing last step',
      '"formatVersion": 1',
      [priorityToWeight],
      { code: 'missing-step', version: 2 },
    ],
  ])('refuses %s', (_name, version, steps, problem) => {
    const project = before['project.json']?.replace('"formatVersion": 1', version) ?? '';
    const result = migrateFiles({ ...before, 'project.json': project }, { steps, target: 3 });
    expect(result).toMatchObject({ ok: false, problem });
  });

  it('gives a step that fails as a value, without half migrated files', () => {
    const broken = (migrate: MigrationStep['migrate']) =>
      migrateFiles(before, { steps: [priorityToWeight, { from: 2, migrate }], target: 3 });
    const cause = new Error('broken');
    expect(
      broken(() => {
        throw cause;
      }),
    ).toEqual({ ok: false, problem: { code: 'failed-step', version: 2, cause } });
    expect(broken(() => ({}))).toMatchObject({ problem: { code: 'failed-step', version: 2 } });
    expect(broken((files) => ({ ...files, 'project.json': '{}' }))).toMatchObject({
      problem: { code: 'failed-step', version: 2 },
    });
    // A step may not change what it was given.
    expect(broken((files) => Object.assign(files, { 'data/x.jsonl': '' }))).toMatchObject({
      problem: { code: 'failed-step', version: 2 },
    });
  });
});
