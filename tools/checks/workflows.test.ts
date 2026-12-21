import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const folder = path.resolve(import.meta.dirname, '../../.github/workflows');
const workflows = readdirSync(folder).map((name) => ({
  name,
  text: readFileSync(path.join(folder, name), 'utf8'),
}));

/** The part below a key of the first level, without that key. */
function section(text: string, key: string): string {
  return new RegExp(`^${key}:\\n((?:(?: .*|#.*)?\\n)*)`, 'm').exec(text)?.[1] ?? '';
}

function jobs(text: string): string[] {
  return section(text, 'jobs')
    .split(/^(?= {2}[\w-]+:$)/m)
    .filter((job) => job.trim() !== '');
}

describe.each(workflows)('$name', ({ name, text }) => {
  it('starts at a pull request or at a push to "testversion", never otherwise', () => {
    const triggers = section(text, 'on');
    const events = [...triggers.matchAll(/^ {2}(\w+):/gm)].map(([, event]) => event);
    if (name === 'test-build.yml') {
      expect(events).toEqual(['push']);
      expect(triggers).toContain('branches: [testversion]');
    } else {
      expect(events).toEqual(['pull_request']);
    }
  });

  it('gives every job a time limit', () => {
    expect(jobs(text).length).toBeGreaterThan(0);
    for (const job of jobs(text)) expect(job).toMatch(/^ {4}timeout-minutes: \d+$/m);
  });

  it('stops the older run', () => {
    expect(section(text, 'concurrency')).toContain('cancel-in-progress: true');
  });

  it('uses no secrets and only actions fixed to a commit', () => {
    expect(text).not.toContain('secrets.');
    for (const [, action] of text.matchAll(/uses: (\S+)/g)) {
      expect(action).toMatch(/^actions\/[\w-]+@[0-9a-f]{40}$/);
    }
  });

  it('may write only where the test version is built', () => {
    expect(text.includes(': write')).toBe(name === 'test-build.yml');
  });
});

it('checks run on Linux, with the label "voll" on macOS and Windows as well', () => {
  const text = workflows.find(({ name }) => name === 'checks.yml')?.text ?? '';
  const matrix = text.replaceAll(/\s+/g, ' ');
  expect(matrix).toContain(
    `contains(github.event.pull_request.labels.*.name, 'voll') && fromJSON('["ubuntu-24.04", "macos-15", "windows-2025"]') || fromJSON('["ubuntu-24.04"]')`,
  );
});

describe('test-build.yml', () => {
  const text = workflows.find(({ name }) => name === 'test-build.yml')?.text ?? '';
  const cleanUp = jobs(text).find((job) => job.includes('clean-up:')) ?? '';

  it('removes its own draft even if a newer run stops it', () => {
    expect(cleanUp).toMatch(/^ {4}if: always\(\)$/m);
  });

  it('fails if it cannot list the drafts', () => {
    // GitHub adds "-o pipefail" only where the shell is named.
    expect(cleanUp).toMatch(/^ {8}shell: bash$/m);
  });

  it('looks for the name of the application in the archive for the Mac', () => {
    const build = jobs(text).find((job) => job.includes('  build:')) ?? '';
    expect(build).toContain('packages/texts/src/app-name.ts');
    expect(build).toContain('.app/Contents/MacOS/');
  });
});
