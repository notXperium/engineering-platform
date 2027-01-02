// What a link may lead to (AP8: I7): the types against the table in
// 01-datenschema.md, section 8; the objects against what the service says.

import {
  allowsType,
  createGraph,
  otherEnd,
  readProject,
  type GraphReader,
  type JsonObject,
  type ModelObject,
} from '@platform/core/model';
import {
  createChannelPair,
  createStandInService,
  fixedId,
  loadSampleProject,
  referenceSchema,
} from '@platform/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import { isObject } from '../fields/field.ts';
import { createServiceClient, type ServiceClient } from '../service-client.ts';
import type { LinkLook } from '@platform/extension-api/ui';
import {
  commandFor,
  hasTargets,
  isWanted,
  filterOf,
  linkedObjects,
  nameOfSide,
  readingOf,
  searchTextOf,
  sidesOf,
  targetsFor,
} from './link-choices.ts';

/** With an element that nobody has placed: only that one can still be put into another. */
const files = { ...loadSampleProject() };
files['data/elements.jsonl'] += `${JSON.stringify({
  id: fixedId(950_000),
  type: 'element',
  key: 'EL-023',
  title: 'Loose part',
})}\n`;
const read = readProject(files, referenceSchema);
if (!read.ok) throw new Error(read.problem.code);
const { graph } = read;
const types = ['element', 'function', 'interface', 'requirement', 'note'];

/** What the modules say about their links, as far as this file needs it. */
const looks: readonly LinkLook[] = [
  {
    relation: 'contains',
    direction: 'in',
    order: 1,
    // Stands for "element.move": out of the old one and into the new one, in one step.
    move: (object, other) => {
      const [link] = graph.linksOf(object, { type: 'contains', direction: 'in' });
      const out = link ? [{ name: 'link.delete', input: { ids: [link.id] } }] : [];
      const into = other
        ? [{ name: 'link.create', input: { type: 'contains', source: other, target: object } }]
        : [];
      return { name: 'batch', input: { commands: [...out, ...into] } };
    },
  },
  { relation: 'contains', direction: 'out', order: 2 },
  { relation: 'connects', direction: 'out', order: 3, wantedBy: ['interface'] },
  { relation: 'connects', direction: 'in', order: 4, detail: 'props.role' },
  { relation: 'runs-on', direction: 'out', order: 5 },
  { relation: 'runs-on', direction: 'in', order: 6 },
  { relation: 'realizes', direction: 'out', order: 7 },
  { relation: 'realizes', direction: 'in', order: 8, wantedBy: ['function'] },
  { relation: 'satisfies', direction: 'out', order: 9 },
  { relation: 'satisfies', direction: 'in', order: 10, wantedBy: ['requirement'] },
  { relation: 'derives-from', direction: 'out', order: 11, wantedBy: ['requirement'] },
  { relation: 'derives-from', direction: 'in', order: 12 },
  { relation: 'depends-on', direction: 'out', order: 13 },
  { relation: 'depends-on', direction: 'in', order: 14 },
  { relation: 'relates-to', direction: 'out', order: 15 },
  { relation: 'concerns', direction: 'out', order: 16 },
  { relation: 'concerns', direction: 'in', order: 17 },
];

const side = (type: string, name: string) => {
  const found = sidesOf(referenceSchema, type, looks).find((one) => nameOfSide(one) === name);
  if (!found) throw new Error(`No ${name}`);
  return found;
};
const byKey = (key: string): ModelObject => {
  const [found] = graph.objectsWithKey(key);
  if (!found) throw new Error(`No ${key}`);
  return found;
};

