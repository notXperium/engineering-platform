import { modelFindings, readProject, writeProject } from '@platform/core/model';
import { describe, expect, it } from 'vitest';
import { createLargeProject, hasOnlyValidLinks } from './large-project.ts';
import { referenceSchema } from './comparison-schema.ts';

describe('createLargeProject', () => {
  const size = { objects: 500, links: 1500 };

  it('has the size that was asked for, and is valid', () => {
    const graph = createLargeProject(size);
    expect(graph.objects()).toHaveLength(size.objects);
    expect(graph.links()).toHaveLength(size.links);
    expect(hasOnlyValidLinks(graph)).toBe(true);
    expect(modelFindings(graph)).toEqual([]);
    expect(graph.reachable(graph.project.root, 'contains', 'out')).toHaveLength(
      graph.objects('element').length - 1,
    );
  });

  it('is the same every time, and another one for another seed', () => {
    const files = writeProject(createLargeProject(size));
    expect(writeProject(createLargeProject(size))).toEqual(files);
    expect(writeProject(createLargeProject({ ...size, seed: 7 }))).not.toEqual(files);
    const read = readProject(files, referenceSchema);
    expect(read.ok && writeProject(read.graph)).toEqual(files);
  });
});
