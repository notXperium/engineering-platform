import { arbitraryGraph, fixedId, loadSampleProject, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  readProject,
  writeProject,
  type Graph,
  type GraphReader,
  type Link,
  type ModelObject,
} from './index.ts';

const a = fixedId(1);
const b = fixedId(2);
const c = fixedId(3);
const d = fixedId(4);
const e = fixedId(5);

const element = (id: string, more: Partial<ModelObject> = {}): ModelObject => ({
  id,
  type: 'element',
  title: id,
  ...more,
});

let nextLink = 100;
const link = (type: string, source: string, target: string): Link => ({
  id: fixedId(nextLink++),
  type,
  source,
  target,
});

const project = { formatVersion: 1, id: fixedId(0), root: a };

/** a contains b and c, b contains d; e stands alone; d relates to e; e depends on d. */
function sample(): Graph {
  return createGraph({
    schema: referenceSchema,
    project,
    objects: [e, c, a, d, b].map((id) => element(id)),
    links: [
      link('contains', a, b),
      link('contains', a, c),
      link('contains', b, d),
      link('relates-to', d, e),
      link('depends-on', e, d),
    ],
  });
}

const ids = (records: readonly { id: string }[] | undefined): string[] | undefined =>
  records?.map((record) => record.id);

describe('reading', () => {
  const graph = sample();

  it('finds objects and links by id, type and key', () => {
    expect(graph.object(a)?.title).toBe(a);
    expect(graph.object(fixedId(99))).toBeUndefined();
    expect(ids(graph.objects())).toEqual([a, b, c, d, e]);
    expect(ids(graph.objects('element'))).toEqual([a, b, c, d, e]);
    expect(graph.objects('function')).toEqual([]);
    expect(graph.links('contains')).toHaveLength(3);
    expect(graph.links()).toHaveLength(5);
    expect(graph.link(graph.links()[0]?.id ?? '')).toBe(graph.links()[0]);
    const twice = graph.with({ putObjects: [element(c, { key: 'X' }), element(b, { key: 'X' })] });
    expect(ids(twice.objectsWithKey('X'))).toEqual([b, c]);
    expect(twice.objectsWithKey('Y')).toEqual([]);
  });

  it('gives the links of an object by type and direction', () => {
    const of = (id: string, filter?: Parameters<GraphReader['linksOf']>[1]) =>
      graph.linksOf(id, filter).map((found) => [found.type, found.source, found.target]);
    expect(of(d)).toEqual([
      ['contains', b, d],
      ['relates-to', d, e],
      ['depends-on', e, d],
    ]);
    expect(of(d, { direction: 'in' })).toEqual([
      ['contains', b, d],
      ['depends-on', e, d],
    ]);
    expect(of(d, { direction: 'out' })).toEqual([['relates-to', d, e]]);
    expect(of(a, { type: 'contains', direction: 'out' })).toHaveLength(2);
    expect(of(a, { type: 'contains', direction: 'in' })).toEqual([]);
    expect(of(b, { type: 'contains' })).toHaveLength(2);
    expect(of(fixedId(99))).toEqual([]);
  });

  it('names a link from an object to itself only once', () => {
    const looped = graph.with({ putLinks: [link('depends-on', c, c)] });
    expect(looped.linksOf(c, { type: 'depends-on' })).toHaveLength(1);
  });

  it('gives the neighbors, each once', () => {
    expect(ids(graph.neighbors(d))).toEqual([b, e]);
    expect(ids(graph.neighbors(d, { type: 'contains', direction: 'in' }))).toEqual([b]);
    expect(ids(graph.neighbors(a, { type: 'contains', direction: 'out' }))).toEqual([b, c]);
  });

  it('follows one relation type as far as it goes, nearest first', () => {
    expect(ids(graph.reachable(a, 'contains', 'out'))).toEqual([b, c, d]);
    expect(ids(graph.reachable(d, 'contains', 'in'))).toEqual([b, a]);
    expect(ids(graph.reachable(c, 'contains', 'both'))).toEqual([a, b, d]);
    expect(graph.reachable(e, 'contains', 'both')).toEqual([]);
  });

  it('finds a shortest path along one relation type', () => {
    expect(ids(graph.path(a, d, 'contains', 'out'))).toEqual([a, b, d]);
    expect(ids(graph.path(d, c, 'contains', 'both'))).toEqual([d, b, a, c]);
    expect(graph.path(a, d, 'contains', 'in')).toBeUndefined();
    expect(ids(graph.path(a, a, 'contains', 'out'))).toEqual([a]);
    expect(graph.path(a, fixedId(99), 'contains', 'out')).toBeUndefined();
    const longWayAround = graph.with({ putLinks: [link('contains', a, d)] });
    expect(ids(longWayAround.path(a, d, 'contains', 'out'))).toEqual([a, d]);
  });

  it('comes to an end in a circle', () => {
    const circle = graph.with({ putLinks: [link('contains', d, a)] });
    expect(ids(circle.reachable(a, 'contains', 'out'))).toEqual([b, c, d]);
  });

  it('is not thrown off by a very long chain', () => {
    const chain = Array.from({ length: 20_000 }, (_, index) => element(fixedId(index + 1)));
    const long = createGraph({
      schema: referenceSchema,
      project,
      objects: chain,
      links: chain.slice(1).map((object, index) => ({
        id: fixedId(50_000 + index),
        type: 'contains',
        source: fixedId(index + 1),
        target: object.id,
      })),
    });
    expect(long.reachable(a, 'contains', 'out')).toHaveLength(19_999);
  });
});

