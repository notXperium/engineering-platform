import { kernelCommands } from '@platform/core/engine';
import { propsOf, type Id, type JsonValue } from '@platform/core/model';
import { CommandBench, fixedId, loadSampleProject, openProject } from '@platform/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { architectureEngine } from './index.ts';

// The sample project: the device EL-001 holds the mainboard EL-002 with ten
// parts, the faceplate EL-013 with two, the enclosure EL-018 with two, and more.
let bench: CommandBench;
beforeEach(() => {
  bench = new CommandBench({
    graph: openProject(loadSampleProject()),
    commands: [...kernelCommands, ...(architectureEngine.commands ?? [])],
  });
});

const id = (name: string): Id => bench.find(name).id;

const parentOf = (name: string): JsonValue | undefined => {
  const [link] = bench.graph.linksOf(id(name), { type: 'contains', direction: 'in' });
  return link && bench.graph.object(link.source)?.key;
};

/** Where the object stands in a graph view. */
const positionOf = (name: string, view = 'System graph'): JsonValue | undefined => {
  const nodes = propsOf(bench.find(view))['nodes'] as Readonly<Record<Id, JsonValue>> | undefined;
  return nodes?.[id(name)];
};

/** A second graph view with these positions. */
function addView(title: string, names: readonly string[]): void {
  const nodes = Object.fromEntries(names.map((name, index) => [id(name), { x: index, y: 7 }]));
  bench.run('object.create', { type: 'view', title, props: { kind: 'graph', nodes } });
}

const newId = fixedId(1);

