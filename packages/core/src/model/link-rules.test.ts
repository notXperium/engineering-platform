import { fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  linkProblem,
  readProject,
  writeProject,
  type Graph,
  type Link,
  type LinkProblem,
} from './index.ts';

const types: Record<string, string> = {
  root: 'element',
  a: 'element',
  b: 'element',
  c: 'element',
  fn: 'function',
  req: 'requirement',
  req2: 'requirement',
  req3: 'requirement',
  bus: 'interface',
  note: 'note',
  view: 'view',
  v1: 'variant',
  v2: 'variant',
  v3: 'variant',
};
const names = Object.keys(types);
const idOf = (name: string): string => fixedId(1 + names.indexOf(name));

const objects = Object.entries(types).map(([name, type]) => ({
  id: idOf(name),
  type,
  title: name,
  ...(type === 'view' && { props: { kind: 'graph' } }),
  ...(type === 'note' && { props: { date: '2026-12-21T08:00:00Z' } }),
}));

/** "contains root a", with variants behind it: "connects bus a v1 v2". */
function links(...texts: string[]): Link[] {
  return texts.map((text, index) => {
    const [type = '', source = '', target = '', ...variants] = text.split(' ');
    return {
      id: fixedId(100 + index),
      type,
      source: idOf(source),
      target: idOf(target),
      ...(variants.length > 0 && { variants: variants.map(idOf) }),
    };
  });
}

function graphWith(found: readonly Link[]): Graph {
  const project = {
    formatVersion: 1,
    id: fixedId(0),
    title: 'P',
    root: idOf('root'),
    phases: [{ id: 'concept', title: 'Concept' }],
  };
  return createGraph({ schema: referenceSchema, project, objects, links: found });
}

/** The problem of the last link, once with the function and once by reading the project. */
function problemOfLast(...texts: string[]): LinkProblem | undefined {
  const all = links(...texts);
  const last = all.at(-1);
  if (!last) throw new Error('no link');
  const graph = graphWith(all);
  const problem = linkProblem(graph, last);
  // Also if the link is not part of the graph yet.
  expect(linkProblem(graphWith(all.slice(0, -1)), last)).toBe(problem);

  const read = readProject(writeProject(graph), referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  expect(read.graph.notes.setAside.map(({ reason }) => reason)).toEqual(problem ? [problem] : []);
  expect(read.graph.links()).toHaveLength(all.length - (problem ? 1 : 0));
  return problem;
}

describe('the ends of a link', () => {
  it.each([
    'contains root a',
    'realizes a fn',
    'connects bus a',
    'runs-on a b',
    'satisfies a req',
    'satisfies fn req',
    'derives-from req req2',
    'depends-on note fn',
    'relates-to req bus',
    'concerns note a',
    'concerns note view',
    'concerns note v1',
  ])('may be: %s', (text) => {
    expect(problemOfLast(text)).toBeUndefined();
  });

  it.each([
    'contains root fn',
    'contains bus a',
    'realizes fn a',
    'connects a bus',
    'satisfies req a',
    'depends-on a view',
    'relates-to v1 a',
    'concerns a note',
  ])('may not be: %s', (text) => {
    expect(problemOfLast(text)).toBe('forbidden-ends');
  });

  it('are two different objects that exist', () => {
    expect(problemOfLast('depends-on a a')).toBe('same-ends');
    expect(problemOfLast('depends-on a nobody')).toBe('missing-end');
    expect(problemOfLast('depends-on nobody a')).toBe('missing-end');
  });
});

describe('the structure', () => {
  it('gives an element one parent, whatever the variants', () => {
    expect(problemOfLast('contains root a', 'contains root b', 'contains b a')).toBe(
      'too-many-incoming',
    );
    expect(problemOfLast('contains root a v1', 'contains b a v2')).toBe('too-many-incoming');
    expect(problemOfLast('contains root a v1', 'contains root a v2')).toBe('too-many-incoming');
  });

  it('gives the root element none', () => {
    expect(problemOfLast('contains a root')).toBe('root-with-parent');
    expect(problemOfLast('runs-on a root')).toBeUndefined();
  });
});

describe('cycles', () => {
  it.each(['contains', 'runs-on'])('are not allowed in %s', (type) => {
    expect(problemOfLast(`${type} a b`, `${type} b c`)).toBeUndefined();
    expect(problemOfLast(`${type} a b`, `${type} b c`, `${type} c a`)).toBe('cycle');
    expect(problemOfLast(`${type} a b`, `${type} b a`)).toBe('cycle');
  });

  it('are not allowed in derives-from, where an object can have several origins', () => {
    const paths = ['derives-from req req2', 'derives-from req req3', 'derives-from req2 req3'];
    expect(problemOfLast(...paths)).toBeUndefined();
    expect(problemOfLast(...paths, 'derives-from req3 req')).toBe('cycle');
  });

  it('are allowed elsewhere', () => {
    expect(problemOfLast('depends-on a b', 'depends-on b a')).toBeUndefined();
  });

  it('do not reach across relation types', () => {
    expect(problemOfLast('contains a b', 'runs-on b a')).toBeUndefined();
  });

  it('each lose only their youngest link when a project is read', () => {
    const graph = graphWith(
      links(
        'runs-on b a', // 100
        'runs-on a b', // 101 closes the first cycle
        'runs-on b c', // 102
        'runs-on c a', // 103
        'runs-on a c', // 104 closes the second and the third
      ),
    );
    const read = readProject(writeProject(graph), referenceSchema);
    if (!read.ok) throw new Error(read.problem.code);
    expect(read.graph.links().map(({ id }) => id)).toEqual([100, 102, 103].map(fixedId));
  });
});

describe('two links of one type between the same objects', () => {
  it.each([
    ['without variants', 'connects bus a', 'connects bus a', true],
    ['with separate variants', 'connects bus a v1', 'connects bus a v2', false],
    ['with overlapping variants', 'connects bus a v1', 'connects bus a v2 v1', true],
    ['one for all variants', 'connects bus a', 'connects bus a v2', true],
    ['the other way round', 'depends-on a b', 'depends-on b a', false],
    ['the other way round, symmetric', 'relates-to a b', 'relates-to b a', true],
    ['symmetric, separate variants', 'relates-to a b v1', 'relates-to b a v2', false],
    ['symmetric, one for all variants', 'relates-to a b v1', 'relates-to b a', true],
    ['of another type', 'relates-to a b', 'depends-on a b', false],
  ])('%s', (_name, first, second, isDuplicate) => {
    expect(problemOfLast(first, second)).toBe(isDuplicate ? 'duplicate-link' : undefined);
  });

  it('are compared with all others', () => {
    const three = ['connects bus a v1', 'connects bus a v2', 'connects bus a v3 v2'];
    expect(problemOfLast(...three)).toBe('duplicate-link');
  });
});
