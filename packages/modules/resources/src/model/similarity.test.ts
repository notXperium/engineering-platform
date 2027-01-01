import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { likenessTo, similarityTo } from './similarity.ts';

describe('how alike two names are', () => {
  it.each([
    ['case', 'case', 1],
    ['Case', 'cASE', 1],
    ['', '', 1],
    ['case', '', 0],
    ['ä', 'Ä', 1],
    ['abc', 'xyz', 0],
    ['holder', 'holder-v2', 6 / 9],
    ['abcd', 'abxd', 0.75],
    ['kitten', 'sitting', 1 - 3 / 7],
  ])('%j and %j: %d', (a, b, expected) => {
    expect(similarityTo(a)(b)).toBeCloseTo(expected);
    expect(similarityTo(b)(a)).toBeCloseTo(expected);
  });
});

/** How many letters have to change, cell by cell. */
function changesBetween(from: string, to: string): number {
  let above = Array.from({ length: to.length + 1 }, (_, index) => index);
  for (const [row, letter] of [...from].entries()) {
    const line = [row + 1];
    for (const [column, other] of [...to].entries()) {
      const changed = (above[column] ?? 0) + (letter === other ? 0 : 1);
      line.push(Math.min((above[column + 1] ?? 0) + 1, (line[column] ?? 0) + 1, changed));
    }
    above = line;
  }
  return above[to.length] ?? 0;
}

it('the quick way gives the same as the table filled in cell by cell', async () => {
  const name = fc.string({ unit: fc.constantFrom('a', 'b', 'c', '-', '1'), maxLength: 32 });
  await fc.assert(
    fc.property(name, name, (a, b) => {
      const expected = a === b ? 1 : 1 - changesBetween(a, b) / Math.max(a.length, b.length);
      expect(similarityTo(a)(b)).toBeCloseTo(expected, 12);
    }),
    { numRuns: 2000 },
  );
});

it('compares the first 32 letters of a long name', () => {
  const long = 'mainboard-of-the-front-panel-left-side';
  expect(similarityTo(long)(`${long}-v2`)).toBe(1);
  expect(similarityTo(long)(`x${long}`)).toBeCloseTo(30 / 32);
});

describe('how alike two files are', () => {
  const missing = { path: 'files/a/holder.step', size: 100, fileId: '1' };
  const like = (path: string, size = 1, fileId?: string) =>
    likenessTo(missing)({ path, size, fileId });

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