describe('element.create', () => {
  it('creates an element inside another one, with a position', () => {
    const { result, changeSet } = bench.run('element.create', {
      title: 'Shield',
      parent: id('EL-002'),
      props: { label: 'Component', quantity: 2 },
      description: 'Over the radio.',
      variants: [id('3-pin battery')],
      position: { view: id('System graph'), x: 10, y: -20 },
    });
    expect(result).toEqual({ id: newId, key: 'EL-023' });
    expect(bench.find('EL-023')).toEqual({
      id: newId,
      type: 'element',
      key: 'EL-023',
      title: 'Shield',
      variants: [id('3-pin battery')],
      props: { label: 'Component', quantity: 2 },
      description: 'Over the radio.',
    });
    expect(parentOf('EL-023')).toBe('EL-002');
    expect(positionOf('EL-023')).toEqual({ x: 10, y: -20 });
    expect(changeSet.label).toEqual({ key: 'command.element.create' });
  });

  it('without a parent, the element is not placed', () => {
    bench.run('element.create', { title: 'Loose', id: fixedId(77) });
    expect(id('EL-023')).toBe(fixedId(77));
    expect(bench.graph.linksOf(fixedId(77))).toEqual([]);
  });

  it.each([
    ['no title', () => ({}), 'invalid-input', 'missing', 'title'],
    ['an empty title', () => ({ title: '' }), 'constraint', 'required', 'title'],
    [
      'an unknown parent',
      () => ({ title: 'A', parent: fixedId(99) }),
      'not-found',
      'object',
      'parent',
    ],
    [
      'a parent that is no element',
      () => ({ title: 'A', parent: id('FN-001') }),
      'constraint',
      'not-an-element',
      'parent',
    ],
    [
      'an identifier in use',
      () => ({ title: 'A', id: id('EL-002') }),
      'constraint',
      'id-taken',
      'id',
    ],
    [
      'a property that does not fit',
      () => ({ title: 'A', props: { quantity: 0 } }),
      'constraint',
      'too-small',
      'props.quantity',
    ],
    [
      'an unknown view',
      () => ({ title: 'A', position: { view: fixedId(99), x: 0, y: 0 } }),
      'not-found',
      'object',
      'position.view',
    ],
    [
      'a view that is a table',
      () => ({ title: 'A', position: { view: id('Requirements by priority'), x: 0, y: 0 } }),
      'constraint',
      'no-graph-view',
      'position.view',
    ],
    [
      'a position between two points',
      () => ({ title: 'A', position: { view: id('System graph'), x: 0.5, y: 0 } }),
      'invalid-input',
      'wrong-type',
      'position.x',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    expect(bench.refusal('element.create', input())).toMatchObject({
      code,
      issues: [{ code: issue, path }],
    });
  });
});

describe('element.move', () => {
  it('keeps the link and changes only its source', () => {
    const [before] = bench.graph.linksOf(id('EL-003'), { type: 'contains', direction: 'in' });
    const { changeSet } = bench.run('element.move', { id: id('EL-003'), parent: id('EL-013') });
    const [after] = bench.graph.linksOf(id('EL-003'), { type: 'contains', direction: 'in' });
    expect(after).toEqual({ ...before, source: id('EL-013') });
    expect(changeSet.label).toEqual({ key: 'command.element.move' });
  });

  it('drops the old position in every graph view', () => {
    addView('Second', ['EL-003', 'EL-004']);
    bench.run('element.move', { id: id('EL-003'), parent: id('EL-013') });
    expect(positionOf('EL-003')).toBeUndefined();
    expect(positionOf('EL-003', 'Second')).toBeUndefined();
    // Its neighbour stays where it was.
    expect(positionOf('EL-004')).toEqual({ x: 20, y: 140 });
    expect(positionOf('EL-004', 'Second')).toEqual({ x: 1, y: 7 });
  });

  it('sets the new position in one view', () => {
    addView('Second', ['EL-003']);
    const position = { view: id('System graph'), x: 5, y: 6 };
    bench.run('element.move', { id: id('EL-003'), parent: id('EL-013'), position });
    expect(positionOf('EL-003')).toEqual({ x: 5, y: 6 });
    expect(positionOf('EL-003', 'Second')).toBeUndefined();
  });

  it('drops the position of a bus whose innermost box is another one now', () => {
    // The touchwheel controller is the only end of the I2C bus outside the mainboard.
    expect(positionOf('IF-001')).toBeDefined();
    bench.run('element.move', { id: id('EL-003'), parent: id('EL-013') });
    expect(positionOf('IF-001')).toBeDefined();
    bench.run('element.move', { id: id('EL-003'), parent: id('EL-002') });
    bench.run('element.move', { id: id('EL-015'), parent: id('EL-002') });
    expect(positionOf('IF-001')).toBeUndefined();
  });

  it('takes an element out of the structure and puts it back in', () => {
    bench.run('element.move', { id: id('EL-013'), parent: null });
    expect(parentOf('EL-013')).toBeUndefined();
    expect(positionOf('EL-013')).toBeUndefined();
    expect(parentOf('EL-014')).toBe('EL-013');
    bench.run('element.move', { id: id('EL-013'), parent: id('EL-018') });
    expect(parentOf('EL-013')).toBe('EL-018');
  });

  it('does nothing if the element is there already', () => {
    bench.runWithoutEffect('element.move', { id: id('EL-003'), parent: id('EL-002') });
    expect(positionOf('EL-003')).toEqual({ x: 20, y: 40 });
  });

  it.each([
    [
      'into one of its own child elements',
      () => ({ id: id('EL-002'), parent: id('EL-003') }),
      'constraint',
      'into-own-child',
      'parent',
    ],
    [
      'into itself',
      () => ({ id: id('EL-002'), parent: id('EL-002') }),
      'constraint',
      'into-itself',
      'parent',
    ],
    [
      'the root element',
      () => ({ id: id('EL-001'), parent: id('EL-002') }),
      'constraint',
      'root-with-parent',
      'id',
    ],
    [
      'the root element to nowhere',
      () => ({ id: id('EL-001'), parent: null }),
      'constraint',
      'root-with-parent',
      'id',
    ],
    ['no parent named', () => ({ id: id('EL-002') }), 'invalid-input', 'missing', 'parent'],
    ['an unknown element', () => ({ id: fixedId(99), parent: null }), 'not-found', 'object', 'id'],
    [
      'an unknown parent',
      () => ({ id: id('EL-002'), parent: fixedId(99) }),
      'not-found',
      'object',
      'parent',
    ],
    [
      'a function',
      () => ({ id: id('FN-001'), parent: null }),
      'constraint',
      'not-an-element',
      'id',
    ],
    [
      'into a function',
      () => ({ id: id('EL-002'), parent: id('FN-001') }),
      'constraint',
      'not-an-element',
      'parent',
    ],
    [
      'to a position in a table',
      () => ({
        id: id('EL-003'),
        parent: id('EL-013'),
        position: { view: id('Requirements by priority'), x: 0, y: 0 },
      }),
      'constraint',
      'no-graph-view',
      'position.view',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const refused = bench.refusal('element.move', input());
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });

  it('refuses a circle over several levels', () => {
    bench.run('element.move', { id: id('EL-013'), parent: id('EL-003') });
    const input = { id: id('EL-002'), parent: id('EL-014') };
    expect(bench.refusal('element.move', input)).toMatchObject({
      code: 'constraint',
      issues: [{ code: 'into-own-child', objectId: id('EL-002') }],
    });
  });
});

describe('element.delete', () => {
  it('deletes the elements inside as well, over all levels', () => {
    bench.run('element.move', { id: id('EL-013'), parent: id('EL-003') });
    const { result } = bench.run('element.delete', { id: id('EL-002'), children: 'delete' });
    expect(result).toMatchObject({ objects: 14 });
    const left = bench.graph.objects('element').map(({ key }) => key);
    expect(left).toEqual([
      'EL-001',
      'EL-016',
      'EL-017',
      'EL-018',
      'EL-019',
      'EL-020',
      'EL-021',
      'EL-022',
    ]);
  });

  it('counts what goes with it: the example of the data schema, section 8.2', () => {
    const objects = bench.graph.objects().length;
    const links = bench.graph.links().length;
    const { result, changeSet } = bench.run('element.delete', {
      id: id('EL-002'),
      children: 'delete',
    });
    // Ten child elements and the mainboard itself.
    expect(result).toEqual({ objects: 11, links: 67, interfaces: 11 });
    expect(bench.graph.objects()).toHaveLength(objects - 11 - 11);
    // Seven more hung on the interfaces only.
    expect(bench.graph.links()).toHaveLength(links - 67 - 7);
    expect(changeSet.label).toEqual({ key: 'command.element.delete' });
  });

  it('lifts the elements inside by one level and drops their positions', () => {
    const child = bench.graph.linksOf(id('EL-003'), { type: 'contains', direction: 'in' })[0];
    const { result } = bench.run('element.delete', { id: id('EL-002'), children: 'lift' });
    expect(parentOf('EL-003')).toBe('EL-001');
    expect(parentOf('EL-012')).toBe('EL-001');
    // The same link as before, with another source.
    expect(bench.graph.link(child?.id ?? '')).toMatchObject({ source: id('EL-001') });
    expect(positionOf('EL-003')).toBeUndefined();
    // Of the interfaces only the flat cable ended here with one other end.
    expect(result).toMatchObject({ objects: 1, interfaces: 1 });
    expect(() => id('IF-012')).toThrow();
  });

  it('lifts to the parent of the deleted element, also further down', () => {
    // Device, mainboard, ESP32 module, faceplate, display: one inside the other.
    bench.run('element.move', { id: id('EL-013'), parent: id('EL-003') });
    bench.run('element.delete', { id: id('EL-013'), children: 'lift' });
    expect(parentOf('EL-014')).toBe('EL-003');
    expect(parentOf('EL-015')).toBe('EL-003');
    expect(parentOf('EL-003')).toBe('EL-002');
  });

  it('leaves the elements inside unplaced if there is no level above', () => {
    bench.run('element.move', { id: id('EL-013'), parent: null });
    const { result } = bench.run('element.delete', { id: id('EL-013'), children: 'lift' });
    expect(parentOf('EL-014')).toBeUndefined();
    // Two to the elements inside, one to the flat cable, one to the screws, one to its file.
    expect(result).toEqual({ objects: 1, links: 5, interfaces: 1 });
  });

  it('keeps an interface with two or more ends left, and takes only the end', () => {
    const ends = (name: string): number =>
      bench.graph.linksOf(id(name), { type: 'connects', direction: 'out' }).length;
    expect([ends('IF-009'), ends('IF-013')]).toEqual([3, 4]);
    // The battery connection keeps two ends.
    expect(
      bench.run('element.delete', { id: id('EL-016'), children: 'delete' }).result,
    ).toMatchObject({ interfaces: 0 });
    expect(ends('IF-009')).toBe(2);
    // Without the other battery it would have only one.
    expect(
      bench.run('element.delete', { id: id('EL-017'), children: 'delete' }).result,
    ).toMatchObject({ interfaces: 1 });
    expect(() => id('IF-009')).toThrow();
    // Both halves of the enclosure at once: four ends become two.
    bench.run('element.delete', { id: id('EL-018'), children: 'delete' });
    expect(ends('IF-013')).toBe(2);
  });

  it('leaves an interface alone that had too few ends before and loses none', () => {
    bench.run('object.create', { type: 'interface', title: 'Draft' });
    bench.run('element.delete', { id: id('EL-016'), children: 'delete' });
    expect(bench.find('IF-014').title).toBe('Draft');
  });

  it('removes positions and references in views', () => {
    bench.run('object.update', {
      id: id('System graph'),
      patch: { props: { scope: id('EL-013') } },
    });
    bench.run('element.delete', { id: id('EL-013'), children: 'delete' });
    const { scope, nodes } = propsOf(bench.find('System graph'));
    expect(scope).toBeUndefined();
    const placed = Object.keys(nodes ?? {});
    expect(placed.every((node) => bench.graph.object(node))).toBe(true);
  });

  it.each([
    [
      'the root element',
      () => ({ id: id('EL-001'), children: 'lift' }),
      'constraint',
      'root-element',
      'id',
    ],
    [
      'a function',
      () => ({ id: id('FN-001'), children: 'lift' }),
      'constraint',
      'not-an-element',
      'id',
    ],
    [
      'an unknown element',
      () => ({ id: fixedId(99), children: 'lift' }),
      'not-found',
      'object',
      'id',
    ],
    [
      'no word about the child elements',
      () => ({ id: id('EL-002') }),
      'invalid-input',
      'missing',
      'children',
    ],
    [
      'something else to do with them',
      () => ({ id: id('EL-002'), children: 'keep' }),
      'invalid-input',
      'wrong-value',
      'children',
    ],
  ])('is refused: %s', (_, input, code, issue, path) => {
    const refused = bench.refusal('element.delete', input());
    expect(refused).toMatchObject({ code, issues: [{ code: issue, path }] });
  });
});
