import { fixedId, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { FORMAT_VERSION } from './format-version.ts';
import { createGraph } from './graph.ts';
import { fold, searchObjects } from './search.ts';

const root = fixedId(1);
const texts = [
  { title: 'Lamp' },
  { title: 'Kühlung İzmir', description: 'Hält den Lampenfuß kühl' },
  { title: 'Desk lamp' },
  { title: 'Headlamp' },
  { title: 'Lamp shade' },
  { title: 'Foot', description: 'Carries the lamp' },
];
const graph = createGraph({
  schema: referenceSchema,
  project: { formatVersion: FORMAT_VERSION, id: fixedId(99), title: 'Lamp', root },
  objects: texts.map((object, index) => ({
    id: fixedId(index + 1),
    type: 'element',
    key: `EL-00${String(index + 1)}`,
    ...object,
  })),
});
const titles = (text: string) => searchObjects(graph, text).map(({ title }) => title);

describe('the search', () => {
  it('gives the whole title first, then its start, a word in it, its middle, the description', () => {
    expect(titles('lamp')).toEqual([
      'Lamp',
      'Lamp shade',
      'Desk lamp',
      'Headlamp',
      'Kühlung İzmir',
      'Foot',
    ]);
  });

  it('names the place in the text as it is, whatever happens to a letter when it gets small', () => {
    // The small form of this letter has two places instead of one.
    expect('İ'.toLowerCase()).toHaveLength(2);
    const [hit] = searchObjects(graph, 'ZMIR');
    expect(hit?.matches).toEqual([{ field: 'title', start: 9, length: 4 }]);
    expect(fold('AİB')).toBe('aİb');
  });

  it('finds letters with marks however they were typed', () => {
    expect(titles('KÜHL')).toEqual(['Kühlung İzmir']);
    expect(titles('ku\u0308hlung')).toEqual(['Kühlung İzmir']);
  });
});
