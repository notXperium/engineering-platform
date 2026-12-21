import { spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copyRepository, linkFolder, root } from './repository-copy.ts';
import type { RepositoryCopy } from './repository-copy.ts';

// The table of 04-code-aufbau.md, section 3, as examples. Paths start in
// "packages/"; "node:" names a part of Node, "npm:" a package of npm.
const kernel = 'modules/kernel/src';
const architecture = 'modules/architecture/src';
const git = 'integrations/github/src';

const allowed = {
  'core/src/engine/x.ts': ['core/src/model', 'core/src/ports', 'npm:zod'],
  'core/src/model/x.ts': ['npm:zod'],
  'protocol/src/x.ts': ['core/src/model'],
  'extension-api/src/model/x.ts': ['core/src/model'],
  'extension-api/src/ui/x.ts': ['core/src/model', 'type:npm:react'],
  'store/src/x.ts': ['core/src/ports', 'node:fs'],
  'vcs/src/x.ts': ['core/src/ports', 'node:child_process'],
  'artifacts/src/x.ts': ['core/src/ports', 'node:crypto'],
  [`${kernel}/model/x.ts`]: ['core/src/model', 'extension-api/src/model'],
  [`${kernel}/engine/x.ts`]: ['core/src/engine', 'extension-api/src/engine', `${kernel}/model`],
  [`${kernel}/ui/x.ts`]: [
    'core/src/model',
    'extension-api/src/ui',
    'ui/src',
    'texts/src',
    `${kernel}/model`,
  ],
  [`${git}/host/x.ts`]: ['core/src/ports', 'extension-api/src/host'],
  'host/src/x.ts': [
    'core/src/engine',
    'protocol/src',
    'store/src',
    'vcs/src',
    'artifacts/src',
    'extension-api/src/engine',
    `${kernel}/model`,
    `${kernel}/engine`,
  ],
  'ui/src/x.ts': [
    'core/src/model',
    'protocol/src',
    'extension-api/src/ui',
    'texts/src',
    'npm:react',
  ],
  'testing/src/x.ts': ['core/src/engine', 'protocol/src', 'store/src', 'node:fs'],
  // Test files may also use the test tools and "testing".
  'core/src/engine/x.test.ts': ['npm:vitest', 'npm:fast-check', 'testing/src', 'core/src/model'],
  [`${kernel}/ui/x.test.tsx`]: ['npm:vitest', 'testing/src', 'ui/src'],
};

const forbidden = {
  'core/src/engine/x.ts': [
    'node:fs',
    'npm:electron',
    'npm:react',
    'npm:vitest',
    'protocol/src',
    'store/src',
    'testing/src',
    'npm:not-installed',
  ],
  'core/src/model/x.ts': ['core/src/engine', 'type:core/src/engine', 'type:node:fs'],
  'core/src/x.ts': ['node:fs'],
  'protocol/src/x.ts': ['node:fs', 'npm:electron', 'npm:react', 'host/src', 'ui/src'],
  'extension-api/src/model/x.ts': ['node:fs', 'npm:electron', 'type:npm:react', 'host/src'],
  'extension-api/src/ui/x.ts': ['npm:react', 'ui/src'],
  'store/src/x.ts': [
    'npm:electron',
    'npm:react',
    'npm:react-dom',
    'npm:playwright',
    'ui/src',
    'host/src',
    'protocol/src',
    `${kernel}/model`,
  ],
  'vcs/src/x.ts': ['npm:electron', 'store/src', 'host/src'],
  'artifacts/src/x.ts': ['npm:react', 'store/src', 'ui/src'],
  [`${kernel}/model/x.ts`]: [
    'core/src/engine',
    `${kernel}/engine`,
    'node:fs',
    'npm:electron',
    'npm:react',
    `${architecture}/model`,
    'texts/src',
  ],
  [`${kernel}/engine/x.ts`]: [
    'node:fs',
    'npm:electron',
    'npm:react',
    `${architecture}/engine`,
    `${kernel}/ui`,
    'store/src',
  ],
  [`${kernel}/ui/x.ts`]: [
    'core/src/engine',
    `${kernel}/engine`,
    'store/src',
    'host/src',
    'protocol/src',
    'node:fs',
    'npm:electron',
    `${architecture}/ui`,
    `${architecture}/model`,
  ],
  [`${kernel}/x.ts`]: ['core/src/model'],
  [`${git}/host/x.ts`]: ['node:fs', 'npm:electron', 'npm:react', 'store/src', `${kernel}/engine`],
  'host/src/x.ts': ['npm:electron', 'npm:react', 'ui/src', `${kernel}/ui`, 'texts/src'],
  'ui/src/x.ts': [
    `${kernel}/ui`,
    `${kernel}/model`,
    'core/src/engine',
    'store/src',
    'host/src',
    'node:fs',
    'npm:electron',
    'testing/src',
    'npm:vitest',
    'ui/src/service-client.test.ts',
    '../apps/desktop/src/shared/bridge.ts',
  ],
  'texts/src/x.ts': ['core/src/model', 'node:fs', 'npm:react'],
  'testing/src/x.ts': ['npm:electron', 'ui/src', 'host/src'],
  // Beyond that, the limits of the package hold for its tests, too.
  'core/src/engine/x.test.ts': ['node:fs', 'store/src', 'npm:react'],
  'core/src/model/x.test.ts': ['core/src/engine'],
  [`${kernel}/ui/x.test.tsx`]: [`${architecture}/ui`, 'core/src/engine', 'node:fs'],
};

