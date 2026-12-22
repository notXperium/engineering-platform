// What holds for every graph view, whatever the model and the view say: layers,
// a filter for disciplines, a part of the device as scope, collapsed boxes, and
// interfaces with any number of ends. What is expected is worked out here on its
// own, from the words of 01-datenschema.md, 7.6, and of the plan (AP10, rule 4).

import {
  createGraph,
  type Graph,
  type Id,
  type Link,
  type ModelObject,
} from '@platform/core/model';
import { fixedId, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { readStructure, type Layer, type MergedLine } from './structure.ts';
import { settingsOf } from './view-settings.ts';

const layers: readonly Layer[] = [
  { id: 'functions', types: ['function'], relations: ['realizes'], side: 'left' },
  {
    id: 'requirements',
    types: ['requirement'],
    relations: ['satisfies', 'derives-from'],
    side: 'right',
  },
];
const disciplines = ['electronics', 'mechanical'] as const;

interface Case {
  readonly graph: Graph;
  readonly closed: ReadonlySet<Id>;
  readonly on: readonly string[];
  readonly filter: string | undefined;
  readonly scope: Id | undefined;
}

const anyCase: fc.Arbitrary<Case> = fc
  .record({
    parents: fc.array(fc.nat(), { minLength: 3, maxLength: 20 }),
    unplaced: fc.nat({ max: 2 }),
    skills: fc.array(fc.subarray([...disciplines]), { minLength: 21, maxLength: 21 }),
    others: fc.array(fc.constantFrom('function', 'requirement'), { maxLength: 6 }),
    links: fc.array(
      fc.tuple(
        fc.constantFrom('depends-on', 'relates-to', 'realizes', 'satisfies', 'derives-from'),
        fc.nat(),
        fc.nat(),
      ),
      { maxLength: 30 },
    ),
    interfaces: fc.array(fc.array(fc.nat(), { maxLength: 6 }), { maxLength: 10 }),
    closed: fc.array(fc.nat(), { maxLength: 8 }),
    on: fc.subarray(layers.map(({ id }) => id)),
    filter: fc.constantFrom(undefined, undefined, ...disciplines),
    // Often the device itself or a box right in it, which have the most inside.
    scope: fc.oneof(fc.constant(undefined), fc.nat({ max: 5 })),
  })
  .map((made) => {
    const count = made.parents.length + 1;
    const elementAt = (number: number) => fixedId((number % count) + 1);
    const objects: ModelObject[] = Array.from({ length: count }, (_, index) => ({
      id: fixedId(index + 1),
      type: 'element',
      title: `Element ${String(index)}`,
      props: { disciplines: made.skills[index] ?? [] },
    }));
    for (const [index, type] of made.others.entries()) {
      objects.push({ id: fixedId(300 + index), type, title: `${type} ${String(index)}` });
    }
    const typeOf = new Map(objects.map(({ id, type }) => [id, type]));
    const found = new Map<string, Link>();
    const put = (type: string, source: Id, target: Id) => {
      const name = `${type} ${[source, target].toSorted().join(' ')}`;
      if (source === target || found.has(name)) return;
      found.set(name, { id: fixedId(1000 + found.size), type, source, target });
    };
    for (const [index, parent] of made.parents.entries()) {
      if (index < made.unplaced) continue;
      put('contains', fixedId((parent % (index + 1)) + 1), fixedId(index + 2));
    }
    const all = [...typeOf.keys()];
    const allowed: Readonly<Record<string, readonly [string | undefined, string | undefined]>> = {
      realizes: ['element', 'function'],
      satisfies: ['element', 'requirement'],
      'derives-from': ['requirement', 'requirement'],
    };
    for (const [type, a, b] of made.links) {
      const [from, to] = allowed[type] ?? [undefined, undefined];
      const pick = (wanted: string | undefined, number: number) => {
        const those = all.filter((id) => wanted === undefined || typeOf.get(id) === wanted);
        return those[number % Math.max(1, those.length)];
      };
      const [source, target] = [pick(from, a), pick(to, b)];
      if (source !== undefined && target !== undefined) put(type, source, target);
    }
    for (const [index, ends] of made.interfaces.entries()) {
      const id = fixedId(500 + index);
      objects.push({ id, type: 'interface', title: `Interface ${String(index)}` });
      for (const end of ends) put('connects', id, elementAt(end));
    }
    const project = { formatVersion: 1, id: fixedId(0), title: 'Any', root: fixedId(1) };
    return {
      graph: createGraph({ schema: referenceSchema, project, objects, links: [...found.values()] }),
      closed: new Set(made.closed.map(elementAt)),
      on: made.on,
      filter: made.filter,
      scope: made.scope === undefined ? undefined : elementAt(made.scope),
    };
  });

/** What the text says about one case, without the code under test. */
function expectationOf({ graph, closed, filter, scope }: Case) {
  /** The boxes around an element, the innermost first. */
  const around = (id: Id) => graph.reachable(id, 'contains', 'in').map((box) => box.id);
  const outermost = scope ?? graph.project.root;
  const isInView = (id: Id) => scope === undefined || id === scope || around(id).includes(scope);
  const matches = (id: Id) => {
    const own = graph.object(id)?.['props'] as
      { readonly disciplines?: readonly string[] } | undefined;
    return filter === undefined || own?.disciplines?.includes(filter) === true;
  };
  const passes = (id: Id) =>
    id === outermost ||
    matches(id) ||
    graph.reachable(id, 'contains', 'out').some((inner) => matches(inner.id));
  const isThere = (id: Id) => isInView(id) && passes(id);
  const boxesAbove = (id: Id) => around(id).filter(isInView);
  const canBeSeen = (id: Id) => isThere(id) && boxesAbove(id).every((box) => !closed.has(box));
  /** The element itself, or the outermost collapsed box around it. */
  const standIn = (id: Id): Id | undefined =>
    isThere(id) ? [id, ...boxesAbove(id)].find(canBeSeen) : undefined;
  /** The innermost box that all of these lie in. */
  const boxAround = (ids: readonly Id[]): Id | undefined => {
    const [first = '', ...others] = ids;
    return around(first).find((box) => others.every((id) => around(id).includes(box)));
  };
  /** The two boxes next to each other that hold them. */
  const siblings = (a: Id, b: Id): string => {
    const [aroundA, aroundB] = [
      [a, ...around(a)],
      [b, ...around(b)],
    ];
    const home = aroundA.find((box) => aroundB.includes(box));
    const below = (chain: readonly Id[]) =>
      chain[home === undefined ? -1 : chain.indexOf(home) - 1];
    const pair =
      home === undefined
        ? [aroundA.at(-1), aroundB.at(-1)]
        : home === a || home === b
          ? [a, b]
          : [below(aroundA), below(aroundB)];
    return pair.toSorted().join(' ');
  };
  return { canBeSeen, standIn, boxAround, siblings, isInView };
}

const open = (one: Case) =>
  readStructure({
    graph: one.graph,
    interfaces: { type: 'interface', ends: 'connects' },
    layers,
    settings: settingsOf({
      id: fixedId(999),
      type: 'view',
      title: 'Any',
      props: {
        kind: 'graph',
        layers: one.on,
        ...(one.scope !== undefined && { scope: one.scope }),
        ...(one.filter !== undefined && { disciplines: [one.filter] }),
        nodes: Object.fromEntries(
          [...one.closed].map((id) => [id, { x: 0, y: 0, collapsed: true }] as const),
        ),
      },
    }),
  });
const endsOf = (graph: Graph, id: Id) =>
  graph.linksOf(id, { type: 'connects', direction: 'out' }).map(({ target }) => target);

it('shows exactly the elements in view, and the objects of the layers that are on', async () => {
  await fc.assert(
    fc.property(anyCase, (one) => {
      const { boxes } = open(one);
      const { canBeSeen } = expectationOf(one);
      for (const { id } of one.graph.objects('element')) {
        expect(boxes.has(id)).toBe(canBeSeen(id));
      }
      for (const { id, types } of layers) {
        for (const object of types.flatMap((type) => one.graph.objects(type))) {
          expect(boxes.get(object.id)?.kind).toBe(one.on.includes(id) ? 'layer' : undefined);
        }
      }
    }),
    { numRuns: 300 },
  );
});

it('has every line between two boxes that are there, and none twice', async () => {
  await fc.assert(
    fc.property(anyCase, (one) => {
      const { boxes, lines } = open(one);
      const ids = lines.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const { from, to } of lines) {
        expect(boxes.has(from) && boxes.has(to)).toBe(true);
        expect(from).not.toBe(to);
      }
    }),
    { numRuns: 300 },
  );
});

