import { modelFindings, readProject, writeProject } from '@platform/core/model';
import { describe, expect, it } from 'vitest';
import { referenceSchema } from './comparison-schema.ts';
import { createGraphProject } from './graph-project.ts';
import { hasOnlyValidLinks } from './large-project.ts';

describe('createGraphProject', () => {
  it('has the elements that were asked for, all inside of the device, and is valid', () => {
    const graph = createGraphProject({ elements: 500 });
    expect(graph.objects('element')).toHaveLength(500);
    expect(graph.reachable(graph.project.root, 'contains', 'out')).toHaveLength(499);
    expect(graph.objects('interface').length).toBeGreaterThan(400);
    expect(hasOnlyValidLinks(graph)).toBe(true);
    expect(modelFindings(graph)).toEqual([]);
  });

  it('is the same every time, also after reading', () => {
    const files = writeProject(createGraphProject({ elements: 200, visible: 50 }));
    expect(writeProject(createGraphProject({ elements: 200, visible: 50 }))).toEqual(files);
    const read = readProject(files, referenceSchema);
    expect(read.ok && writeProject(read.graph)).toEqual(files);
  });

  it('collapses boxes until as many can be seen as were asked for', () => {
    const graph = createGraphProject({ elements: 5000, visible: 150 });
    const [view] = graph.objects('view');
    const { nodes } = view?.['props'] as { nodes: Record<string, unknown> };
    const isHidden = (id: string) =>
      graph.reachable(id, 'contains', 'in').some((box) => Object.hasOwn(nodes, box.id));
    const seen = graph.objects('element').filter(({ id }) => !isHidden(id));
    expect(seen.length).toBeGreaterThan(140);
    expect(seen.length).toBeLessThanOrEqual(150);
  });
});
