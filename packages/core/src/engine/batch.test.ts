import { createFixedClock, createFixedIds, fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { z } from '../model/index.ts';
import { idInput } from './command-input.ts';
import { defineCommand } from './command.ts';
import { createLink, createObject } from './objects.ts';
import { nodesOf } from './positions.ts';
import { at, Bench, benchId, benchProject } from './test-bench.ts';

/** Stands for the command of a module: one object with links to any number of others. */
const createProbe = defineCommand({
  name: 'probe.create',
  module: 'probe',
  input: z.strictObject({
    title: z.string(),
    about: z.array(idInput),
    main: z.union([idInput, z.null()]),
  }),
  run(tx, { title, about, main }) {
    const { id } = createObject(tx, { type: 'note', title });
    for (const target of main === null ? about : [...about, main]) {
      createLink(tx, { type: 'concerns', source: id, target });
    }
    return { id };
  },
  label: () => ({ key: 'probe' }),
});

function createBench(): Bench {
  const ports = { clock: createFixedClock(), ids: createFixedIds() };
  return new Bench(benchProject(referenceSchema), ports, [createProbe]);
}

const element = (id: string, title = 'New'): object => ({
  name: 'object.create',
  input: { id, type: 'element', title },
});
const link = (type: string, source: string, target: string): object => ({
  name: 'link.create',
  input: { type, source, target },
});

describe('batch', () => {
  it('creates an object and links it in the same step', () => {
    const bench = createBench();
    const { result, changeSet } = bench.run('batch', {
      commands: [
        { name: 'object.create', input: { id: '$new:a', type: 'requirement', title: 'Runs' } },
        link('satisfies', at.sensor, '$new:a'),
      ],
    });
    expect(result).toEqual({
      results: [{ id: fixedId(1), key: 'REQ-003' }, { id: fixedId(2) }],
      ids: { a: fixedId(1) },
    });
    expect(bench.graph.object(fixedId(1))?.title).toBe('Runs');
    expect(bench.graph.link(fixedId(2))).toMatchObject({ source: at.sensor, target: fixedId(1) });
    // One step: one revision, one undo.
    expect(changeSet?.rev).toBe(1);
    expect(bench.state.undoStack).toHaveLength(1);
    bench.undo();
    expect(bench.graph.object(fixedId(1))).toBeUndefined();
    expect(bench.graph.link(fixedId(2))).toBeUndefined();
  });

  it('replaces a name by the same identifier wherever an identifier is expected', () => {
    const bench = createBench();
    const { result } = bench.run('batch', {
      commands: [
        // In every kind of place: the identifier of a record, the end of a link, a list,
        // the value and the name of a property.
        element('$new:part'),
        { name: 'object.create', input: { id: '$new:red', type: 'variant', title: 'Red' } },
        link('contains', at.board, '$new:part'),
        {
          name: 'object.create',
          input: {
            id: '$new:view',
            type: 'view',
            title: 'Part',
            variants: ['$new:red'],
            props: { kind: 'graph', scope: '$new:part', nodes: { '$new:part': { x: 1, y: 2 } } },
          },
        },
        {
          name: 'object.update',
          input: {
            id: '$new:view',
            patch: { props: { nodes: { '$new:part': { x: 5 }, [at.board]: { x: 0, y: 0 } } } },
          },
        },
        {
          name: 'view.setNodes',
          input: { view: at.graphView, nodes: { '$new:part': { x: 3, y: 4 }, [at.chip]: null } },
        },
        {
          name: 'link.create',
          input: {
            id: '$new:link',
            type: 'realizes',
            source: '$new:part',
            target: at.measure,
            variants: [at.green, '$new:red'],
          },
        },
        { name: 'link.update', input: { id: '$new:link', patch: { variants: ['$new:red'] } } },
        { name: 'probe.create', input: { title: 'N', about: ['$new:part'], main: '$new:red' } },
      ],
    });
    const { ids } = result as { ids: Record<string, string> };
    const { part = '', red = '', view = '', link: realizes = '' } = ids;
    expect(Object.keys(ids)).toEqual(['part', 'red', 'view', 'link']);
    expect(bench.graph.object(view)).toMatchObject({
      variants: [red],
      props: {
        scope: part,
        // Merged with the position from the command before.
        nodes: { [part]: { x: 5, y: 2 }, [at.board]: { x: 0, y: 0 } },
      },
    });
    expect(bench.graph.linksOf(part).map(({ type }) => type)).toEqual([
      'contains',
      'realizes',
      'concerns',
    ]);
    expect(bench.graph.link(realizes)).toMatchObject({ source: part, variants: [red] });
    const shown = bench.graph.object(at.graphView);
    expect(shown && nodesOf(shown)[part]).toEqual({ x: 3, y: 4 });
    expect(JSON.stringify(bench.files())).not.toContain('$new:');
  });

  it('leaves texts alone, even if they read like a placeholder', () => {
    const bench = createBench();
    const { result } = bench.run('batch', {
      commands: [
        {
          name: 'object.create',
          input: {
            id: '$new:a',
            type: 'requirement',
            title: '$new:a',
            description: '$new:a',
            props: { rationale: '$new:a' },
          },
        },
        {
          name: 'object.update',
          input: {
            id: at.board,
            patch: { props: { legacy: ['$new:a', { '$new:a': '$new:a' }] } },
          },
        },
      ],
    });
    const { ids } = result as { ids: Record<string, string> };
    expect(bench.graph.object(ids['a'] ?? '')).toMatchObject({
      title: '$new:a',
      description: '$new:a',
      props: { rationale: '$new:a' },
    });
    // The schema knows nothing about this field, so nobody can say what it holds.
    expect(bench.graph.object(at.board)).toMatchObject({
      props: { legacy: ['$new:a', { '$new:a': '$new:a' }] },
    });
  });

  it('checks the result once, at the end', () => {
    const bench = createBench();
    // In between, the chip has two parents.
    bench.run('batch', {
      commands: [
        link('contains', at.housing, at.chip),
        { name: 'link.delete', input: { ids: [at.boardHoldsChip] } },
      ],
    });
    expect(bench.graph.neighbors(at.chip, { type: 'contains', direction: 'in' })).toMatchObject([
      { id: at.housing },
    ]);
  });

  it('does nothing without commands', () => {
    const { result, changeSet } = createBench().run('batch', { commands: [] });
    expect(result).toEqual({ results: [], ids: {} });
    expect(changeSet).toBeUndefined();
  });

  it('is named by whoever sends it, otherwise after the number of commands', () => {
    const bench = createBench();
    const label = { key: 'command.edit-many', params: { count: 3, type: 'element' } };
    const named = bench.run('batch', { commands: [element(benchId(900))], label });
    expect(named.changeSet?.label).toEqual(label);
    const unnamed = bench.run('batch', { commands: [element(benchId(901))] });
    expect(unnamed.changeSet?.label).toEqual({ key: 'command.batch', params: { count: 1 } });
    expect(unnamed.changeSet?.command).toEqual({
      name: 'batch',
      input: { commands: [element(benchId(901))] },
    });
  });

  it.each([
    [
      'a command that is refused after others succeeded',
      [
        element('$new:a'),
        link('contains', at.board, '$new:a'),
        link('contains', at.board, at.board),
      ],
      'constraint',
      'same-ends',
      '',
    ],
    [
      'an unknown object',
      [element('$new:a'), { name: 'object.delete', input: { ids: [benchId(999)] } }],
      'not-found',
      'object',
      'ids',
    ],
    [
      'a name that nothing was created for',
      [link('contains', at.board, '$new:a')],
      'not-found',
      'object',
      'target',
    ],
    [
      'the same name created twice',
      [element('$new:a'), element('$new:a')],
      'constraint',
      'id-taken',
      'id',
    ],
    [
      'a wrong input',
      [element('$new:a'), element('$new:b', '')],
      'constraint',
      'required',
      'title',
    ],
    [
      'an input of another form',
      [element('$new:a'), { name: 'object.create', input: { type: 'element' } }],
      'invalid-input',
      'missing',
      'commands.1.input.title',
    ],
    ['no input', [{ name: 'object.create' }], 'invalid-input', 'missing', 'commands.0.input'],
    [
      'an unknown command',
      [{ name: 'object.paint', input: {} }],
      'invalid-input',
      'unknown-command',
      '',
    ],
    [
      'a batch inside',
      [{ name: 'batch', input: { commands: [] } }],
      'invalid-input',
      'nested-batch',
      'commands.0',
    ],
    [
      'a placeholder without a name',
      [element('$new:')],
      'invalid-input',
      'invalid-id',
      'commands.0.input.id',
    ],
    ['no list', element('$new:a'), 'invalid-input', 'wrong-type', 'commands'],
  ])('is refused as a whole: %s', (_, commands, code, issue, path) => {
    const bench = createBench();
    const { state } = bench;
    const error = bench.refusal('batch', { commands });
    expect(error).toMatchObject({ code, issues: [{ code: issue, path }] });
    expect(bench.state).toBe(state);
  });
});

describe('a placeholder outside of a batch', () => {
  it('is no identifier', () => {
    const bench = createBench();
    const created = bench.refusal('object.create', { id: '$new:a', type: 'element', title: 'X' });
    expect(created.issues?.[0]).toMatchObject({ code: 'invalid-id', path: 'id' });
    const props = { kind: 'graph', scope: '$new:a' };
    const viewed = bench.refusal('object.create', { type: 'view', title: 'X', props });
    expect(viewed.issues?.[0]).toMatchObject({ code: 'wrong-form', path: 'props.scope' });
  });
});
