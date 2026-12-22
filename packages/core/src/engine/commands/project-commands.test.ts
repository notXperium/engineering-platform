import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { at, Bench, benchProject } from '../test-bench.ts';

function createBench(): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(benchProject(referenceSchema), ports);
}

describe('project.update', () => {
  it('changes name and description of the project, and nothing else', () => {
    const bench = createBench();
    const { project } = bench.graph;
    const named = bench.run('project.update', { title: 'Tangara' });
    expect(named.changeSet?.label).toEqual({ key: 'command.project.rename' });
    const described = bench.run('project.update', { title: 'Tangara 2', description: 'A player.' });
    expect(described.changeSet?.label).toEqual({ key: 'command.project.update' });
    expect(bench.graph.project).toEqual({
      ...project,
      title: 'Tangara 2',
      description: 'A player.',
    });
    // The device keeps its own name.
    expect(bench.graph.object(at.device)?.title).toBe('Device');
    bench.run('project.update', { description: '' });
    expect(bench.graph.project).not.toHaveProperty('description');
  });

  it.each([
    ['empty name', { title: '' }, 'constraint', 'required', 'title'],
    ['name of two lines', { title: 'a\nb' }, 'constraint', 'wrong-form', 'title'],
    ['name of another type', { title: 5 }, 'invalid-input', 'wrong-type', 'title'],
    ['unknown field', { root: at.board }, 'invalid-input', 'unknown-field', 'root'],
    ['no object', 'Tangara', 'invalid-input', 'wrong-type', ''],
    ['nothing', undefined, 'invalid-input', 'not-json', ''],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const error = createBench().refusal('project.update', input);
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
    expect(error.issues?.[0]).not.toHaveProperty('objectId');
  });
});

describe('project.setModules', () => {
  it('replaces the list that is given, keeps the other one and all data', () => {
    const bench = createBench();
    const objects = bench.graph.objects();
    const { changeSet } = bench.run('project.setModules', { enabled: ['firmware', 'ee', 'ee'] });
    expect(bench.graph.project.modules).toEqual({
      enabled: ['ee', 'firmware'],
      hidden: ['requirements'],
    });
    expect(changeSet?.label).toEqual({ key: 'command.project.set-modules' });
    bench.run('project.setModules', { hidden: [] });
    expect(bench.graph.project.modules).toEqual({ enabled: ['ee', 'firmware'] });
    expect(bench.graph.objects()).toBe(objects);
  });

  it.each([
    ['no list', { hidden: 'planning' }, 'wrong-type', 'hidden'],
    ['no names', { enabled: [1] }, 'wrong-type', 'enabled.0'],
    ['unknown field', { shown: [] }, 'unknown-field', 'shown'],
  ])('is refused: %s', (_, input, issue, path) => {
    const error = createBench().refusal('project.setModules', input);
    expect(error).toMatchObject({ code: 'invalid-input', issues: [{ code: issue, path }] });
  });

  it('is refused with a name of two lines', () => {
    expect(createBench().refusal('project.setModules', { hidden: ['a\nb'] })).toMatchObject({
      code: 'constraint',
      issues: [{ code: 'wrong-form', path: 'modules.hidden.0' }],
    });
  });
});
