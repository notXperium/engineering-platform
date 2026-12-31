import { readProject } from '@platform/core/model';
import { loadSampleProject, referenceSchema } from '@platform/testing';
import { describe, expect, it } from 'vitest';
import { excerptOf, hintOf } from './search.ts';

const sample = readProject(loadSampleProject(), referenceSchema);
if (!sample.ok) throw new Error('The project cannot be read');
const { graph } = sample;
const withKey = (key: string) => {
  const [object] = graph.objectsWithKey(key);
  if (!object) throw new Error(`No ${key}`);
  return object;
};

describe('the end of the row', () => {
  it.each([
    ['EL-005', 'Mainboard'],
    ['EL-001', ''],
    ['FN-001', ''],
    ['IF-009', ''],
    ['REQ-002', 'Approved'],
    ['REQ-004', 'Draft'],
  ])('of %s says "%s"', (key, hint) => {
    expect(hintOf(graph, withKey(key))).toBe(hint);
  });

  it('of a note is its day, and of an element without a parent that it has none', () => {
    const [note] = graph.objects('note');
    expect(note && hintOf(graph, note)).toMatch(/^2026-12-(19|20)$/);
    const element = withKey('EL-005');
    const [link] = graph.linksOf(element.id, { type: 'contains', direction: 'in' });
    const loose = graph.with({ deleteLinks: [link?.id ?? ''] });
    expect(hintOf(loose, element)).toBe('Not placed');
  });
});

describe('the part of a longer text', () => {
  const partOf = (text: string, found: string) => {
    const excerpt = excerptOf(text, text.indexOf(found), found.length);
    return [
      excerpt.text,
      excerpt.text.slice(excerpt.start, excerpt.start + excerpt.length),
    ] as const;
  };

  it('is the line in which the text was found', () => {
    expect(partOf('First line\nUse part numbers\nLast', 'part')).toEqual([
      'Use part numbers',
      'part',
    ]);
    expect(partOf('Only one', 'Only')).toEqual(['Only one', 'Only']);
    expect(partOf('One\ntwo', 'two')).toEqual(['two', 'two']);
  });

  it('begins at a word shortly before it', () => {
    const [text, found] = partOf(
      'The netlists in the hardware repository were exported on a day in November',
      'November',
    );
    expect(found).toBe('November');
    expect(text).toBe('…exported on a day in November');
    const [long, place] = partOf(`${'x'.repeat(60)}here`, 'here');
    expect(place).toBe('here');
    expect(long).toBe(`…${'x'.repeat(24)}here`);
  });

  it('stands closer to the beginning where there is less room', () => {
    const title = 'Bracket for the flat cable between the board and the front';
    const { text, start } = excerptOf(title, title.indexOf('front'), 5, 12);
    expect([text, start]).toEqual(['…and the front', 9]);
    expect(excerptOf(title, 8, 3, 12)).toEqual({ text: title, start: 8, length: 3 });
  });

  it('never begins inside of a character, and marks what was found', () => {
    const family = '👩‍👩‍👧‍👦';
    for (const before of [
      '😀'.repeat(11),
      family.repeat(5),
      'e\u0301'.repeat(30),
      `x${'😀'.repeat(13)}`,
    ]) {
      const [text, found] = partOf(`${before}abcxyzzy and more`, 'xyzzy');
      expect(found).toBe('xyzzy');
      expect(text.endsWith('abcxyzzy and more')).toBe(true);
      const shown = text.slice(1, text.indexOf('abc'));
      expect(text.startsWith('…')).toBe(true);
      // Whole characters only: it is an end of what stood before.
      const characters = (one: string) =>
        [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(one)].map(
          ({ segment }) => segment,
        );
      expect(characters(before).slice(-characters(shown).length)).toEqual(characters(shown));
      expect(characters(shown).length).toBeGreaterThan(0);
    }
  });
});
