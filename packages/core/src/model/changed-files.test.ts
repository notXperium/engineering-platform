import { loadBrokenProject, loadSampleProject, referenceSchema } from '@platform/testing';
import { expect, it } from 'vitest';
import { filesToWrite, withFiles } from './changed-files.ts';
import type { ProjectFiles } from './project-files.ts';
import { readProject } from './read-project.ts';
import { writeProject } from './write-project.ts';

const graphOf = (files: ProjectFiles) => {
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
};
const graph = graphOf(loadSampleProject());
const names = (changes: Parameters<typeof filesToWrite>[1], of = graph) =>
  Object.keys(filesToWrite(of, changes)).sort();

it('writes only the files in which something was changed', () => {
  expect(names([])).toEqual([]);
  expect(names([{ kind: 'project' }])).toEqual(['project.json']);
  expect(names([{ kind: 'link' }, { kind: 'link' }])).toEqual(['data/links.jsonl']);
  const [before, after] = [{ type: 'element' }, { type: 'note' }];
  expect(names([{ kind: 'object', before, after: null }])).toEqual(['data/elements.jsonl']);
  expect(names([{ kind: 'object', before: null, after }])).toEqual(['data/notes.jsonl']);
});

it('gives them as they are in the whole project, and removes one without lines', () => {
  const files = writeProject(graph);
  const notes = graph.objects('note').map(({ id }) => id);
  const next = graph.with({
    deleteObjects: notes,
    deleteLinks: notes.flatMap((id) => graph.linksOf(id).map((link) => link.id)),
  });
  const changed = filesToWrite(next, [
    { kind: 'link' },
    { kind: 'object', before: { type: 'note' }, after: null },
  ]);
  expect(changed).toHaveProperty(['data/notes.jsonl'], undefined);
  expect(withFiles(files, changed)).toEqual(writeProject(next));
});

it('takes the replacement of the root element along', () => {
  const damaged = graphOf(loadBrokenProject('root-line-damaged'));
  expect(names([{ kind: 'link' }], damaged)).toEqual([
    'data/elements.jsonl',
    'data/links.jsonl',
    'project.json',
  ]);
  expect(names([], damaged)).toEqual([]);
});
