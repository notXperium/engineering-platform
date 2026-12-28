import {
  readProject,
  STRUCTURE_RELATION,
  type Graph,
  type Id,
  type Link,
} from '@platform/core/model';
import { createLargeProject, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { canMove, childrenOf, parentsOf, treeLines, type TreeLine } from './tree-rows.ts';

const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error(read.problem.code);
const { graph } = read;
const idOf = (key: string): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const root = graph.project.root;
const none: ReadonlySet<Id> = new Set();

const linkTo = (of: Graph, id: Id): Link | undefined =>
  of.linksOf(id, { type: STRUCTURE_RELATION, direction: 'in' })[0];
/** The sample project in which these elements have no parent. */
function without(...keys: readonly string[]) {
  const links = keys.map((key) => linkTo(graph, idOf(key))?.id ?? '');
  const loose = graph.with({ deleteLinks: links });
  return { loose, unplaced: keys.map((key) => graph.object(idOf(key))).filter((one) => !!one) };
}
const keyText = (line: TreeLine): string =>
  line.kind === 'element' && typeof line.element.key === 'string' ? line.element.key : '';
const texts = (lines: readonly TreeLine[]) =>
  lines.map((line) =>
    line.kind === 'heading'
      ? `Not placed ${String(line.count)}`
      : `${'.'.repeat(line.level)}${keyText(line)}`,
  );

describe('the rows of the tree', () => {
  it('are all elements, each below its parent, in the order of the keys', () => {
    const lines = treeLines(graph, [], none, false);
    expect(lines).toHaveLength(graph.objects('element').length);
    expect(texts(lines).slice(0, 4)).toEqual(['EL-001', '.EL-002', '..EL-003', '..EL-004']);
    for (const [index, line] of lines.entries()) {
      if (line.kind !== 'element') continue;
      const [parent] = parentsOf(graph, line.key);
      if (parent === undefined) expect(line.key).toBe(root);
      else expect(lines.slice(0, index).some(({ key }) => key === parent)).toBe(true);
    }
  });

  it('end with what is not placed, together with what lies in it', () => {
    const { loose, unplaced } = without('EL-018', 'EL-017');
    const lines = texts(treeLines(loose, unplaced, none, false));
    expect(lines.slice(-5)).toEqual(['Not placed 2', 'EL-017', 'EL-018', '.EL-019', '.EL-020']);
  });

  it('have no group for what is not placed if there is nothing, unless it is needed', () => {
    expect(texts(treeLines(graph, [], none, false))).not.toContain('Not placed 0');
    expect(texts(treeLines(graph, [], none, true)).at(-1)).toBe('Not placed 0');
  });

  it('leave out what lies in a closed element, and still count it', () => {
    const lines = treeLines(graph, [], new Set([idOf('EL-002')]), false);
    const board = lines.find(({ key }) => key === idOf('EL-002'));
    expect(board).toMatchObject({
      isOpen: false,
      children: childrenOf(graph, idOf('EL-002')).length,
    });
    expect(texts(lines)).not.toContain('..EL-003');
  });

  it('are complete in a large project as well', () => {
    const large = createLargeProject({ objects: 5000, links: 15_000 });
    expect(treeLines(large, [], none, false)).toHaveLength(large.objects('element').length);
  });
});

describe('a new parent', () => {
  it('is any other element, but never the element, its parent or what lies in it', () => {
    const board = idOf('EL-002');
    const targets = graph
      .objects('element')
      .filter(({ id }) => canMove(graph, board, id))
      .map(({ key }) => key);
    const inside = childrenOf(graph, board).map(({ key }) => key);
    expect(targets).toHaveLength(graph.objects('element').length - 2 - inside.length);
    for (const key of ['EL-001', 'EL-002', ...inside]) expect(targets).not.toContain(key);
  });

  it('is nothing for the device itself', () => {
    expect(graph.objects('element').some(({ id }) => canMove(graph, root, id))).toBe(false);
  });

  it('is anything for an element without one', () => {
    const { loose } = without('EL-017');
    expect(canMove(loose, idOf('EL-017'), root)).toBe(true);
    expect(canMove(loose, idOf('EL-017'), idOf('EL-003'))).toBe(true);
  });
});
