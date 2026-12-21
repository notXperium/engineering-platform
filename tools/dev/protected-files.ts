import { getFromGitHub, readAll } from './github.ts';
import type { Get } from './github.ts';

// Files that say how the work is checked. A pull request may change them only
// with the label "regeln", which the leading session sets.
const label = 'regeln';

const protectedPaths: readonly RegExp[] = [
  /^\.github\//,
  /^\.claude\//,
  /(^|\/)CLAUDE\.md$/,
  /^\.mcp\.json$/,
  /^docs\/architecture\//,
  // "pnpm check", "pnpm test", their settings and the tests that guard them
  /^tools\/(checks|dev|handmodell-check)\//,
  /^apps\/desktop\/scripts\//,
  /^package\.json$/,
  /^pnpm-workspace\.yaml$/,
  /^\.gitattributes$/,
  /^tsconfig\//,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)eslint\.config\.[^/]+$/,
  /(^|\/)\.?prettier[^/]*$/,
  /(^|\/)\.dependency-cruiser[^/]*$/,
  /(^|\/)(vitest|vite)\.config\.[^/]+$/,
  /(^|\/)(\.npmrc|\.pnpmfile\.[^/]+|\.node-version)$/,
];

export function protectedAmong(files: readonly string[]): string[] {
  return files.filter((file) => protectedPaths.some((pattern) => pattern.test(file)));
}

/** What to say about a pull request, and whether it may pass. */
export function judge(
  files: readonly string[],
  labels: readonly string[],
): { passed: boolean; text: string } {
  const found = protectedAmong(files);
  if (found.length === 0) return { passed: true, text: 'No protected file is changed.' };
  const list = found.map((file) => `  ${file}`).join('\n');
  return labels.includes(label)
    ? {
        passed: true,
        text: `Protected files are changed; the label "${label}" allows it:\n${list}`,
      }
    : { passed: false, text: `Protected files are changed without the label "${label}":\n${list}` };
}

/** A renamed file counts with its old name, too. */
export function changedFiles(get: Get, repository: string, number: string): string[] {
  const entries = readAll(
    get,
    `repos/${repository}/pulls/${number}/files`,
    (page) => page as { filename: string; previous_filename?: string }[],
  );
  return entries.flatMap(({ filename, previous_filename: before }) =>
    before === undefined ? [filename] : [filename, before],
  );
}

// Usage: node tools/dev/protected-files.ts <owner/name> <number of the pull request>
if (import.meta.main) {
  const [repository, number] = process.argv.slice(2);
  if (!repository || !number) throw new Error('Repository and number are missing');
  const labels = readAll(
    getFromGitHub,
    `repos/${repository}/issues/${number}/labels`,
    (page) => page as { name: string }[],
  ).map(({ name }) => name);
  const { passed, text } = judge(changedFiles(getFromGitHub, repository, number), labels);
  console.log(text);
  if (!passed) process.exitCode = 1;
}