describe('the ways to link an object', () => {
  it('are those of the schema, in the order of the pattern, as each end reads them', () => {
    const readings = Object.fromEntries(
      types.map((type) => [type, sidesOf(referenceSchema, type, looks).map(readingOf)]),
    );
    const general = ['Depends on', 'Required by', 'Relates to'];
    expect(readings).toEqual({
      element: [
        ...['Part of', 'Contains', 'Interfaces', 'Runs on', 'Hosts', 'Realizes', 'Satisfies'],
        ...general,
        'Notes',
      ],
      function: ['Realized by', 'Satisfies', ...general, 'Notes'],
      interface: ['Connects', ...general, 'Notes'],
      requirement: ['Satisfied by', 'Derived from', 'Refined by', ...general, 'Notes'],
      note: [...general, 'About', 'Notes'],
    });
  });

  it('begin without a link only where its absence means something (11.5)', () => {
    const wanted = types.flatMap((type) =>
      sidesOf(referenceSchema, type, looks)
        .filter((one) => isWanted(type, one))
        .map((one) => `${type}: ${readingOf(one)}`),
    );
    expect(wanted).toEqual([
      'function: Realized by',
      'interface: Connects',
      'requirement: Satisfied by',
      'requirement: Derived from',
    ]);
  });

  it('say what is looked for (8.9)', () => {
    const text = (type: string, name: string, count = 1) =>
      searchTextOf(referenceSchema, side(type, name), type, count);
    expect(text('requirement', 'satisfies.in')).toBe(
      'Elements and functions that can satisfy this requirement',
    );
    expect(text('element', 'contains.in')).toBe('Elements that can contain this element');
    expect(text('interface', 'connects.out')).toBe('Elements that this interface can connect');
    expect(text('element', 'depends-on.out', 3)).toBe(
      'Objects that these 3 elements can depend on',
    );
  });
});

describe('what a module does not say', () => {
  it('leaves the order of the schema, no empty groups and no other command', () => {
    const plain = sidesOf(referenceSchema, 'element');
    expect(plain).toHaveLength(sidesOf(referenceSchema, 'element', looks).length);
    expect(plain.map(({ relation }) => referenceSchema.relations.indexOf(relation))).toEqual(
      plain
        .map(({ relation }) => referenceSchema.relations.indexOf(relation))
        .toSorted((a, b) => a - b),
    );
    expect(
      types.some((type) => sidesOf(referenceSchema, type).some((one) => isWanted(type, one))),
    ).toBe(false);
  });
});

