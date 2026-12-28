import { fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { boxOf, createGraph, type Graph, type Link } from './index.ts';

const [device, board, sensor, chip, housing, loose] = [1, 2, 3, 4, 5, 6].map(fixedId) as [
  string,
  string,
  string,
  string,
  string,
  string,
];
const bus = fixedId(10);
const measure = fixedId(20);

let lastLink = 100;
function link(type: string, source: string, target: string): Link {
  return { id: fixedId(++lastLink), type, source, target };
}

/** The device holds board and housing, the board holds sensor and chip. */
function projectWithEnds(...ends: readonly string[]): Graph {
  const element = (id: string) => ({ id, type: 'element', title: 'Element' });
  return createGraph({
    schema: referenceSchema,
    project: { formatVersion: 1, id: fixedId(0), title: 'Boxes', root: device, phases: [] },
    objects: [
      ...[device, board, sensor, chip, housing, loose].map(element),
      { id: bus, type: 'interface', title: 'Bus' },
      { id: measure, type: 'function', title: 'Measure' },
    ],
    links: [
      link('contains', device, board),
      link('contains', device, housing),
      link('contains', board, sensor),
      link('contains', board, chip),
      link('realizes', sensor, measure),
      ...ends.map((end) => link('connects', bus, end)),
    ],
  });
}

describe('boxOf', () => {
  it('gives the parent of an element, and nothing for one that has none', () => {
    const graph = projectWithEnds();
    expect([sensor, board, device, loose].map((id) => boxOf(graph, id))).toEqual([
      board,
      device,
      undefined,
      undefined,
    ]);
  });

  it.each([
    ['two parts of one box', [sensor, chip], board],
    ['parts of different boxes', [sensor, chip, housing], device],
    ['one end', [sensor], board],
    ['a box and a part inside of it', [board, sensor], device],
    ['the outermost box and a part inside of it', [device, sensor], undefined],
    ['a part that is not placed', [sensor, loose], undefined],
    ['no end', [], undefined],
  ])('gives the innermost box that holds all ends of an interface: %s', (_, ends, box) => {
    expect(boxOf(projectWithEnds(...ends), bus)).toBe(box);
  });

  it('gives nothing for objects outside of all boxes, and for none at all', () => {
    const graph = projectWithEnds(sensor);
    expect(boxOf(graph, measure)).toBeUndefined();
    expect(boxOf(graph, fixedId(999))).toBeUndefined();
  });

  it('comes to an end if the structure runs in a circle', () => {
    // In the middle of a transaction that is possible.
    const graph = projectWithEnds(sensor, loose).with({
      putLinks: [link('contains', chip, device)],
    });
    expect(boxOf(graph, bus)).toBeUndefined();
  });
});
