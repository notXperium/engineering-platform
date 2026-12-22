// Which boxes and lines a view shows. The rules stand in 01-datenschema.md,
// section 7.6, and in the plan of the stage (AP10, rule 4).

import {
  createGraph,
  keyOf as readKey,
  readProject,
  type Graph,
  type Id,
  type JsonObject,
  type Link,
  type ModelObject,
} from '@platform/core/model';
import {
  fixedId,
  loadSampleProject,
  referenceContributions,
  referenceSchema,
} from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { visibleModel } from '../state/visibility.ts';
import {
  DRAFT,
  liftToSiblings,
  openEndId,
  readStructure,
  type Layer,
  type MergedLine,
  type Structure,
  type StructureInput,
} from './structure.ts';
import { settingsOf, type GraphViewSettings } from './view-settings.ts';

const interfaces = { type: 'interface', ends: 'connects' };
const layers: readonly Layer[] = [
  { id: 'functions', types: ['function'], relations: ['realizes', 'depends-on'], side: 'left' },
  {
    id: 'requirements',
    types: ['requirement'],
    relations: ['satisfies', 'derives-from'],
    side: 'right',
  },
];

function sample(): Graph {
  const read = readProject(loadSampleProject(), referenceSchema);
  if (!read.ok) throw new Error('The sample project does not open');
  return read.graph;
}

const all = sample();
const idOf = (key: string, graph: Graph = all): Id => graph.objectsWithKey(key)[0]?.id ?? '';
const keyOf = (id: string): string => {
  const object = all.object(id);
  return (object && readKey(object)) ?? id;
};
const [tangara, mainboard, faceplate, enclosure] = ['EL-001', 'EL-002', 'EL-013', 'EL-018'].map(
  (key) => idOf(key),
) as [Id, Id, Id, Id];

function view(props: JsonObject = {}): GraphViewSettings {
  return settingsOf({
    id: fixedId(999),
    type: 'view',
    title: 'Test',
    props: { kind: 'graph', ...props },
  });
}
const closed = (...ids: readonly Id[]) =>
  Object.fromEntries(ids.map((id) => [id, { x: 0, y: 0, collapsed: true }]));

function read(
  props: JsonObject = {},
  more: Partial<StructureInput> = {},
  before?: Structure,
): Structure {
  return readStructure({ interfaces, graph: all, settings: view(props), layers, ...more }, before);
}
const lineOf = ({ lines }: Structure, id: string) => lines.find((line) => line.id === id);
const mergedLines = ({ lines }: Structure) =>
  lines.filter((line): line is MergedLine => line.kind === 'merged');
const between = (structure: Structure, a: string, b: string) =>
  structure.lines.filter(({ from, to }) => (from === a && to === b) || (from === b && to === a));

describe('the boxes of the sample project', () => {
  const structure = read();

  it('are its elements, one inside of the other, parents first', () => {
    const elements = [...structure.boxes.values()].filter(
      ({ object }) => object?.type === 'element',
    );
    expect(elements).toHaveLength(all.objects('element').length);
    const seen = new Set<string>();
    for (const { id, parent } of structure.boxes.values()) {
      if (parent !== undefined) expect(seen.has(parent)).toBe(true);
      seen.add(id);
    }
    expect(structure.boxes.get(mainboard)).toMatchObject({
      kind: 'frame',
      parent: tangara,
      childCount: 10,
      isRoot: false,
      isUnplaced: false,
    });
    expect(structure.boxes.get(tangara)).toMatchObject({ kind: 'frame', isRoot: true });
    expect(structure.boxes.get(idOf('EL-003'))).toMatchObject({ kind: 'box', parent: mainboard });
  });

  it('are gone inside of a collapsed one', () => {
    const { boxes } = read({ nodes: closed(mainboard) });
    expect(boxes.get(mainboard)).toMatchObject({ kind: 'collapsed', childCount: 10 });
    expect(boxes.has(idOf('EL-003'))).toBe(false);
    expect(boxes.has(idOf('EL-014'))).toBe(true);
  });

  it('stand on the canvas without a parent, and only without a scope', () => {
    const link = all.linksOf(faceplate, { type: 'contains', direction: 'in' })[0];
    const graph = all.with({ deleteLinks: [link?.id ?? ''] });
    const { boxes } = read({}, { graph });
    expect(boxes.get(faceplate)).toMatchObject({ parent: undefined, isUnplaced: true });
    expect(boxes.get(idOf('EL-014'))).toMatchObject({ parent: faceplate, isUnplaced: false });
    const scoped = read({ scope: mainboard }, { graph });
    expect(scoped.root).toBe(mainboard);
    expect([...scoped.boxes.values()].filter(({ parent }) => parent === undefined)).toHaveLength(1);
    expect(scoped.boxes.has(faceplate)).toBe(false);
  });

  it('open around an element that is being named, even a collapsed or an empty one', () => {
    const inCollapsed = read({ nodes: closed(mainboard) }, { draft: { parent: mainboard } });
    expect(inCollapsed.boxes.get(mainboard)?.kind).toBe('frame');
    expect(inCollapsed.boxes.get(DRAFT)).toMatchObject({ kind: 'draft', parent: mainboard });
    const leaf = idOf('EL-003');
    expect(read({}, { draft: { parent: leaf } }).boxes.get(leaf)?.kind).toBe('frame');
    expect(read({}, { draft: { parent: undefined } }).boxes.get(DRAFT)?.parent).toBeUndefined();
  });
});

