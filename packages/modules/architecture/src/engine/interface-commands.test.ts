import { kernelCommands } from '@platform/core/engine';
import type { Id } from '@platform/core/model';
import { CommandBench, fixedId, loadSampleProject, openProject } from '@platform/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { architectureEngine } from './index.ts';

let bench: CommandBench;
beforeEach(() => {
  bench = new CommandBench({
    graph: openProject(loadSampleProject()),
    commands: [...kernelCommands, ...(architectureEngine.commands ?? [])],
  });
});

const id = (name: string): Id => bench.find(name).id;

describe('interface.connect', () => {
  it('creates an interface with an end at each element', () => {
    const { result, changeSet } = bench.run('interface.connect', {
      from: id('EL-012'),
      to: id('EL-015'),
      title: 'Button lines',
      kind: 'electrical',
      spec: '2 wires',
    });
    expect(result).toEqual({ id: fixedId(1), key: 'IF-014' });
    expect(bench.find('IF-014')).toMatchObject({
      title: 'Button lines',
      props: { kind: 'electrical', spec: '2 wires' },
    });
    const ends = bench.graph.linksOf(fixedId(1), { type: 'connects', direction: 'out' });
    expect(ends.map(({ target }) => target)).toEqual([id('EL-012'), id('EL-015')]);
    expect(changeSet.label).toEqual({ key: 'command.interface.connect' });
  });

  it('needs neither kind nor spec, and takes an identifier', () => {
    const input = { from: id('EL-012'), to: id('EL-015'), title: 'New', id: fixedId(77) };
    bench.run('interface.connect', input);
    expect(bench.find('IF-014')).toEqual({
      id: fixedId(77),
      type: 'interface',
      key: 'IF-014',
      title: 'New',
    });
  });

  it.each([
    // The core invents no texts (04-code-aufbau.md, section 7).
    ['no title', { title: undefined }, 'invalid-input', 'missing', 'title'],
    ['an empty title', { title: '' }, 'constraint', 'required', 'title'],
    ['the same element twice', { to: 'EL-012' }, 'constraint', 'same-ends', 'to'],
    ['from a function', { from: 'FN-001' }, 'constraint', 'not-an-element', 'from'],
    ['to a function', { to: 'FN-001' }, 'constraint', 'not-an-element', 'to'],
    ['from nowhere', { from: fixedId(99) }, 'not-found', 'object', 'from'],
    ['to nowhere', { to: fixedId(99) }, 'not-found', 'object', 'to'],
    ['an unknown kind', { kind: 'magic' }, 'constraint', 'unknown-choice', 'props.kind'],
    ['a long spec', { spec: 'x'.repeat(121) }, 'constraint', 'too-long', 'props.spec'],
  ])('is refused: %s', (_, change, code, issue, path) => {
    const input = { from: 'EL-012', to: 'EL-015', title: 'New', ...change };
    const known = (name: string): Id => (/^[A-Z]+-\d+$/.test(name) ? id(name) : name);
    const call = { ...input, from: known(input.from), to: known(input.to) };
    const refused = bench.refusal('interface.connect', call);
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});
