import { evaluateRules, modelFindings, readProject } from '@platform/core/model';
import { brokenProjectNames, loadBrokenProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { kernelModel } from './index.ts';

const { rules = [] } = kernelModel;

const readable = brokenProjectNames().flatMap((name) => {
  const read = readProject(loadBrokenProject(name), referenceSchema);
  return read.ok ? [{ name, graph: read.graph }] : [];
});

describe('the rules of the module kernel', () => {
  it.each(readable)('find what reading reports: $name', ({ graph }) => {
    const found = evaluateRules(graph, rules);
    expect(found).toHaveLength(modelFindings(graph).length);
    expect(found).toEqual(expect.arrayContaining([...modelFindings(graph)]));
  });

  it('find a data file of a type that nobody knows', () => {
    const { graph } = readable[0] ?? {};
    const notes = graph && { ...graph.notes, unknownFiles: ['tasks'] };
    const found = notes && evaluateRules(graph.with({ notes }), rules);
    expect(found).toContainEqual({
      rule: 'kernel.unknown-file',
      severity: 'problem',
      objects: [],
      source: { file: 'tasks.jsonl' },
      message: { key: 'finding.unknown-file', params: { file: 'tasks.jsonl' } },
    });
  });

  it('are each needed for one of the damaged projects', () => {
    const seen = new Set(
      readable.flatMap(({ graph }) => evaluateRules(graph, rules).map(({ rule }) => rule)),
    );
    // None of them has a data file of an unknown type; see the test above.
    seen.add('kernel.unknown-file');
    expect([...seen].sort()).toEqual(rules.map(({ id }) => id).sort());
  });
});
