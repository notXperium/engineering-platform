import {
  composeSchema,
  evaluateRules,
  readProject,
  type SchemaContribution,
} from '@platform/core/model';
import type { ArchitectureConstraint } from '@platform/module-architecture/engine';
import {
  brokenProjectNames,
  CommandBench,
  loadBrokenProject,
  loadSampleProject,
  openProject,
  referenceSchema,
  textRefs,
} from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { moduleEngines, moduleModels } from './modules.ts';

const commands = moduleEngines.flatMap((engine) => engine.commands ?? []);
const rules = moduleModels.flatMap((model) => model.rules ?? []);
const queries = moduleModels.flatMap((model) => model.queries ?? []);

const benchOfAll = (): CommandBench =>
  new CommandBench({
    graph: openProject(loadSampleProject()),
    commands,
    modules: moduleModels,
  });

const repeated = (names: readonly string[]): readonly string[] =>
  names.filter((name, index) => names.indexOf(name) !== index);

describe('the schema of all modules together', () => {
  it('is the reference schema, field by field', () => {
    expect(composeSchema(moduleModels)).toStrictEqual({ ok: true, schema: referenceSchema });
  });

  // composeSchema refuses every name that is given twice, so the test above
  // fails in that case. Here is the proof, with each kind of name.
  it.each<[string, Partial<SchemaContribution>]>([
    ['type', { types: referenceSchema.types.slice(0, 1) }],
    ['relation', { relations: referenceSchema.relations.slice(0, 1) }],
    ['metric', { metrics: referenceSchema.metrics.slice(0, 1) }],
  ])('does not come about if a %s has the name of another one', (what, given) => {
    const composed = composeSchema([...moduleModels, { id: 'other', kind: 'optional', ...given }]);
    expect(composed).toMatchObject({ ok: false });
    expect(composed.ok ? [] : composed.problems).toContainEqual(
      expect.objectContaining({ code: 'duplicate', module: 'other', what }),
    );
  });
});

describe('the modules', () => {
  it('are the same for reading and for changing', () => {
    const ids = moduleModels.map(({ id }) => id);
    expect(ids).toEqual(['kernel', 'architecture', 'requirements']);
    expect(moduleEngines.map(({ id }) => id)).toEqual(ids);
    const required = moduleModels.flatMap((model) => model.requires ?? []);
    expect(required.filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('put their own name on everything they bring', () => {
    for (const { id, types = [], relations = [] } of moduleModels) {
      const owners = [...types, ...relations].map(({ module }) => module);
      expect([...new Set(owners)]).toEqual([id]);
    }
    for (const { id, commands: own = [] } of moduleEngines) {
      expect([...new Set(own.map(({ module }) => module))]).toEqual([id]);
    }
  });

  it('give no name twice to a command, a rule or a query', () => {
    expect(repeated(commands.map(({ name }) => name))).toEqual([]);
    expect(repeated(rules.map(({ id }) => id))).toEqual([]);
    expect(repeated(queries.map(({ name }) => name))).toEqual([]);
  });

  it('can be hidden only where the concept allows it', () => {
    const bench = benchOfAll();
    bench.run('project.setModules', { hidden: ['requirements'] });
    for (const id of ['kernel', 'architecture']) {
      expect(bench.refusal('project.setModules', { hidden: [id] })).toMatchObject({
        issues: [{ code: 'module-not-hideable' }],
      });
    }
  });

  // The bench refuses a step whose text "Undo: ..." is not in the list of
  // texts; the tests of "texts" compare that list with the collection.
  it('have a text for every command', () => {
    const bench = benchOfAll();
    const id = (name: string): string => bench.find(name).id;
    const calls: readonly (readonly [string, object])[] = [
      ['project.update', { title: 'Other' }],
      ['project.setModules', { hidden: ['requirements'] }],
      ['object.create', { type: 'function', title: 'Glow' }],
      ['object.update', { id: id('EL-003'), patch: { title: 'Radio' } }],
      ['object.update', { id: id('EL-003'), patch: { description: 'Radio' } }],
      ['object.update', { id: id('REQ-001'), patch: { status: 'draft' } }],
      ['object.delete', { ids: [id('FN-003')] }],
      ['link.create', { type: 'depends-on', source: id('EL-003'), target: id('EL-004') }],
      [
        'link.update',
        { id: bench.graph.links('connects')[0]?.id, patch: { props: { port: 'J' } } },
      ],
      ['link.delete', { ids: [bench.graph.links('concerns')[0]?.id] }],
      ['view.setNodes', { view: id('System graph'), nodes: { [id('EL-005')]: { x: 1, y: 1 } } }],
      ['note.create', { text: 'New' }],
      ['element.create', { title: 'New' }],
      ['element.move', { id: id('EL-012'), parent: null }],
      ['element.delete', { id: id('EL-012'), children: 'lift' }],
      ['interface.connect', { from: id('EL-003'), to: id('EL-004'), title: 'New' }],
      ['requirement.derive', { from: id('REQ-001'), title: 'New' }],
    ];
    const names = new Set(calls.map(([name]) => name));
    expect([...names].sort()).toEqual(commands.map(({ name }) => name).sort());
    for (const [name, input] of calls) bench.run(name, input);
  });

  it('have a text for every reason and every finding', () => {
    // A new reason has to be added here, or this does not compile.
    const reasons: Record<ArchitectureConstraint, true> = {
      'not-an-element': true,
      'into-itself': true,
      'into-own-child': true,
    };
    const texts = new Set(textRefs.map(({ key }) => key));
    const damaged = brokenProjectNames().flatMap((name) => {
      const read = readProject(loadBrokenProject(name), referenceSchema);
      return read.ok ? [read.graph] : [];
    });
    const bench = benchOfAll();
    bench.run('object.create', { type: 'interface', title: 'Draft' });
    const found = [...damaged, bench.graph]
      .flatMap((graph) => evaluateRules(graph, rules))
      .map(({ message }) => message.key);
    expect(found).toContain('finding.unplaced-element');
    expect(found).toContain('finding.interface-ends');
    const named = Object.keys(reasons).map((code) => `error.constraint.${code}`);
    expect([...named, ...found].filter((key) => !texts.has(key))).toEqual([]);
  });

  it('run together in a batch, with names for what is new', () => {
    const bench = benchOfAll();
    const parent = bench.find('EL-002').id;
    const view = bench.find('System graph').id;
    const position = { view, x: 1, y: 2 };
    bench.run('batch', {
      commands: [
        { name: 'element.create', input: { id: '$new:a', title: 'A', parent, position } },
        { name: 'element.create', input: { id: '$new:b', title: 'B', parent: '$new:a' } },
        { name: 'interface.connect', input: { from: '$new:a', to: '$new:b', title: 'AB' } },
        { name: 'note.create', input: { text: 'Both', about: ['$new:a', '$new:b'] } },
        { name: 'element.move', input: { id: '$new:b', parent } },
        { name: 'element.delete', input: { id: '$new:a', children: 'lift' } },
      ],
    });
    expect(bench.find('EL-024').title).toBe('B');
    expect(bench.graph.linksOf(bench.find('Both').id)).toHaveLength(1);
    expect(bench.graph.objectsWithKey('IF-014')).toEqual([]);
  });
});