describe('changing', () => {
  it('gives a new graph and leaves the old one as it is', () => {
    const graph = sample();
    const before = JSON.stringify(writeProject(graph));
    const changed = graph.with({
      project: { ...project, title: 'New' },
      putObjects: [element(a, { title: 'A' }), element(fixedId(6), { type: 'function' })],
      deleteObjects: [c],
      putLinks: [link('realizes', a, fixedId(6))],
      deleteLinks: graph.linksOf(c).map((found) => found.id),
    });
    expect(changed.project.title).toBe('New');
    expect(changed.object(a)?.title).toBe('A');
    expect(changed.object(c)).toBeUndefined();
    expect(ids(changed.objects('element'))).toEqual([a, b, d, e]);
    expect(ids(changed.neighbors(a, { direction: 'out' }))).toEqual([b, fixedId(6)]);
    expect(JSON.stringify(writeProject(graph))).toBe(before);
    expect(graph.object(c)).toBeDefined();
  });

  it('moves a record between the lists if its type, key or ends change', () => {
    const graph = sample().with({ putObjects: [element(c, { key: 'EL-003' })] });
    const changed = graph.with({
      putObjects: [element(c, { type: 'function', key: 'FN-001' })],
      putLinks: graph.links('contains').map((found) => ({ ...found, source: e, target: a })),
    });
    expect(ids(changed.objects('element'))).toEqual([a, b, d, e]);
    expect(ids(changed.objects('function'))).toEqual([c]);
    expect(changed.objectsWithKey('EL-003')).toEqual([]);
    expect(ids(changed.objectsWithKey('FN-001'))).toEqual([c]);
    expect(changed.linksOf(b)).toEqual([]);
    expect(ids(changed.neighbors(e, { type: 'contains' }))).toEqual([a]);
  });

  it('is not affected when the caller changes its own record later', () => {
    const props = { label: 'Before', disciplines: ['software'] };
    const graph = sample().with({ putObjects: [element(a, { props })] });
    props.label = 'After';
    props.disciplines.push('mechanical');
    expect(graph.object(a)?.props).toEqual({ label: 'Before', disciplines: ['software'] });
  });

  it('hands out records that nobody can change', () => {
    const graph = sample().with({
      putObjects: [element(a, { props: { disciplines: ['software'] } })],
    });
    const object = graph.object(a);
    expect(() => Object.assign(object ?? {}, { title: 'x' })).toThrow(TypeError);
    expect(() => Object.assign(object?.props ?? {}, { label: 'x' })).toThrow(TypeError);
    const { disciplines } = object?.props as { disciplines: string[] };
    expect(() => disciplines.push('x')).toThrow(TypeError);
    expect(() => Object.assign(graph.project, { title: 'x' })).toThrow(TypeError);
  });

  it('hands out lists and notes that nobody can change', () => {
    const setAside = [
      { file: 'elements', line: 1, text: 'broken', reason: 'not-an-object' as const },
    ];
    const notes = {
      setAside,
      rootReplaced: false,
      unknownFiles: ['x'],
      schemaExtension: { a: [1] },
    };
    const project = { formatVersion: 1, id: fixedId(0), root: a };
    const objects = [element(b, { key: 'X' }), element(a, { key: 'X' })];
    const links = [link('depends-on', a, b), link('depends-on', b, a)];
    const first = createGraph({ schema: referenceSchema, project, objects, links, notes });
    const read = readProject(writeProject(first), referenceSchema);
    if (!read.ok) throw new Error(read.problem.code);
    const later = first.with({
      notes,
      putObjects: [element(c)],
      putLinks: [link('contains', a, c)],
    });
    for (const graph of [first, later, read.graph]) {
      const before = writeProject(graph);
      const given: readonly (readonly unknown[])[] = [
        graph.objects(),
        graph.objects('element'),
        graph.links(),
        graph.links('depends-on'),
        graph.objectsWithKey('X'),
        graph.notes.setAside,
      ];
      for (const list of given) {
        expect(list.length).toBeGreaterThan(0);
        expect(() => (list as unknown[]).splice(0, 1)).toThrow(TypeError);
        expect(() => (list as unknown[]).push(1)).toThrow(TypeError);
      }
      expect(() => (graph.notes.unknownFiles as string[]).push('y')).toThrow(TypeError);
      expect(() => Object.assign(graph.notes, { rootReplaced: true })).toThrow(TypeError);
      expect(() => Object.assign(graph.notes.setAside[0] ?? {}, { text: '' })).toThrow(TypeError);
      expect(() => Object.assign(graph.notes.schemaExtension, { b: 1 })).toThrow(TypeError);
      // Lists that are made for the caller may change, but not the graph with them.
      (graph.linksOf(a) as unknown[]).reverse();
      (graph.neighbors(a) as unknown[]).length = 0;
      expect(writeProject(graph)).toEqual(before);
    }
    // What the caller keeps has no way into the graph either.
    const before = writeProject(first);
    setAside.push({ file: 'elements', line: 2, text: 'later', reason: 'not-an-object' });
    notes.schemaExtension.a.push(2);
    expect(writeProject(first)).toEqual(before);
    expect(writeProject(later)['data/elements.jsonl']).not.toContain('later');
  });

  it('step by step gives the same as all at once', { timeout: 120_000 }, async () => {
    await fc.assert(
      fc.property(arbitraryGraph(), fc.gen(), (graph, generate) => {
        // Takes away some objects and links and puts them back in another order.
        const some = <T>(items: readonly T[]): T[] =>
          items.filter(() => generate(fc.boolean)).reverse();
        const objects = some(graph.objects());
        const links = some(graph.links());
        let current = graph;
        for (const { id } of objects) current = current.with({ deleteObjects: [id] });
        for (const { id } of links) current = current.with({ deleteLinks: [id] });
        for (const object of objects) current = current.with({ putObjects: [object] });
        for (const found of links) current = current.with({ putLinks: [found] });
        expect(writeProject(current)).toEqual(writeProject(graph));
        for (const { id, type } of graph.objects()) {
          expect(current.linksOf(id)).toEqual(graph.linksOf(id));
          expect(current.objects(type)).toEqual(graph.objects(type));
        }
      }),
    );
  });
});

it('answers questions about the sample project', () => {
  const result = readProject(loadSampleProject(), referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  const { graph } = result;
  const root = graph.project.root;
  const inside = graph.reachable(root, 'contains', 'out');
  expect(inside).toHaveLength(21);
  expect(inside.every((object) => graph.path(root, object.id, 'contains', 'out'))).toBe(true);
  const [bus] = graph.objectsWithKey('IF-001');
  expect(bus?.title).toContain('I2C');
  expect(graph.neighbors(bus?.id ?? '', { type: 'connects' }).length).toBeGreaterThan(2);
});
