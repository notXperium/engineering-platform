// What a link may lead to (AP8: I7): the types against the table in
// 01-datenschema.md, section 8; the objects against what the service says.

import {
  allowsType,
  createGraph,
  otherEnd,
  readProject,
  type GraphReader,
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
import { createServiceClient, type ServiceClient } from '../service-client.ts';
import {
  isWanted,
  linkInput,
  linkedObjects,
  nameOfSide,
  readingOf,
  searchTextOf,
  sidesOf,
  targetsFor,
} from './link-choices.ts';

const files = loadSampleProject();
const read = readProject(files, referenceSchema);
if (!read.ok) throw new Error(read.problem.code);
const { graph } = read;
const types = ['element', 'function', 'interface', 'requirement', 'note'];

const side = (type: string, name: string) => {
  const found = sidesOf(referenceSchema, type).find((one) => nameOfSide(one) === name);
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
      types.map((type) => [type, sidesOf(referenceSchema, type).map(readingOf)]),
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
      sidesOf(referenceSchema, type)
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

describe('what a link may lead to', () => {
  const far = (type: string, name: string): readonly string[] => {
    const { relation, direction } = side(type, name);
    const end = direction === 'out' ? relation.to : relation.from;
    return referenceSchema.types
      .map(({ id }) => id)
      .filter((id) => allowsType(referenceSchema, end, id));
  };
  const any = ['element', 'function', 'interface', 'requirement', 'note'].toSorted();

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
    for (const one of sidesOf(referenceSchema, type)) {
      const offered = new Set(targetsFor(graph, [own.id], one).map(({ id }) => id));
      const accepted: string[] = [];
      for (const { id } of graph.objects()) {
        const command = { name: 'link.create', input: linkInput(one, own.id, id) };
        const answer = await client.call('session.preview', { sessionId, commands: [command] });
        if (answer.ok && answer.result.issues.length === 0) accepted.push(id);
      }
      expect([...offered].toSorted(), nameOfSide(one)).toEqual(accepted.toSorted());
    }
  });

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
