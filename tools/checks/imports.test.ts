import { spawnSync } from 'node:child_process';
import { globSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copyRepository, linkFolder, nameIn, root } from './repository-copy.ts';
import type { RepositoryCopy } from './repository-copy.ts';

// The table of 04-code-aufbau.md, section 3, as examples. Paths start in
// "packages/"; "node:" names a part of Node, "npm:" a package of npm.
const kernel = 'modules/kernel/src';
const architecture = 'modules/architecture/src';
const git = 'integrations/github/src';
const desktop = '../apps/desktop/src';
const referenceSchema = 'npm:handmodell-check/schema';

const allowed = {
  'core/src/engine/x.ts': ['core/src/model', 'core/src/ports', 'npm:zod'],
  'core/src/model/x.ts': ['npm:zod'],
  'protocol/src/x.ts': ['core/src/model', 'type:core/src/engine'],
  'extension-api/src/model/x.ts': ['core/src/model'],
  'extension-api/src/ui/x.ts': ['core/src/model', 'type:npm:react'],
  'extension-api/src/engine/x.ts': ['core/src/engine', 'extension-api/src/model'],
  'store/src/x.ts': ['core/src/ports', 'node:fs'],
  'vcs/src/x.ts': ['core/src/ports', 'node:child_process'],
  'artifacts/src/x.ts': ['core/src/ports', 'node:crypto'],
  [`${kernel}/model/x.ts`]: ['core/src/model', 'extension-api/src/model'],
  [`${kernel}/engine/x.ts`]: ['core/src/engine', 'extension-api/src/engine', `${kernel}/model`],
  [`${kernel}/ui/x.ts`]: [
    'core/src/model',
    'extension-api/src/ui',
    'extension-api/src/model',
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
  'testing/src/x.ts': [
    'core/src/engine',
    'protocol/src',
    'store/src',
    'node:fs',
    'npm:vitest',
    referenceSchema,
  ],
  // The window shows, the other processes put everything together.
  [`${desktop}/renderer/x.ts`]: [
    'ui/src',
    'texts/src',
    'protocol/src',
    'core/src/model',
    'extension-api/src/ui',
    `${kernel}/model`,
    `${kernel}/ui`,
    `${desktop}/shared/bridge.ts`,
    `${desktop}/renderer/module-uis.ts`,
  ],
  [`${desktop}/main/x.ts`]: ['npm:electron', 'node:fs', 'core/src/engine', `${kernel}/engine`],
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
    referenceSchema,
  ],
  'core/src/model/x.ts': ['core/src/engine', 'type:core/src/engine', 'type:node:fs'],
  'core/src/x.ts': ['node:fs'],
  'protocol/src/x.ts': [
    'node:fs',
    'npm:electron',
    'npm:react',
    'host/src',
    'ui/src',
    'core/src/engine',
  ],
  'extension-api/src/model/x.ts': [
    'node:fs',
    'npm:electron',
    'type:npm:react',
    'host/src',
    // The window loads this entry; a type is refused as well.
    'core/src/engine',
    'type:core/src/engine',
    'extension-api/src/engine',
  ],
  'extension-api/src/ui/x.ts': ['npm:react', 'ui/src', 'core/src/engine', 'core/src/ports'],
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
    'extension-api/src/engine',
    'extension-api/src/host',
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
    'extension-api/src/engine',
    'extension-api/src/host',
  ],
  [`${kernel}/x.ts`]: ['core/src/model'],
  [`${git}/host/x.ts`]: ['node:fs', 'npm:electron', 'npm:react', 'store/src', `${kernel}/engine`],
  'host/src/x.ts': [
    'node:fs',
    'npm:electron',
    'npm:react',
    'ui/src',
    `${kernel}/ui`,
    'texts/src',
    'testing/src',
  ],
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
    'extension-api/src/engine',
    'extension-api/src/host',
    '../apps/desktop/src/shared/bridge.ts',
  ],
  'texts/src/x.ts': ['core/src/model', 'node:fs', 'npm:react'],
  'testing/src/x.ts': [
    'npm:electron',
    'npm:react',
    'npm:zod',
    'ui/src',
    'host/src',
    '../tools/handmodell-check/src/validate.ts',
  ],
  [`${desktop}/renderer/x.ts`]: [
    'core/src/engine',
    'host/src',
    'store/src',
    'vcs/src',
    'artifacts/src',
    `${kernel}/engine`,
    `${desktop}/main/page-address.ts`,
    'extension-api/src/engine',
    'extension-api/src/host',
    'node:fs',
    'npm:electron',
    'npm:react',
  ],
  // The window imports these files, so they are under the same rule.
  [`${desktop}/shared/x.ts`]: ['core/src/engine', 'host/src', 'extension-api/src/engine'],
  // "playwright" is a devDependency: it would ship without its licence.
  [`${desktop}/main/x.ts`]: ['npm:playwright', referenceSchema],
  // Beyond that, the limits of the package hold for its tests, too.
  'core/src/engine/x.test.ts': ['node:fs', 'store/src', 'npm:react', referenceSchema],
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
  const place = path.join(copy.folder, placeOf(file));
  const isType = target.startsWith('type:');
  const specifier = specifierOf(file, target.replace(/^type:/, ''));
  mkdirSync(path.dirname(place), { recursive: true });
  writeFileSync(
    place,
    `import ${isType ? 'type ' : ''}* as x from '${specifier}';\nexport ${isType ? 'type T = typeof x' : 'const y = x'};\n`,
  );
}