describe('the lines of the sample project', () => {
  it('show an interface with two ends as one line with its short text', () => {
    const structure = read();
    expect(lineOf(structure, idOf('IF-006'))).toMatchObject({
      kind: 'interface',
      stands: idOf('IF-006'),
      from: idOf('EL-003'),
      to: idOf('EL-004'),
      style: 'data',
      label: 'UART between both controllers',
      hasArrow: false,
    });
    expect(lineOf(structure, idOf('IF-012'))).toMatchObject({ from: mainboard, to: faceplate });
  });

  it('show any other relation with an arrow, unless it reads the same both ways', () => {
    const [runsOn] = all.links('runs-on');
    const { graph, id } = withLink('relates-to', idOf('EL-016'), idOf('EL-017'));
    const structure = read({}, { graph });
    expect(lineOf(structure, runsOn?.id ?? '')).toMatchObject({
      kind: 'relation',
      relation: 'runs-on',
      hasArrow: true,
      label: undefined,
    });
    expect(lineOf(structure, id)).toMatchObject({ relation: 'relates-to', hasArrow: false });
    expect(
      structure.lines.some((line) => line.kind === 'relation' && line.relation === 'contains'),
    ).toBe(false);
  });

  it('lift what leads into a collapsed box to the two boxes next to each other', () => {
    const structure = read({ nodes: closed(faceplate) });
    // The ESP32 module lies in the mainboard, the display in the faceplate.
    const { graph } = withLink('depends-on', idOf('EL-003'), idOf('EL-014'));
    const lifted = read({ nodes: closed(faceplate) }, { graph });
    expect(
      between(lifted, mainboard, faceplate)
        .map(({ kind }) => kind)
        .toSorted(),
    ).toEqual(['interface', 'merged']);
    const [line] = mergedLines(lifted);
    expect(line).toMatchObject({ collapsed: [faceplate] });
    expect(line?.links.map(({ relation }) => relation)).toEqual(['depends-on']);
    // The flat cable ends at both boxes themselves and stays a line of its own.
    expect(lineOf(structure, idOf('IF-012'))?.kind).toBe('interface');
  });

  it('gather everything between the same two boxes in one line with its number', () => {
    const structure = read({ nodes: closed(mainboard) });
    const firmware = idOf('EL-021');
    const [line] = between(structure, mainboard, firmware);
    expect(line?.kind === 'merged' && line.links).toHaveLength(1);
    const { graph } = withLink('depends-on', firmware, idOf('EL-005'));
    const [more] = between(read({ nodes: closed(mainboard) }, { graph }), mainboard, firmware);
    expect(
      more?.kind === 'merged' && more.links.map(({ relation }) => relation).toSorted(),
    ).toEqual(['depends-on', 'runs-on']);
  });

  it('leave lines between two boxes that can be seen as they are', () => {
    const open = read();
    const structure = read({ nodes: closed(enclosure) });
    const kept = structure.lines.filter(({ kind, to }) => kind !== 'merged' && to !== enclosure);
    const shown = open.lines.filter(
      ({ from, to }) => structure.boxes.has(from) && structure.boxes.has(to),
    );
    expect(kept.length).toBeGreaterThan(10);
    expect(kept).toEqual(shown.filter(({ to }) => to !== enclosure));
  });

  it('are left out by a filter for relations', () => {
    const structure = read({ relations: ['runs-on'] });
    expect(new Set(structure.lines.map((line) => line.kind))).toEqual(new Set(['relation']));
    expect(structure.lines).toHaveLength(all.links('runs-on').length);
    expect([...structure.boxes.values()].some(({ kind }) => kind === 'junction')).toBe(false);
  });
});