it('has every link once: as a line of its own, or in the number of the right merged line', async () => {
  await fc.assert(
    fc.property(anyCase, (one) => {
      const { graph, on } = one;
      const { lines } = open(one);
      const { canBeSeen, standIn, siblings } = expectationOf(one);
      const shown = layers.filter(({ id }) => on.includes(id));
      const merged = lines.filter((line): line is MergedLine => line.kind === 'merged');
      /** For each pair of boxes, what has to be behind the line between them. */
      const hidden = new Map<string, Id[]>();
      const expectOne = (id: Id, a: Id, b: Id) => {
        const [from, to] = [standIn(a), standIn(b)];
        const isDrawn = from !== undefined && to !== undefined && from !== to;
        const isWhole = isDrawn && canBeSeen(a) && canBeSeen(b);
        expect(lines.filter((line) => line.id === id)).toHaveLength(isWhole ? 1 : 0);
        if (!isDrawn || isWhole) return;
        // If one lies inside of the other, the line ends at what can be seen of it.
        const pair = siblings(from, to);
        hidden.set(pair, [...(hidden.get(pair) ?? []), id]);
      };

      for (const { id, type, source, target } of graph.links()) {
        if (type === 'contains' || type === 'connects') continue;
        const types = [graph.object(source)?.type ?? '', graph.object(target)?.type ?? ''];
        if (types.every((end) => end === 'element')) {
          expectOne(id, source, target);
          continue;
        }
        // To an object of a layer, a line always stands for itself (9.9).
        const areOn = types
          .filter((end) => end !== 'element')
          .every((end) => shown.some((layer) => layer.types.includes(end)));
        const belongs = shown.some(
          (layer) =>
            layer.relations.includes(type) && types.some((end) => layer.types.includes(end)),
        );
        const ends = [source, target].map((end) =>
          graph.object(end)?.type === 'element' ? standIn(end) : end,
        );
        const isDrawn = areOn && belongs && ends.every((end) => end !== undefined);
        const found = lines.filter((line) => line.id === id);
        expect(found.map(({ kind, from, to }) => [kind, from, to])).toEqual(
          isDrawn ? [['relation', ...ends]] : [],
        );
      }
      for (const { id } of graph.objects('interface')) {
        const [a, b, ...others] = endsOf(graph, id);
        if (a !== undefined && b !== undefined && others.length === 0) expectOne(id, a, b);
      }

      const behind = new Map(
        merged.map(({ from, to, links }) => [
          [from, to].toSorted().join(' '),
          links.map(({ stands }) => stands).toSorted(),
        ]),
      );
      expect(behind).toEqual(new Map([...hidden].map(([pair, ids]) => [pair, ids.toSorted()])));
    }),
    { numRuns: 500 },
  );
});

