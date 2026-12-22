import { loadBrokenProject, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import type { Graph } from './graph.ts';
import type { ProjectFiles } from './project-files.ts';
import { readBack } from './read-back.ts';
import { readProject } from './read-project.ts';
import { writeProject } from './write-project.ts';

function open(files: ProjectFiles): Graph {
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

const linesOf = ({ notes }: Graph) => notes.setAside.map(({ file, line }) => [file, line]);

describe('a project that is read back', () => {
  it('is as it was if nothing was set aside, and nobody reads anything', () => {
    const graph = open(loadSampleProject());
    const filesOf = () => {
      throw new Error('Nobody needs the files.');
    };
    expect(readBack(graph, filesOf)).toEqual({ ok: true, graph, isOther: false });
  });

  it('only has other numbers of lines if the same lines are set aside again', () => {
    const graph = open(loadBrokenProject('line-not-json'));
    const back = readBack(graph, writeProject);
    if (!back.ok) throw new Error(back.problem.code);
    expect(back.isOther).toBe(false);
    expect(writeProject(back.graph)).toEqual(writeProject(graph));
    expect(linesOf(back.graph)).toEqual(linesOf(open(writeProject(graph))));
    expect(linesOf(back.graph)).not.toEqual(linesOf(graph));
  });

  it('is another one if the reason is gone for which a line was set aside', () => {
    const graph = open(loadBrokenProject('two-parents'));
    const [child] = graph.objectsWithKey('EL-003');
    const parentsOf = (each: Graph) =>
      each.linksOf(child?.id ?? '', { type: 'contains', direction: 'in' });
    const without = graph.with({ deleteLinks: parentsOf(graph).map(({ id }) => id) });
    expect(parentsOf(without)).toEqual([]);
    const back = readBack(without, writeProject);
    if (!back.ok) throw new Error(back.problem.code);
    expect(back.isOther).toBe(true);
    expect(parentsOf(back.graph)).toHaveLength(1);
    expect(back.graph.notes.setAside).toEqual([]);
  });

  it('names the lines where they stand once a line that came back has its place', () => {
    const graph = open(loadBrokenProject('kept-to-the-letter'));
    const [, board] = graph.objects('element');
    const without = graph.with({ deleteObjects: [board?.id ?? ''], deleteLinks: [] });
    const back = readBack(without, writeProject);
    if (!back.ok) throw new Error(back.problem.code);
    expect(back.isOther).toBe(true);
    expect(linesOf(back.graph)).toEqual(linesOf(open(writeProject(back.graph))));
  });

  it('still knows that its root element was replaced', () => {
    const graph = open(loadBrokenProject('root-line-damaged'));
    expect(graph.notes.rootReplaced).toBe(true);
    expect(readBack(graph, writeProject)).toMatchObject({
      ok: true,
      graph: { notes: { rootReplaced: true } },
    });
  });

  it('says why if it cannot be read, and throws nothing', () => {
    const graph = open(loadBrokenProject('line-not-json'));
    const filesOf = () => ({ ...writeProject(graph), 'project.json': 'nonsense' });
    expect(readBack(graph, filesOf)).toMatchObject({
      ok: false,
      problem: { code: 'unreadable-file', file: 'project.json' },
    });
  });
});
