import { fixedId, loadBrokenProject, loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  damagedLineFindings,
  duplicateKeyFindings,
  evaluateRules,
  faultyFieldFindings,
  modelFindings,
  readProject,
  rootReplacedFindings,
  unknownFieldFindings,
  type Finding,
  type Graph,
  type ProjectFiles,
  type RuleDef,
} from './index.ts';

/** A device, a part that nobody placed, a function that nobody realizes, and a view. */
const at = {
  device: fixedId(1),
  loose: fixedId(2),
  measure: fixedId(3),
  graphView: fixedId(4),
} as const;

function smallProject(): Graph {
  return createGraph({
    schema: referenceSchema,
    project: { formatVersion: 1, id: fixedId(0), title: 'Small', root: at.device, phases: [] },
    objects: [
      { id: at.device, type: 'element', key: 'EL-001', title: 'Device' },
      { id: at.loose, type: 'element', key: 'EL-002', title: 'Loose part' },
      { id: at.measure, type: 'function', key: 'FN-001', title: 'Measure' },
      { id: at.graphView, type: 'view', title: 'System graph', props: { kind: 'graph' } },
    ],
  });
}

/** Rules as a module will register them. They exist only here. */
const longTitles: RuleDef = {
  id: 'probe.long-title',
  evaluate: (graph) =>
    graph
      .objects()
      .filter(({ title }) => typeof title === 'string' && title.length > 9)
      .map(({ id }) => finding('probe.long-title', 'info', id)),
};
const emptyFunctions: RuleDef = {
  id: 'probe.nobody-realizes',
  evaluate: (graph) =>
    graph
      .objects('function')
      .filter(({ id }) => graph.linksOf(id, { type: 'realizes' }).length === 0)
      .map(({ id }) => finding('probe.nobody-realizes', 'problem', id)),
};
const loose: RuleDef = {
  id: 'probe.loose',
  evaluate: () => [finding('probe.loose', 'warning', at.loose)],
};

function finding(rule: string, severity: Finding['severity'], id: string): Finding {
  return { rule, severity, objects: [id], message: { key: `finding.${rule}` } };
}

function open(files: ProjectFiles): Graph {
  const read = readProject(files, referenceSchema);
  if (!read.ok) throw new Error(read.problem.code);
  return read.graph;
}

describe('evaluateRules', () => {
  it('gives the findings of all rules, the most serious first', () => {
    const graph = smallProject();
    expect(evaluateRules(graph, [longTitles, loose, emptyFunctions])).toEqual([
      finding('probe.nobody-realizes', 'problem', at.measure),
      finding('probe.loose', 'warning', at.loose),
      finding('probe.long-title', 'info', at.loose),
      finding('probe.long-title', 'info', at.graphView),
    ]);
  });

  it('follows the model: a finding goes when its reason goes', () => {
    const graph = smallProject();
    const link = { id: fixedId(9), type: 'realizes', source: at.loose, target: at.measure };
    expect(evaluateRules(graph, [emptyFunctions])).toHaveLength(1);
    expect(evaluateRules(graph.with({ putLinks: [link] }), [emptyFunctions])).toEqual([]);
  });

  it('gives nothing without rules', () => {
    expect(evaluateRules(smallProject(), [])).toEqual([]);
  });

  /** What the schema says about fields and short names, in the form of rules. */
  const schemaRules: readonly RuleDef[] = [
    { id: 'kernel.unknown-field', evaluate: unknownFieldFindings },
    { id: 'kernel.duplicate-key', evaluate: duplicateKeyFindings },
    { id: 'kernel.faulty-field', evaluate: faultyFieldFindings },
    { id: 'kernel.damaged-line', evaluate: damagedLineFindings },
    { id: 'kernel.root-replaced', evaluate: rootReplacedFindings },
  ];

  it.each(['unknown-choice', 'duplicate-key', 'unknown-field', 'line-not-json', 'two-parents'])(
    'finds with the rules of the schema what reading found: %s',
    (name) => {
      const graph = open(loadBrokenProject(name));
      const found = evaluateRules(graph, schemaRules);
      expect(found).not.toEqual([]);
      expect(found).toHaveLength(modelFindings(graph).length);
      expect(found).toEqual(expect.arrayContaining([...modelFindings(graph)]));
    },
  );

  it('has nothing to say about the sample project', () => {
    expect(evaluateRules(open(loadSampleProject()), schemaRules)).toEqual([]);
  });
});
