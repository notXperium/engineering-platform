import { statSync } from 'node:fs';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';

/**
 * How much source code one process of the style check gets, in bytes. Every
 * process also loads the types of the whole repository. That alone takes about
 * 1 GB for tests; the files of one part add up to 0.4 GB.
 */
export const largestPart = 1_200_000;

/** Reads nothing: finding the files needs no syntax tree and no types. */
const emptyParser: Linter.Parser = {
  parseForESLint: () => ({
    ast: {
      type: 'Program',
      sourceType: 'module',
      body: [],
      comments: [],
      tokens: [],
      range: [0, 0],
      loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 0 } },
    },
  }),
};

/** The files that ESLint checks in this folder, found with its own search. */
export async function filesToLint(folder: string): Promise<string[]> {
  const search = new ESLint({
    cwd: folder,
    ruleFilter: () => false,
    overrideConfig: { languageOptions: { parser: emptyParser } },
  });
  const results = await search.lintFiles(['.']);
  return results.map(({ filePath }) => filePath);
}

/**
 * Divides the files so that the memory for one part stays the same when the
 * repository grows; only the number of parts grows. Tests are kept apart,
 * because they alone load all five programs of tsconfig/. A file that lands on
 * the wrong side costs time and nothing else.
 */
export function inParts(files: readonly string[]): string[][] {
  const isTest = (file: string) => /\.test\.tsx?$|[\\/]e2e[\\/]/.test(file);
  return [files.filter((file) => !isTest(file)), files.filter(isTest)].flatMap(divide);
}

function divide(files: readonly string[]): string[][] {
  const parts: string[][] = [];
  let size = Infinity;
  for (const file of files) {
    const { size: added } = statSync(file);
    if (size + added > largestPart) {
      parts.push([]);
      size = 0;
    }
    parts.at(-1)?.push(file);
    size += added;
  }
  return parts;
}