const placeOf = (file: string): string => path.posix.join('packages', file);

/** Other packages by their name, files of the same package by their path. */
function specifierOf(file: string, target: string): string {
  if (target.startsWith('node:')) return target;
  if (target.startsWith('npm:')) return target.slice('npm:'.length);
  const [, folder = '', entry] = /^(.+)\/src(?:\/(\w+))?$/.exec(target) ?? [];
  if (folder !== '' && !file.startsWith(`${folder}/`)) {
    return [nameIn(path.join(copy.folder, 'packages', folder, 'package.json')), entry]
      .filter((part) => part !== undefined)
      .join('/');
  }
  const address = path.posix.relative(path.posix.dirname(placeOf(file)), placeOf(target));
  const relative = address.startsWith('.') ? address : `./${address}`;
  return relative.endsWith('.ts') ? relative : `${relative}/index.ts`;
}

beforeAll(() => {
  copy = copyRepository();
  // Every package can find these, as if it had declared them. Otherwise an
  // import would fail only because the package is not there.
  const everywhere = new Map<string, string>(
    [
      ['electron', 'apps/desktop'],
      ['playwright', 'apps/desktop'],
      ['react', 'packages/ui'],
      ['react-dom', 'packages/ui'],
      ['zod', 'packages/core'],
    ].map(([name = '', owner = '']) => [
      name,
      realpathSync(path.join(root, owner, 'node_modules', name)),
    ]),
  );
  const manifests = globSync('{packages,packages/modules,tools}/*/package.json', {
    cwd: copy.folder,
  }).map((manifest) => path.join(copy.folder, manifest));
  for (const manifest of manifests) everywhere.set(nameIn(manifest), path.dirname(manifest));
  for (const [name, target] of everywhere) {
    linkFolder(target, path.join(copy.folder, 'packages/node_modules', name));
    linkFolder(target, path.join(copy.folder, 'apps/node_modules', name));
  }
  for (const example of [...allowedExamples, ...forbiddenExamples]) write(example);
  const { stdout } = spawnSync(
    process.execPath,
    [
      'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs',
      '--config=.dependency-cruiser.mjs',
      '--output-type=json',
      'packages',
      'apps',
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
    expect(broken.get(placeOf(file))).toBeUndefined();
  });

  it.each(forbiddenExamples)('$from may not import $target', ({ file }) => {
    expect(broken.get(placeOf(file))).toBeDefined();
  });

  it('a package declares the npm packages it imports', () => {
    const example = forbiddenExamples.find(
      ({ from, target }) => from === 'ui/src/x.ts' && target === 'npm:electron',
    );
    expect(usesUndeclared.has(placeOf(example?.file ?? ''))).toBe(true);
    expect(allowedExamples.filter(({ file }) => usesUndeclared.has(placeOf(file)))).toEqual([]);
  });

  it('has an example for every rule', () => {
    const seen = new Set([...broken.values()].flat());
    expect([...seen].sort()).toMatchInlineSnapshot(`
      [
        "artifacts-imports-only-what-it-may",
        "core-imports-only-what-it-may",
        "core-model-never-imports-engine",
        "core-tests-import-only-what-they-may",
        "extension-api-for-the-window-uses-only-core-model",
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
        "only-testing-uses-tools",
        "packages-have-no-files-outside-their-areas",
        "packages-import-each-other-by-name",
        "protocol-imports-only-what-it-may",
        "protocol-uses-only-types-of-the-engine",
        "shipped-code-uses-only-dependencies",
        "store-imports-only-what-it-may",
        "testing-imports-only-what-it-may",
        "texts-imports-only-what-it-may",
        "ui-imports-only-what-it-may",
        "vcs-imports-only-what-it-may",
        "window-imports-only-what-it-may",
        "window-loads-only-its-entries-of-extension-api",
      ]
    `);
  });
});