interface Example {
  /** File that contains only this import. */
  readonly file: string;
  readonly from: string;
  readonly target: string;
}

function examples(table: Record<string, string[]>, kind: string): Example[] {
  return Object.entries(table).flatMap(([from, targets]) =>
    targets.map((target, index) => ({
      file: from.replace(/x(\.test)?\.(tsx?)$/, `${kind}-${String(index)}$1.$2`),
      from,
      target,
    })),
  );
}

const allowedExamples = examples(allowed, 'allowed');
const forbiddenExamples = examples(forbidden, 'forbidden');

let copy: RepositoryCopy;
/** Reported because the examples leave the package.json files as they are. */
const undeclared = 'packages-declare-what-they-import';
/** Broken rules by file, without the one above. */
let broken: Map<string, string[]>;
let usesUndeclared: Map<string, string[]>;

function write({ file, target }: Example): void {
  const place = path.join(copy.folder, 'packages', file);
  const isType = target.startsWith('type:');
  const name = target.replace(/^type:/, '').replace(/^npm:/, '');
  const isInside = !name.startsWith('node:') && !target.includes('npm:');
  const address = isInside
    ? path
        .relative(path.dirname(place), path.join(copy.folder, 'packages', name))
        .replaceAll(path.sep, '/')
    : name;
  const specifier = isInside && !address.endsWith('.ts') ? `${address}/index.ts` : address;
  mkdirSync(path.dirname(place), { recursive: true });
  writeFileSync(
    place,
    `import ${isType ? 'type ' : ''}* as x from '${specifier.startsWith('.') || !isInside ? specifier : `./${specifier}`}';\nexport ${isType ? 'type T = typeof x' : 'const y = x'};\n`,
  );
}

beforeAll(() => {
  copy = copyRepository();
  // Every package can find these, as if it had declared them. Otherwise an
  // import would fail only because the package is not there.
  for (const [name, owner] of [
    ['electron', 'apps/desktop'],
    ['playwright', 'apps/desktop'],
    ['react', 'packages/ui'],
    ['react-dom', 'packages/ui'],
  ] as const) {
    linkFolder(
      realpathSync(path.join(root, owner, 'node_modules', name)),
      path.join(copy.folder, 'packages/node_modules', name),
    );
  }
  for (const example of [...allowedExamples, ...forbiddenExamples]) write(example);
  const { stdout } = spawnSync(
    process.execPath,
    [
      'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs',
      '--config=.dependency-cruiser.mjs',
      '--output-type=json',
      'packages',
    ],
    { cwd: copy.folder, encoding: 'utf8', maxBuffer: 2 ** 28 },
  );
  const { summary } = JSON.parse(stdout) as {
    summary: { violations: { from: string; rule: { name: string } }[] };
  };
  broken = new Map();
  usesUndeclared = new Map();
  for (const { from, rule } of summary.violations) {
    const place = rule.name === undeclared ? usesUndeclared : broken;
    place.set(from, [...(place.get(from) ?? []), rule.name]);
  }
}, 120_000);

afterAll(() => {
  copy.remove();
});

describe('import boundaries', () => {
  it.each(allowedExamples)('$from may import $target', ({ file }) => {
    expect(broken.get(`packages/${file}`)).toBeUndefined();
  });

  it.each(forbiddenExamples)('$from may not import $target', ({ file }) => {
    expect(broken.get(`packages/${file}`)).toBeDefined();
  });

  it('a package declares the npm packages it imports', () => {
    const example = forbiddenExamples.find(
      ({ from, target }) => from === 'ui/src/x.ts' && target === 'npm:electron',
    );
    expect(usesUndeclared.has(`packages/${example?.file ?? ''}`)).toBe(true);
    expect(allowedExamples.filter(({ file }) => usesUndeclared.has(`packages/${file}`))).toEqual(
      [],
    );
  });

  it('has an example for every rule', () => {
    const seen = new Set([...broken.values()].flat());
    expect([...seen].sort()).toMatchInlineSnapshot(`
      [
        "artifacts-imports-only-what-it-may",
        "core-imports-only-what-it-may",
        "core-model-never-imports-engine",
        "core-tests-import-only-what-they-may",
        "extension-api-imports-only-what-it-may",
        "extension-api-names-react-only-in-ui",
        "extension-api-uses-only-types-of-react",
        "host-imports-only-what-it-may",
        "integration/host-imports-only-what-it-may",
        "module/engine-imports-only-what-it-may",
        "module/model-imports-only-what-it-may",
        "module/ui-imports-only-what-it-may",
        "module/ui-tests-import-only-what-they-may",
        "nobody-imports-tests",
        "packages-have-no-files-outside-their-areas",
        "protocol-imports-only-what-it-may",
        "store-imports-only-what-it-may",
        "testing-imports-only-what-it-may",
        "texts-imports-only-what-it-may",
        "ui-imports-only-what-it-may",
        "vcs-imports-only-what-it-may",
      ]
    `);
  });
});
