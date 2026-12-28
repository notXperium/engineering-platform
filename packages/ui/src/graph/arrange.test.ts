import { loadSampleProject, referenceSchema } from '@platform/testing';
import { readProject } from '@platform/core/model';
import { describe, expect, it } from 'vitest';
import { graphForElk, placesFromElk, type ArrangedBox } from './arrange.ts';
import { HEADER, PADDING } from './geometry.ts';
import { readStructure } from './structure.ts';
import { settingsOf, type Place } from './view-settings.ts';

const interfaces = { type: 'interface', ends: 'connects' };
const read = readProject(loadSampleProject(), referenceSchema);
if (!read.ok) throw new Error('The sample project cannot be read');
const { graph } = read;
const idOf = (key: string) => graph.objectsWithKey(key)[0]?.id ?? '';
const nothing = { ...settingsOf(undefined), id: 'view' };

function start(places: Readonly<Record<string, Place>> = {}) {
  const settings = {
    ...nothing,
    places: new Map(Object.entries(places).map(([key, place]) => [idOf(key), place])),
  };
  const structure = readStructure({ interfaces, graph, settings, layers: [] });
  return { structure, places: settings.places, input: graphForElk(structure, settings.places) };
}
const all = (node: ArrangedBox): readonly ArrangedBox[] => [
  node,
  ...(node.children ?? []).flatMap(all),
];
const find = (node: ArrangedBox, key: string) => all(node).find(({ id }) => id === idOf(key));

describe('what ELK gets', () => {
  it('has every box in the box around it', () => {
    const { input } = start();
    const inMainboard = (find(input, 'EL-002')?.children ?? []).map(({ id }) => id);
    expect(inMainboard).toContain(idOf('EL-003'));
    expect(inMainboard).not.toContain(idOf('EL-014'));
    expect(all(input).filter(({ id }) => graph.object(id)?.type === 'element')).toHaveLength(
      graph.objects('element').length,
    );
  });

  it('has nothing of what a collapsed box hides', () => {
    const { input } = start({ 'EL-002': { x: 0, y: 0, collapsed: true } });
    expect(find(input, 'EL-002')?.children).toBeUndefined();
    expect(find(input, 'EL-003')).toBeUndefined();
  });

  it('connects only what lies side by side in the same box, each pair once', () => {
    const { input } = start();
    for (const { children = [], edges = [] } of all(input)) {
      const inside = new Set(children.map(({ id }) => id));
      const pairs = edges.map(({ sources: [a = ''], targets: [b = ''] }) => {
        expect(inside.has(a) && inside.has(b)).toBe(true);
        return [a, b].toSorted().join(' ');
      });
      expect(new Set(pairs).size).toBe(pairs.length);
    }
    expect(find(input, 'EL-001')?.edges?.length).toBeGreaterThan(0);
    expect(find(input, 'EL-002')?.edges?.length).toBeGreaterThan(0);
  });

  it('lies between its ends if it is a junction', () => {
    const { input } = start();
    const id = idOf('IF-001');
    const edges = all(input)
      .flatMap((node) => node.edges ?? [])
      .filter(({ sources, targets }) => [...sources, ...targets].includes(id));
    expect(edges.length).toBeGreaterThan(1);
    expect(new Set(edges.map(({ sources }) => sources.includes(id))).size).toBe(2);
  });
});

describe('what becomes of the answer', () => {
  /** As if ELK had put everything into one row. */
  const inARow = (node: ArrangedBox): ArrangedBox => ({
    ...node,
    ...(node.children && {
      children: node.children.map((child, index) => ({
        ...inARow(child),
        x: PADDING + index * 203,
        y: HEADER + PADDING + 1,
      })),
    }),
  });

  it('puts every box on the grid, and leaves the device where it is', () => {
    const { input, structure, places } = start({ 'EL-001': { x: 40, y: 80 } });
    const found = placesFromElk(inARow(input), structure, places);
    expect(found.get(idOf('EL-001'))).toMatchObject({ x: 40, y: 80 });
    for (const [id, { x, y }] of found) {
      if (graph.object(id)?.type === 'element') expect([x % 8, y % 8]).toEqual([0, 0]);
    }
    expect(found.size).toBeGreaterThanOrEqual(graph.objects('element').length);
  });

  it('keeps what is collapsed, and the size that the user gave a box', () => {
    const { input, structure, places } = start({
      'EL-018': { x: 0, y: 0, collapsed: true },
      'EL-013': { x: 0, y: 0, w: 480, h: 400 },
    });
    const found = placesFromElk(inARow(input), structure, places);
    expect(found.get(idOf('EL-018'))).toMatchObject({ collapsed: true });
    expect(found.get(idOf('EL-013'))).toMatchObject({ w: 480, h: 400 });
    expect(found.has(idOf('EL-019'))).toBe(false);
  });
});
