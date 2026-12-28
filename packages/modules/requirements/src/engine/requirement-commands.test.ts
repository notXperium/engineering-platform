import { CommandBench, fixedId, loadSampleProject, openProject } from '@platform/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { requirementsEngine } from './index.ts';

let bench: CommandBench;
beforeEach(() => {
  bench = new CommandBench({
    graph: openProject(loadSampleProject()),
    commands: requirementsEngine.commands ?? [],
  });
});

describe('requirement.derive', () => {
  it('creates a requirement and links it with the one it comes from', () => {
    const { result, changeSet } = bench.run('requirement.derive', {
      from: bench.find('REQ-001').id,
      title: 'Draws at most 100 mA',
      props: { kind: 'performance', priority: 'should' },
      description: 'On average.',
    });
    expect(result).toEqual({ id: fixedId(1), key: 'REQ-012' });
    expect(bench.find('REQ-012')).toEqual({
      id: fixedId(1),
      type: 'requirement',
      key: 'REQ-012',
      title: 'Draws at most 100 mA',
      status: 'draft',
      props: { kind: 'performance', priority: 'should' },
      description: 'On average.',
    });
    // The link starts at the new one: it is "derived from" the other.
    const [link, ...others] = bench.graph.linksOf(fixedId(1));
    expect(others).toEqual([]);
    expect(link).toMatchObject({
      type: 'derives-from',
      source: fixedId(1),
      target: bench.find('REQ-001').id,
    });
    expect(changeSet.label).toEqual({ key: 'command.requirement.derive' });
  });

  it('takes an identifier', () => {
    const from = bench.find('REQ-001').id;
    bench.run('requirement.derive', { from, title: 'New', id: fixedId(77) });
    expect(bench.find('REQ-012').id).toBe(fixedId(77));
  });

  it.each([
    ['no title', { from: 'REQ-001' }, 'invalid-input', 'missing', 'title'],
    ['an empty title', { from: 'REQ-001', title: '' }, 'constraint', 'required', 'title'],
    [
      'a priority that does not exist',
      { from: 'REQ-001', title: 'New', props: { priority: 'high' } },
      'constraint',
      'unknown-choice',
      'props.priority',
    ],
    ['from an element', { from: 'EL-001', title: 'New' }, 'constraint', 'forbidden-ends', ''],
  ])('is refused: %s', (_, { from, ...input }, code, issue, path) => {
    const call = { ...input, from: bench.find(from).id };
    const refused = bench.refusal('requirement.derive', call);
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });

  it('is refused: from nowhere', () => {
    const call = { from: fixedId(99), title: 'New' };
    expect(bench.refusal('requirement.derive', call)).toMatchObject({
      code: 'not-found',
      issues: [{ code: 'object', path: 'from' }],
    });
  });
});