describe('an interface with three ends or more', () => {
  const bus = idOf('IF-001');
  const screws = idOf('IF-013');

  it('is a point in the innermost box that holds all its ends', () => {
    const structure = read();
    expect(structure.boxes.get(bus)).toMatchObject({ kind: 'junction', parent: tangara });
    expect(structure.boxes.get(idOf('IF-011'))).toMatchObject({ parent: tangara });
    const legs = structure.lines.filter(({ from }) => from === bus);
    expect(legs.map(({ to }) => keyOf(to)).toSorted()).toEqual([
      'EL-003',
      'EL-004',
      'EL-007',
      'EL-015',
    ]);
    expect(legs.every((leg) => leg.kind === 'interface' && leg.stands === bus)).toBe(true);
  });

  it('ends at a collapsed box, with one line however many ends lie in it', () => {
    const structure = read({ nodes: closed(mainboard, enclosure) });
    const ends = (id: Id) =>
      structure.lines
        .filter(({ from }) => from === id)
        .map(({ to }) => keyOf(to))
        .toSorted();
    expect(ends(bus)).toEqual(['EL-002', 'EL-015']);
    expect(ends(screws)).toEqual(['EL-002', 'EL-013', 'EL-018']);
  });

  it('cannot be seen while its box is collapsed', () => {
    const inside = [...['EL-003', 'EL-004', 'EL-005'].map((key) => idOf(key))];
    const graph = withInterface(inside);
    expect(read({}, { graph }).boxes.get(fixedId(500))).toMatchObject({ parent: mainboard });
    const structure = read({ nodes: closed(mainboard) }, { graph });
    expect(structure.boxes.has(fixedId(500))).toBe(false);
    expect(structure.lines.some(({ from }) => from === fixedId(500))).toBe(false);
  });
});

describe('an interface with a single end', () => {
  it('stops at an open end next to its element', () => {
    const graph = withInterface([idOf('EL-003')]);
    const structure = read({}, { graph });
    const id = openEndId(fixedId(500));
    expect(structure.boxes.get(id)).toMatchObject({
      kind: 'open-end',
      parent: mainboard,
      at: idOf('EL-003'),
    });
    expect(lineOf(structure, fixedId(500))).toMatchObject({ from: idOf('EL-003'), to: id });
  });

  it('is not drawn while its element cannot be seen, or without any end', () => {
    const graph = withInterface([idOf('EL-003')]);
    const structure = read({ nodes: closed(mainboard) }, { graph });
    expect(structure.boxes.has(openEndId(fixedId(500)))).toBe(false);
    expect(lineOf(structure, fixedId(500))).toBeUndefined();
    expect(lineOf(read({}, { graph: withInterface([]) }), fixedId(500))).toBeUndefined();
  });
});

describe('layers', () => {
  it('add their objects outside of every box, with single lines only', () => {
    const structure = read({ layers: ['functions'], nodes: closed(mainboard) });
    const functions = [...structure.boxes.values()].filter(({ kind }) => kind === 'layer');
    expect(functions).toHaveLength(all.objects('function').length);
    expect(functions.every(({ parent, side }) => parent === undefined && side === 'left')).toBe(
      true,
    );
    // Four parts of the mainboard and the firmware play music: five links, none of them merged.
    const lines = structure.lines.filter(({ to }) => to === idOf('FN-001'));
    expect(lines.map(({ from }) => keyOf(from)).toSorted()).toEqual([
      'EL-002',
      'EL-002',
      'EL-002',
      'EL-002',
      'EL-021',
    ]);
    expect(lines.every(({ kind }) => kind === 'relation')).toBe(true);
  });

  it('draw only the relations that belong to them', () => {
    const without = [{ ...(layers[0] as Layer), relations: [] }];
    const structure = read({ layers: ['functions'] }, { layers: without });
    expect(structure.lines.some(({ to }) => to === idOf('FN-001'))).toBe(false);
  });

  it('link to each other', () => {
    const structure = read({ layers: ['functions', 'requirements'] });
    expect(between(structure, idOf('FN-005'), idOf('REQ-003'))).toHaveLength(1);
    expect(between(structure, idOf('REQ-002'), idOf('REQ-001'))).toHaveLength(1);
  });
});

describe('a filter for disciplines', () => {
  it('leaves the elements that have one of them, and the boxes around these', () => {
    const structure = read({ disciplines: ['mechanical'] });
    const keys = [...structure.boxes.keys()].map(keyOf);
    expect(keys).toContain('EL-019');
    // The mainboard is electronics only, but the headphone jack in it is not.
    expect(keys).toContain('EL-002');
    expect(keys).toContain('EL-009');
    expect(keys).not.toContain('EL-003');
    expect(keys).not.toContain('EL-013');
    for (const { from, to } of structure.lines) {
      expect(structure.boxes.has(from) && structure.boxes.has(to)).toBe(true);
    }
  });

  it('does not take what it leaves out for something collapsed', () => {
    const structure = read({ disciplines: ['mechanical'] });
    expect(mergedLines(structure)).toEqual([]);
  });
});

