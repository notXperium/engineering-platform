import { loadEdgeCases, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { readProject, writeProject, type Graph, type ProjectFiles } from './index.ts';

function open(files: ProjectFiles): Graph {
  const result = readProject(files, referenceSchema);
  if (!result.ok) throw new Error(result.problem.code);
  return result.graph;
}

/** Bytes, not texts: that is what lies on the disk. */
function bytes(files: ProjectFiles): Record<string, Uint8Array> {
  const encoder = new TextEncoder();
  return Object.fromEntries(
    Object.entries(files).map(([name, text]) => [name, encoder.encode(text)]),
  );
}

describe('the sample project', () => {
  const files = loadSampleProject();

  it('is read without a finding, with all objects and links', () => {
    const result = readProject(files, referenceSchema);
    expect(result).toMatchObject({ ok: true, findings: [] });
    const graph = open(files);
    const count = (type: string): number => graph.objects(type).length;
    expect({
      element: count('element'),
      interface: count('interface'),
      function: count('function'),
      requirement: count('requirement'),
      note: count('note'),
      variant: count('variant'),
      view: count('view'),
      objects: graph.objects().length,
      links: graph.links().length,
    }).toEqual({
      element: 22,
      interface: 13,
      function: 7,
      requirement: 11,
      note: 3,
      variant: 2,
      view: 2,
      objects: 60,
      links: 110,
    });
  });

  it('is written with the same bytes, every file', () => {
    expect(Object.keys(files)).toHaveLength(10);
    expect(bytes(writeProject(open(files)))).toEqual(bytes(files));
  });
});

describe('the project with the edge cases', () => {
  const files = loadEdgeCases();

  it('is written with the same bytes, every file', () => {
    expect(Object.keys(files)).toHaveLength(10);
    expect(bytes(writeProject(open(files)))).toEqual(bytes(files));
  });

  it('has no finding except the unknown fields it holds on purpose', () => {
    const result = readProject(files, referenceSchema);
    if (!result.ok) throw new Error(result.problem.code);
    const fields = result.findings.map(({ rule, severity, message }) => {
      expect([rule, severity]).toEqual(['kernel.unknown-field', 'info']);
      return message.params?.['field'];
    });
    expect(fields.sort()).toEqual([
      '10',
      '9',
      'note',
      'props.10',
      'props.10',
      'props.9',
      'props.9',
      'props.custom',
      'x',
      'x',
    ]);
  });

  it('contains every case the test strategy asks for', () => {
    const graph = open(files);
    const loose = graph
      .objects('element')
      .filter((element) => graph.linksOf(element.id, { type: 'contains' }).length === 0);
    expect(loose.map((element) => element.key)).toEqual(['EL-003']);
    const ends = graph
      .objects('interface')
      .map((item) => graph.linksOf(item.id, { type: 'connects' }).length);
    expect(ends).toEqual([1, 3]);
    const [first, second, ...others] = graph
      .links('connects')
      .filter((link) => link.variants !== undefined);
    expect(others).toEqual([]);
    expect([first?.source, first?.target]).toEqual([second?.source, second?.target]);
    expect(first?.variants).not.toEqual(second?.variants);
    const [root, housing] = graph.objects('element');
    expect(root?.props).toMatchObject({
      metrics: { mass: { basis: 'total' }, power: {}, cost: { unit: 'USD' } },
    });
    expect(housing?.props).toMatchObject({ metrics: { mass: { unit: 'g', value: 0.1 } } });
    expect(root?.description).toMatch(/ä[^]*\n/);
  });
});
