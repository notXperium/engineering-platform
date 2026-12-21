import { execFileSync } from 'node:child_process';

// Files that say how the work is checked. A pull request may change them only
// with the label "regeln", which the leading session sets.
const label = 'regeln';

const protectedPaths: readonly RegExp[] = [
  /^\.github\//,
  /^\.claude\//,
  /^CLAUDE\.md$/,
  /^docs\/architecture\//,
  // "pnpm check", "pnpm test", their settings and the tests that guard them
  /^tools\/(checks|dev)\//,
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

function read(address: string, filter: string): string[] {
  const output = execFileSync('gh', ['api', '--paginate', address, '--jq', filter], {
    encoding: 'utf8',
    maxBuffer: 2 ** 28,
  });
  return output.split('\n').filter((line) => line !== '');
}

// Usage: node tools/dev/protected-files.ts <owner/name> <number of the pull request>
if (import.meta.main) {
  const [repository, number] = process.argv.slice(2);
  if (!repository || !number) throw new Error('Repository and number are missing');
  const base = `repos/${repository}`;
  // A renamed file counts with its old name, too.
  const files = read(
    `${base}/pulls/${number}/files?per_page=100`,
    '.[] | .filename, (.previous_filename // empty)',
  );
  const labels = read(`${base}/issues/${number}/labels?per_page=100`, '.[].name');
  const { passed, text } = judge(files, labels);
  console.log(text);
  if (!passed) process.exitCode = 1;
}