describe('a hidden module', () => {
  const modules = referenceContributions.map((module) => ({
    ...module,
    hideable: module.id === 'requirements',
  }));
  const hidden = all.with({ project: { ...all.project, modules: { hidden: ['requirements'] } } });
  const { graph } = visibleModel(hidden, modules);

  it('has neither boxes nor lines, even if the view asks for its layer', () => {
    const shown = read({ layers: ['requirements'] });
    expect([...shown.boxes.values()].some(({ side }) => side === 'right')).toBe(true);
    // The window hands over only the layers of visible modules.
    const [functions] = layers as [Layer];
    const structure = read({ layers: ['requirements'] }, { graph, layers: [functions] });
    expect([...structure.boxes.values()].some(({ side }) => side === 'right')).toBe(false);
    expect(
      structure.lines.some((line) => 'relation' in line && line.relation === 'satisfies'),
    ).toBe(false);
    expect(structure).toMatchObject({ lines: read({}, { graph: all }).lines });
  });
});

describe('what has not changed', () => {
  it('is the same object as before', () => {
    const before = read({ nodes: closed(faceplate) });
    const [object] = all.objectsWithKey('EL-003') as [ModelObject];
    const graph = all.with({ putObjects: [{ ...object, title: 'Renamed' }] });
    const after = read({ nodes: closed(faceplate) }, { graph }, before);
    expect(after.boxes).not.toBe(before.boxes);
    expect(after.lines).toBe(before.lines);
    for (const [id, box] of after.boxes) {
      if (id === object.id) expect(box.object?.title).toBe('Renamed');
      else expect(box).toBe(before.boxes.get(id));
    }
    // Something that no graph shows
    const note = { id: fixedId(700), type: 'note', title: 'A note' };
    const same = read(
      { nodes: closed(faceplate) },
      { graph: graph.with({ putObjects: [note] }) },
      after,
    );
    expect(same.boxes).toBe(after.boxes);
    expect(same.lines).toBe(after.lines);
  });
});

describe('liftToSiblings', () => {
  const parents = new Map([
    ['b', 'a'],
    ['c', 'b'],
    ['d', 'c'],
    ['e', 'b'],
  ]);
  it.each([
    ['d', 'e', ['c', 'e']],
    ['c', 'e', ['c', 'e']],
    ['d', 'x', ['a', 'x']],
    ['b', 'd', ['b', 'd']],
    ['d', 'b', ['d', 'b']],
  ])('%s and %s', (a, b, expected) => {
    expect(liftToSiblings(parents, a, b)).toEqual(expected);
  });
});

// -------------------------------------------------------- any model, any state

interface Model {
  readonly graph: Graph;
  readonly closed: readonly Id[];
}

/** A tree of elements with interfaces and other links, and some of its boxes collapsed. */
const model: fc.Arbitrary<Model> = fc
  .record({
    parents: fc.array(fc.nat(), { minLength: 1, maxLength: 24 }),
    links: fc.array(fc.tuple(fc.nat(), fc.nat(), fc.constantFrom('depends-on', 'relates-to')), {
      maxLength: 25,
    }),
    interfaces: fc.array(fc.array(fc.nat(), { maxLength: 5 }), { maxLength: 10 }),
    unplaced: fc.nat({ max: 2 }),
    closed: fc.array(fc.nat(), { maxLength: 10 }),
  })
  .map(({ parents, links, interfaces, unplaced, closed: chosen }) => {
    const count = parents.length + 1;
    const element = (number: number) => fixedId((number % count) + 1);
    const objects: ModelObject[] = Array.from({ length: count }, (_, index) => ({
      id: fixedId(index + 1),
      type: 'element',
      title: `Element ${String(index)}`,
    }));
    const found = new Map<string, Link>();
    const put = (type: string, source: Id, target: Id) => {
      const name = `${type} ${[source, target].toSorted().join(' ')}`;
      if (source === target || found.has(name)) return;
      found.set(name, { id: fixedId(1000 + found.size), type, source, target });
    };
    for (const [index, parent] of parents.entries()) {
      // The first ones after the root stand on the canvas.
      if (index >= unplaced)
        put('contains', fixedId((parent % (index + 1)) + 1), fixedId(index + 2));
    }
    for (const [source, target, type] of links) put(type, element(source), element(target));
    for (const [index, ends] of interfaces.entries()) {
      const id = fixedId(500 + index);
      objects.push({ id, type: 'interface', title: `Interface ${String(index)}` });
      for (const end of ends) put('connects', id, element(end));
    }
    const project = { formatVersion: 1, id: fixedId(0), title: 'Any', root: fixedId(1) };
    return {
      graph: createGraph({ schema: referenceSchema, project, objects, links: [...found.values()] }),
      closed: chosen.map(element),
    };
  });

