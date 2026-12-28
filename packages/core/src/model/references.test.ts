import { arbitraryGraph, fixedId, referenceSchema } from '@platform/testing';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  createGraph,
  objectViolations,
  linkViolations,
  referencesTo,
  type JsonValue,
  type Reference,
} from './index.ts';

const root = fixedId(1);
const part = fixedId(2);
const variant = fixedId(3);
const other = fixedId(4);
const view = fixedId(5);
const table = fixedId(6);
const link = fixedId(50);
const at = { x: 0, y: 0 };

const graph = createGraph({
  schema: referenceSchema,
  project: { formatVersion: 1, id: fixedId(0), root },
  objects: [
    { id: root, type: 'element', title: 'Root', props: { unknown: part } },
    { id: part, type: 'element', title: part, variants: [variant, other] },
    { id: variant, type: 'variant', title: 'V' },
    { id: other, type: 'variant', title: 'W' },
    {
      id: view,
      type: 'view',
      title: 'G',
      props: { kind: 'graph', scope: part, nodes: { [part]: at, [root]: at } },
    },
    { id: table, type: 'view', title: 'T', props: { kind: 'table', group: part } },
  ],
  links: [
    { id: link, type: 'contains', source: root, target: part, variants: [variant], note: part },
  ],
});

describe('referencesTo', () => {
  it('finds a ref, the key of a map and the variants of objects and links', () => {
    expect(referencesTo(graph, [part])).toEqual([
      { target: part, kind: 'object', id: view, path: ['props', 'scope'] },
      { target: part, kind: 'object', id: view, path: ['props', 'nodes', part] },
    ]);
    expect(referencesTo(graph, [variant])).toEqual([
      { target: variant, kind: 'object', id: part, path: ['variants', 0] },
      { target: variant, kind: 'link', id: link, path: ['variants', 0] },
    ]);
  });

  it('looks for several ids at once and gives nothing for none', () => {
    const targets = (ids: string[]): string[] => referencesTo(graph, ids).map((r) => r.target);
    expect(targets([part, variant, root])).toEqual([variant, part, root, part, variant]);
    expect(targets([])).toEqual([]);
    expect(targets([link, fixedId(99)])).toEqual([]);
  });

  it('leaves out what is no reference: ends of links, texts, unknown fields', () => {
    const found = referencesTo(graph, [part]);
    expect(found.map(({ id }) => id)).not.toContain(link);
    expect(found.map(({ id }) => id)).not.toContain(table);
    expect(found.map(({ id }) => id)).not.toContain(root);
  });

  it('gets along with faulty fields', () => {
    const broken = (props: JsonValue, variants: JsonValue): readonly Reference[] =>
      referencesTo(
        graph.with({ putObjects: [{ id: view, type: 'view', title: 'G', props, variants }] }),
        [part],
      ).filter(({ id }) => id === view);
    expect(broken('text', part)).toEqual([]);
    expect(broken({ scope: [part], nodes: [part] }, { a: part })).toEqual([]);
    expect(broken({ nodes: { [part]: 'no position' } }, [part, 7])).toEqual([
      { target: part, kind: 'object', id: view, path: ['variants', 0] },
      { target: part, kind: 'object', id: view, path: ['props', 'nodes', part] },
    ]);
  });

  it(
    'finds, in any model, exactly what dangles once the object is gone',
    { timeout: 120_000 },
    async () => {
      const place = (kind: string, id: string, path: readonly (string | number)[]): string =>
        JSON.stringify([kind, id, path]);
      await fc.assert(
        fc.property(arbitraryGraph(), fc.nat(), (model, index) => {
          const objects = model.objects();
          const gone = objects[index % objects.length]?.id ?? '';
          const without = model.with({ deleteObjects: [gone] });
          const dangling = [
            ...without.objects().flatMap((object) =>
              objectViolations(without, object)
                .filter(({ code }) => code.startsWith('missing-object'))
                .map(({ path }) => place('object', object.id, path)),
            ),
            ...without.links().flatMap((found) =>
              linkViolations(without, found)
                .filter(({ code }) => code.startsWith('missing-object'))
                .map(({ path }) => place('link', found.id, path)),
            ),
          ];
          const found = referencesTo(without, [gone]);
          expect(found.map(({ kind, id, path }) => place(kind, id, path)).sort()).toEqual(
            dangling.sort(),
          );
        }),
        { numRuns: 200 },
      );
    },
  );
});
