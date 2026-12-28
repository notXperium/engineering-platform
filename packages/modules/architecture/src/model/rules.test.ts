import { evaluateRules, type Graph } from '@platform/core/model';
import { loadSampleProject, openProject } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { architectureModel, unplacedElements } from './index.ts';

const sample = openProject(loadSampleProject());
const idOf = (key: string): string => sample.objectsWithKey(key)[0]?.id ?? '';

/** The sample without the link to the parent of these elements. */
function withoutParent(...keys: readonly string[]): Graph {
  const links = keys.flatMap((key) =>
    sample.linksOf(idOf(key), { type: 'contains', direction: 'in' }),
  );
  return sample.with({ deleteLinks: links.map(({ id }) => id) });
}

/** The sample with only so many ends at the UART. */
function withEnds(count: number): Graph {
  const ends = sample.linksOf(idOf('IF-006'), { type: 'connects', direction: 'out' });
  return sample.with({ deleteLinks: ends.slice(count).map(({ id }) => id) });
}

const findings = (graph: Graph) => evaluateRules(graph, architectureModel.rules ?? []);

describe('the module architecture', () => {
  it('has nothing to say about the sample project', () => {
    expect(findings(sample)).toEqual([]);
  });

  it('finds elements that are not placed: the query and the rule say the same', () => {
    const graph = withoutParent('EL-013', 'EL-003');
    const expected = [idOf('EL-003'), idOf('EL-013')];
    expect(unplacedElements.run(graph).map(({ id }) => id)).toEqual(expected);
    expect(findings(graph)).toEqual(
      expected.map((id) => ({
        rule: 'architecture.unplaced-elements',
        severity: 'warning',
        objects: [id],
        message: { key: 'finding.unplaced-element' },
      })),
    );
  });

  it('counts neither the root nor what is inside of an unplaced element', () => {
    const found = unplacedElements.run(withoutParent('EL-013'));
    expect(found.map(({ key }) => key)).toEqual(['EL-013']);
  });

  it.each([0, 1])('finds an interface with %i ends', (count) => {
    expect(findings(withEnds(count))).toEqual([
      {
        rule: 'architecture.interface-ends',
        severity: 'warning',
        objects: [idOf('IF-006')],
        message: { key: 'finding.interface-ends', params: { count } },
      },
    ]);
  });

  it('names every query and rule after itself', () => {
    const { rules = [], queries = [] } = architectureModel;
    const names = [...rules.map(({ id }) => id), ...queries.map(({ name }) => name)];
    expect(names).toHaveLength(3);
    for (const name of names) expect(name).toMatch(/^architecture\./);
  });
});