/** Without the code under test: can this element be seen? */
function canBeSeen(graph: Graph, closedBoxes: ReadonlySet<Id>, id: Id): boolean {
  return graph.reachable(id, 'contains', 'in').every((box) => !closedBoxes.has(box.id));
}

describe('for any model and whatever is collapsed', () => {
  const settings = ({ closed: ids }: Model) => view({ nodes: closed(...ids) });

  it('shows exactly the elements around which nothing is collapsed', async () => {
    await fc.assert(
      fc.property(model, (one) => {
        const { boxes } = readStructure({
          interfaces,
          graph: one.graph,
          settings: settings(one),
          layers,
        });
        const shut = new Set(one.closed);
        for (const { id } of one.graph.objects('element')) {
          expect(boxes.has(id)).toBe(canBeSeen(one.graph, shut, id));
        }
      }),
    );
  });

  it('no line ends at a box that is not there', async () => {
    await fc.assert(
      fc.property(model, (one) => {
        const { boxes, lines } = readStructure({
          interfaces,
          graph: one.graph,
          settings: settings(one),
          layers,
        });
        const ids = new Set<string>();
        for (const { id, from, to } of lines) {
          expect(boxes.has(from) && boxes.has(to)).toBe(true);
          expect(from).not.toBe(to);
          expect(ids.has(id)).toBe(false);
          ids.add(id);
        }
      }),
    );
  });

  it('every link stands once: on its own between two boxes, or counted in a merged line', async () => {
    await fc.assert(
      fc.property(model, (one) => {
        const { graph } = one;
        const structure = readStructure({ interfaces, graph, settings: settings(one), layers });
        const shut = new Set(one.closed);
        const pairs = [
          ...[...graph.links('depends-on'), ...graph.links('relates-to')].map((link) => ({
            id: link.id,
            ends: [link.source, link.target] as const,
          })),
          ...graph.objects('interface').flatMap(({ id }) => {
            const ends = graph.linksOf(id, { type: 'connects' }).map(({ target }) => target);
            return ends.length === 2 ? { id, ends: ends as unknown as readonly [Id, Id] } : [];
          }),
        ];
        const standing = structure.lines.flatMap((line) =>
          line.kind === 'merged' ? line.links.map(({ stands }) => stands) : [],
        );
        for (const { id, ends } of pairs) {
          const [a, b] = ends.map((end) => structure.standIn(end)) as [string, string];
          const isSeen = ends.every((end) => canBeSeen(graph, shut, end));
          const single = structure.lines.filter((line) => line.id === id).length;
          const merged = standing.filter((one) => one === id).length;
          expect([single, merged]).toEqual(a === b ? [0, 0] : isSeen ? [1, 0] : [0, 1]);
        }
      }),
    );
  });

  it('a merged line joins two boxes in the same frame, or one with what is in it', async () => {
    await fc.assert(
      fc.property(model, (one) => {
        const { graph } = one;
        const structure = readStructure({ interfaces, graph, settings: settings(one), layers });
        for (const { from, to, links, collapsed } of mergedLines(structure)) {
          const [a, b] = [from, to].map((id) => structure.boxes.get(id));
          const isAround = (outer: string, inner: string) =>
            graph.reachable(inner, 'contains', 'in').some(({ id }) => id === outer);
          expect(a?.parent === b?.parent || isAround(from, to) || isAround(to, from)).toBe(true);
          expect(links.length).toBeGreaterThan(0);
          expect(collapsed.length).toBeGreaterThan(0);
          for (const id of collapsed) expect(structure.boxes.get(id)?.kind).toBe('collapsed');
        }
      }),
    );
  });
});

function withLink(type: string, source: Id, target: Id) {
  const id = fixedId(600);
  return { id, graph: all.with({ putLinks: [{ id, type, source, target }] }) };
}

/** The sample with one more interface that has these ends. */
function withInterface(ends: readonly Id[]): Graph {
  const id = fixedId(500);
  return all.with({
    putObjects: [{ id, type: 'interface', title: 'Test' }],
    putLinks: ends.map((target, index) => ({
      id: fixedId(501 + index),
      type: 'connects',
      source: id,
      target,
    })),
  });
}
