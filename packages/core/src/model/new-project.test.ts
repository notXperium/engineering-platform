import { fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { newProject } from './new-project.ts';
import { readProject } from './read-project.ts';
import { writeProject } from './write-project.ts';

const ids = { project: fixedId(1), root: fixedId(2), view: fixedId(3) };
const init = { title: 'Lamp', viewTitle: 'Graph', phases: [{ id: 'a', title: 'A' }], ids };

describe('a new project', () => {
  it('has a root element, a first view and the phases, and can be read without a finding', () => {
    const made = newProject({ ...init, description: 'Shines' }, referenceSchema);
    if (!made.ok) throw new Error(made.field);
    expect(made.graph.project).toEqual({
      formatVersion: 1,
      id: ids.project,
      title: 'Lamp',
      description: 'Shines',
      root: ids.root,
      phases: init.phases,
      counters: { EL: 1 },
    });
    expect(made.graph.objects()).toEqual([
      { id: ids.root, type: 'element', key: 'EL-001', title: 'Lamp' },
      { id: ids.view, type: 'view', title: 'Graph', props: { kind: 'graph' } },
    ]);
    const files = writeProject(made.graph);
    const read = readProject(files, referenceSchema);
    expect(read).toMatchObject({ ok: true, findings: [] });
    expect(read.ok && writeProject(read.graph)).toEqual(files);
  });

  it.each([
    ['title', { title: ' Lamp' }],
    ['viewTitle', { viewTitle: 'two\nlines' }],
    ['phases.0.id', { phases: [{ id: 'Not valid', title: 'A' }] }],
  ])('is not made with a mistake: %s', (field, wrong) => {
    expect(newProject({ ...init, ...wrong }, referenceSchema)).toEqual({ ok: false, field });
  });
});
