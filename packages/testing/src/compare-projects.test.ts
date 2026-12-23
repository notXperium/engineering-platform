// The acceptance of the stage rests on this comparison (AP12, Z6): one link, one
// title or one property that is different has to be told, and where it is.

import {
  descriptionOf,
  keyOf,
  propsOf,
  titleOf,
  type Graph,
  type JsonObject,
  type JsonValue,
  type ModelObject,
} from '@platform/core/model';
import { describe, expect, it } from 'vitest';
import { differencesBetween } from './compare-projects.ts';
import { fixedId } from './fixed-ports.ts';
import { sampleWith } from './sample-over-protocol.ts';

const sample = sampleWith();

/** The same content; every identifier is another one, also inside of properties. */
function withOtherIds(): Graph {
  const all = [...sample.objects(), ...sample.links(), sample.project];
  return sampleWith(new Map(all.map(({ id }, at) => [id, fixedId(500_000 - at)])));
}
const called = (name: string, graph = sample): ModelObject => {
  const object = graph.objects().find((each) => keyOf(each) === name || titleOf(each) === name);
  if (!object) throw new Error(`Nothing is called ${name}.`);
  return object;
};
const linkFrom = (source: string, type: string, target: string) => {
  const [link] = sample
    .linksOf(called(source).id, { type, direction: 'out' })
    .filter((each) => each.target === called(target).id);
  if (!link) throw new Error(`There is no such link.`);
  return link;
};
const changed = (name: string, change: JsonObject) =>
  sample.with({ putObjects: [{ ...called(name), ...change }] });
const props = (name: string, change: JsonObject) =>
  changed(name, { props: { ...propsOf(called(name)), ...change } });

describe('the comparison with the sample project', () => {
  it('finds nothing in the same content with other identifiers', () => {
    const other = withOtherIds();
    expect(other.objects()[0]?.id).not.toBe(sample.objects()[0]?.id);
    expect(differencesBetween(other, sample)).toEqual([]);
  });

  it.each<[string, Graph, string]>([
    [
      'a link that is missing',
      sample.with({ deleteLinks: [linkFrom('IF-001', 'connects', 'EL-007').id] }),
      'connects from interface IF-001 to element EL-007: is missing',
    ],
    [
      'a link too many',
      sample.with({
        putLinks: [
          {
            id: fixedId(1),
            type: 'relates-to',
            source: called('FN-001').id,
            target: called('FN-002').id,
          },
        ],
      }),
      'relates-to from function FN-001 to function FN-002: does not belong here',
    ],
    [
      'what a link says about its end',
      sample.with({
        putLinks: [{ ...linkFrom('IF-001', 'connects', 'EL-007'), props: { role: 'peripheral' } }],
      }),
      'connects from interface IF-001 to element EL-007: props.port is missing instead of "address 0x1A"',
    ],
    [
      'a title',
      changed('REQ-010', { title: 'Outer dimensions' }),
      'requirement REQ-010: title is "Outer dimensions" instead of ' +
        '"Outer dimensions of at most 57.4 × 101.1 × 22.1 mm"',
    ],
    [
      'the title of a note, which is its name',
      changed('Case.FCStd needs FreeCAD 0.21', { title: 'Case.FCStd' }),
      'note Case.FCStd: does not belong here',
    ],
    [
      'a status',
      changed('REQ-004', { status: 'approved' }),
      'requirement REQ-004: status is "approved" instead of "draft"',
    ],
    [
      'a property',
      props('EL-012', { quantity: 3 }),
      'element EL-012: props.quantity is 3 instead of 2',
    ],
    [
      'a property that is missing',
      props('EL-001', { metrics: {} }),
      'element EL-001: props.metrics.mass.value is missing instead of 150',
    ],
    [
      'the order in a list',
      props('Requirements by priority', {
        columns: [
          { field: 'title', width: 380 },
          { field: 'key', width: 90 },
        ],
      }),
      'view Requirements by priority: props.columns is [{"field":"title","width":380},{"field":"key"',
    ],
    [
      'a line break in a description',
      changed('Netlist exports are older than the schematics', {
        description: (
          descriptionOf(called('Netlist exports are older than the schematics')) ?? ''
        ).replace('\n', ' '),
      }),
      'note Netlist exports are older than the schematics: description is "The XML',
    ],
    [
      'where a box stands',
      props('System graph', {
        nodes: {
          ...(propsOf(called('System graph'))['nodes'] as JsonObject),
          [called('EL-003').id]: { x: 21, y: 40 },
        },
      }),
      'view System graph: props.nodes.element EL-003.x is 21 instead of 20',
    ],
    [
      'the order of a table',
      props('Requirements by priority', { sort: [{ dir: 'desc', field: 'key' }] }),
      'view Requirements by priority: props.sort is [{"dir":"desc","field":"key"}] instead of',
    ],
    [
      'a second object with the same name',
      sample.with({ putObjects: [{ ...called('FN-001'), id: fixedId(2) }] }),
      'function FN-001, number 2: does not belong here',
    ],
    [
      'the variant at an object',
      changed('EL-016', { variants: [called('2-pin battery').id] }),
      'element EL-016: variants is ["variant 2-pin battery"] instead of ["variant 3-pin battery"]',
    ],
    [
      'the description of the project',
      sample.with({ project: { ...sample.project, description: 'Another one' } }),
      'the project: description is "Another one" instead of',
    ],
  ])('tells %s', (_what, other, sentence) => {
    expect(
      differencesBetween(other, sample).map((line) => line.slice(0, sentence.length)),
    ).toContain(sentence);
    // Seen from the other side it is a difference as well.
    expect(differencesBetween(sample, other)).not.toEqual([]);
  });

  it('leaves out variants and positions if it is told to, and nothing else', () => {
    const variants = sample.objects('variant').map(({ id }) => id);
    const { kind, layers } = propsOf(called('System graph')) as Record<string, JsonValue>;
    const [battery, other, sensor] = ['EL-016', 'EL-017', 'REQ-004'].map((name) => {
      const entries = Object.entries(called(name)).filter(([field]) => field !== 'variants');
      return Object.fromEntries(entries) as unknown as ModelObject;
    }) as [ModelObject, ModelObject, ModelObject];
    const plain = sample.with({
      putObjects: [battery, other, sensor, { ...called('System graph'), props: { kind, layers } }],
      deleteObjects: variants,
    });
    const without = { variants: true, positions: true };
    expect(differencesBetween(plain, sample, { without })).toEqual([]);
    expect(differencesBetween(plain, sample)).toHaveLength(2 + 3 + nodesOfSample());
    const title = { putObjects: [{ ...battery, title: 'Battery' }] };
    expect(differencesBetween(plain.with(title), sample, { without })).toEqual([
      'element EL-016: title is "Battery" instead of "Battery (3-pin)"',
    ]);
  });
});

/** Each number and each "collapsed" is a difference of its own. */
function nodesOfSample(): number {
  const nodes = propsOf(called('System graph'))['nodes'] as Record<string, JsonObject>;
  return Object.values(nodes).reduce((sum, node) => sum + Object.keys(node).length, 0);
}
