import { describe, expect, it } from 'vitest';
import { compareTraits, similarity } from './similarity.ts';

describe('how alike two names are', () => {
  it.each([
    ['case', 'case', 1],
    ['Case', 'cASE', 1],
    ['', '', 1],
    ['case', '', 0],
    ['abc', 'xyz', 0],
    ['holder', 'holder-v2', 6 / 9],
    ['abcd', 'abxd', 0.75],
    ['kitten', 'sitting', 1 - 3 / 7],
  ])('%j and %j: %d', (a, b, expected) => {
    expect(similarity(a, b)).toBeCloseTo(expected);
    expect(similarity(b, a)).toBeCloseTo(expected);
  });
});

describe('how alike two files are', () => {
  const missing = { path: 'files/a/holder.step', size: 100, fileId: '1' };
  const like = (path: string, size = 1, fileId?: string) =>
    compareTraits(missing, { path, size, fileId });

  it.each<[string, string, number, string | undefined, boolean]>([
    ['the same identifier', 'files/z.pdf', 1, '1', true],
    ['another identifier and nothing else', 'files/z.pdf', 100, '2', false],
    ['the ending and half of the name', 'files/b/hold.STEP', 1, undefined, true],
    ['the name without the ending', 'files/a/holder.pdf', 100, undefined, false],
    ['the ending, the folder and the size', 'files/a/z.step', 80, undefined, true],
    ['the ending and the folder, but a smaller size', 'files/a/z.step', 79, undefined, false],
    ['the ending and the size, but another folder', 'files/b/z.step', 100, undefined, false],
  ])('%s', (_, path, size, fileId, isSimilar) => {
    expect(like(path, size, fileId).isSimilar).toBe(isSimilar);
  });

  it('counts the identifier and a like name most, then the ending, the folder and the size', () => {
    const scores = [
      like('files/a/holder.step', 100, '1'),
      like('files/a/holder.step', 100),
      like('files/a/holder.step'),
      like('files/b/holder.step'),
      like('files/b/holder-2.step'),
      like('files/b/z.step'),
      like('files/b/z.pdf'),
    ].map(({ score }) => score);
    expect(scores).toEqual([7, 5, 4, 3, 1 + 2 * (6 / 8), 1, 0]);
  });
});