describe('what a link may lead to', () => {
  const far = (type: string, name: string): readonly string[] => {
    const { relation, direction } = side(type, name);
    const end = direction === 'out' ? relation.to : relation.from;
    return referenceSchema.types
      .map(({ id }) => id)
      .filter((id) => allowsType(referenceSchema, end, id));
  };
  const any = ['artifact', 'element', 'function', 'interface', 'requirement', 'note'].toSorted();

  it.each([
    ['element', 'contains.in', ['element']],
    ['element', 'contains.out', ['element']],
    ['element', 'realizes.out', ['function']],
    ['function', 'realizes.in', ['element']],
    ['interface', 'connects.out', ['element']],
    ['element', 'connects.in', ['interface']],
    ['element', 'runs-on.out', ['element']],
    ['element', 'runs-on.in', ['element']],
    ['element', 'satisfies.out', ['requirement']],
    ['function', 'satisfies.out', ['requirement']],
    ['requirement', 'satisfies.in', ['element', 'function']],
    ['requirement', 'derives-from.out', ['requirement']],
    ['requirement', 'derives-from.in', ['requirement']],
    ['note', 'depends-on.out', any],
    ['interface', 'depends-on.in', any],
    ['requirement', 'relates-to.out', any],
    ['element', 'concerns.in', ['note']],
    ['note', 'concerns.out', [...any, 'variant', 'view'].toSorted()],
  ])('has the types of the table: %s, %s', (type, name, expected) => {
    expect(far(type, name).toSorted()).toEqual(expected);
  });

  let client: ServiceClient;
  let sessionId: string;
  beforeAll(async () => {
    const pair = createChannelPair();
    createStandInService({ projects: [{ files }] }).serve(pair.service);
    client = createServiceClient(pair.client);
    const opened = await client.call('projects.open', { projectId: graph.project.id });
    if (!opened.ok) throw new Error('The project does not open');
    ({ sessionId } = opened.result);
  });

  // For each type an object in the middle of things.
  it.each([
    ['element', 'EL-002'],
    ['element', 'EL-001'],
    ['element', 'EL-021'],
    ['function', 'FN-001'],
    ['interface', 'IF-001'],
    ['requirement', 'REQ-002'],
    ['requirement', 'REQ-004'],
  ])('is offered exactly if the service accepts it: %s %s', async (type, key) => {
    const own = byKey(key);
    for (const one of sidesOf(referenceSchema, type, looks)) {
      const offered = new Set(targetsFor(graph, [own.id], one).map(({ id }) => id));
      const accepted: string[] = [];
      for (const { id } of graph.objects()) {
        // To put it where it is already changes nothing, so it is not offered.
        const isThere =
          one.look?.move &&
          graph.linksOf(own.id, filterOf(one)).some((link) => otherEnd(link, own.id) === id);
        if (isThere) continue;
        const command = commandFor(one, own.id, id);
        const answer = await client.call('session.preview', { sessionId, commands: [command] });
        if (answer.ok && answer.result.issues.length === 0) accepted.push(id);
      }
      expect([...offered].toSorted(), nameOfSide(one)).toEqual(accepted.toSorted());
    }
  });

  // As a whole: what each of them could have alone may be too much for the other end.
  it.each([
    ['EL-019', 'EL-020'],
    ['EL-002', 'EL-018'],
    ['FN-001', 'FN-002'],
    ['IF-001', 'IF-002'],
    ['REQ-001', 'REQ-004'],
    ['EL-019', 'FN-002'],
    ['IF-001', 'REQ-004'],
  ])(
    'is offered to two objects exactly if the service accepts the step: %s %s',
    async (...keys) => {
      const own = keys.map(byKey);
      const [first, second] = own.map(({ type }) => sidesOf(referenceSchema, type, looks));
      const names = new Set(second?.map(nameOfSide));
      const common = (first ?? []).filter((one) => names.has(nameOfSide(one)));
      expect(common.length).toBeGreaterThan(2);
      for (const one of common) {
        const offered = targetsFor(
          graph,
          own.map(({ id }) => id),
          one,
        ).map(({ id }) => id);
        const accepted: string[] = [];
        for (const { id } of graph.objects()) {
          const isThere =
            one.look?.move &&
            own.every((object) =>
              graph
                .linksOf(object.id, filterOf(one))
                .some((link) => otherEnd(link, object.id) === id),
            );
          if (isThere) continue;
          const commands = own.map((object) => commandFor(one, object.id, id));
          // A batch holds no other batch; the stand-in for "element.move" is one.
          const flat = commands.flatMap(({ name, input }): readonly JsonObject[] =>
            name === 'batch' && isObject(input)
              ? (input['commands'] as readonly JsonObject[])
              : [{ name, input }],
          );
          const batch = { name: 'batch', input: { commands: flat } };
          const answer = await client.call('session.preview', { sessionId, commands: [batch] });
          if (answer.ok && answer.result.issues.length === 0) accepted.push(id);
        }
        expect(offered.toSorted(), nameOfSide(one)).toEqual(accepted.toSorted());
        expect(
          hasTargets(
            graph,
            own.map(({ id }) => id),
            one,
          ),
        ).toBe(accepted.length > 0);
      }
    },
  );

  it('must be allowed for each of several objects', () => {
    const [a, b] = [byKey('REQ-001').id, byKey('REQ-009').id];
    const way = side('requirement', 'satisfies.in');
    const both = targetsFor(graph, [a, b], way).map(({ id }) => id);
    const each = [a, b].map((one) => new Set(targetsFor(graph, [one], way).map(({ id }) => id)));
    expect(both.length).toBeGreaterThan(0);
    expect(both.length).toBeLessThan(
      graph.objects('element').length + graph.objects('function').length,
    );
    expect(both.every((id) => each.every((ids) => ids.has(id)))).toBe(true);
  });

  it('stands in the order of the keys, whenever it was made', () => {
    const link = (last: number, target: string) => ({
      id: fixedId(900 + last),
      type: 'realizes',
      source: byKey('EL-002').id,
      target: byKey(target).id,
    });
    const made = createGraph({
      schema: referenceSchema,
      project: graph.project,
      objects: graph.objects(),
      links: [link(1, 'FN-007'), link(2, 'FN-001'), link(3, 'FN-003')],
    });
    const keys = (reader: GraphReader) =>
      linkedObjects(reader, byKey('EL-002').id, side('element', 'realizes.out')).map(
        ({ link: one, other }) => {
          expect(otherEnd(one, byKey('EL-002').id)).toBe(other.id);
          return other.key;
        },
      );
    expect(keys(made)).toEqual(['FN-001', 'FN-003', 'FN-007']);
  });
});