it('has a junction in the innermost box around all its ends, with one line for each box', async () => {
  let junctions = 0;
  await fc.assert(
    fc.property(anyCase, (one) => {
      const { graph } = one;
      const { boxes, lines } = open(one);
      const { canBeSeen, standIn, boxAround, isInView } = expectationOf(one);
      for (const { id } of graph.objects('interface')) {
        const ends = endsOf(graph, id);
        if (ends.length < 3) continue;
        const home = boxAround(ends);
        const isOpen =
          home === undefined
            ? one.scope === undefined
            : isInView(home) && canBeSeen(home) && !one.closed.has(home);
        const seen = new Set(ends.flatMap((end) => standIn(end) ?? []));
        const legs = lines.filter((line) => line.kind !== 'merged' && line.stands === id);
        if (!isOpen || seen.size < 2) {
          expect(boxes.has(id)).toBe(false);
          expect(legs).toEqual([]);
          continue;
        }
        junctions++;
        expect(boxes.get(id)).toMatchObject({ kind: 'junction', parent: home });
        expect(legs.map(({ from }) => from)).toEqual(legs.map(() => id));
        expect(legs.map(({ to }) => to).toSorted()).toEqual([...seen].toSorted());
      }
    }),
    { numRuns: 500 },
  );
  // The cases are worth something.
  expect(junctions).toBeGreaterThan(50);
});

it('is tried with views of every kind', async () => {
  const cases = await fc.sample(anyCase, { numRuns: 400 });
  const share = (is: (one: Case) => boolean) => cases.filter(is).length / cases.length;
  expect(share(({ scope }) => scope !== undefined)).toBeGreaterThan(0.3);
  expect(share(({ scope }) => scope === undefined)).toBeGreaterThan(0.3);
  expect(share(({ filter }) => filter !== undefined)).toBeGreaterThan(0.3);
  expect(share(({ filter }) => filter === undefined)).toBeGreaterThan(0.3);
  expect(share(({ on }) => on.length === 2)).toBeGreaterThan(0.1);
});
