import { createFixedClock, createFixedIds, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import type { Graph } from '../../model/index.ts';
import { at, Bench, benchProject } from '../test-bench.ts';

function createBench(graph: Graph = benchProject(referenceSchema)): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(graph, ports);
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

  it.each([
    [
      'hiding an unknown module',
      { hidden: ['planning', 'plans'] },
      'unknown-module',
      'hidden.1',
      'plans',
    ],
    ['enabling an unknown module', { enabled: ['ee', 'e'] }, 'unknown-module', 'enabled.1', 'e'],
    ['a name of two lines', { hidden: ['a\nb'] }, 'unknown-module', 'hidden.0', 'a\nb'],
    ['hiding the kernel', { hidden: ['kernel'] }, 'module-not-hideable', 'hidden.0', 'kernel'],
    [
      'hiding a module that is always there',
      { enabled: ['ee'], hidden: ['architecture'] },
      'module-not-hideable',
      'hidden.0',
      'architecture',
    ],
  ])('is refused: %s', (_, input, issue, path, module) => {
    const { project } = createBench().graph;
    const bench = createBench();
    expect(bench.refusal('project.setModules', input)).toMatchObject({
      code: 'constraint',
      issues: [
        {
          code: issue,
          path,
          message: { key: `error.constraint.${issue}`, params: { field: path, module } },
        },
      ],
    });
    expect(bench.graph.project).toEqual(project);
  });

  it('names every module that does not fit', () => {
    const input = { hidden: ['kernel', 'planning', 'plans'], enabled: ['e'] };
    const { issues } = createBench().refusal('project.setModules', input);
    expect(issues?.map(({ path }) => path)).toEqual(['hidden.0', 'hidden.2', 'enabled.0']);
  });

  it('may leave a module in its list that this application does not know', () => {
    const { graph } = createBench();
    // Written by hand, or by an application that had more modules.
    const modules = { hidden: ['robotics', 'architecture'], enabled: ['wiring'] };
    const bench = createBench(graph.with({ project: { ...graph.project, modules } }));
    bench.run('project.setModules', { hidden: ['robotics', 'architecture', 'planning'] });
    bench.run('project.setModules', { enabled: ['wiring', 'ee'] });
    expect(bench.graph.project.modules).toEqual({
      enabled: ['ee', 'wiring'],
      hidden: ['architecture', 'planning', 'robotics'],
    });
    // Once out, it does not come back.
    bench.run('project.setModules', { hidden: [] });
    expect(bench.refusal('project.setModules', { hidden: ['robotics'] }).code).toBe('constraint');
  });
});
