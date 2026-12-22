// Import boundaries: docs/architecture/04-code-aufbau.md, section 3.
//
// Every area lists what it may import. Everything else is an error, including
// what does not exist or is not declared in the package.json of the package.

const testFile = '[.]test[.]tsx?$';
const testTools = '(^|/)node_modules/(vitest|fast-check|@testing-library/[^/]+)/';

const core = '^packages/core/src/';
const coreModel = '^packages/core/src/model/';
const zod = '(^|/)node_modules/zod/';
/** Any npm package except those that belong to one place only. */
const librariesExcept = (/** @type {string[]} */ ...names) => {
  const elsewhere = [
    'electron',
    'playwright',
    'vitest',
    'fast-check',
    '@testing-library',
    ...names,
  ];
  return `(^|/)node_modules/(?![.]pnpm/)(?!(${elsewhere.join('|')})/)`;
};
const libraries = librariesExcept();
const librariesWithoutReact = librariesExcept(
  'react',
  'react-dom',
  '@types/react',
  '@types/react-dom',
);

const modules = '^packages/(modules|integrations)/([^/]+)/src/';
/** The same module as the importing file; $1 and $2 come from `modules`. */
const own = '^packages/$1/$2/src/';

const extensionApi = '^packages/extension-api/src/';
/** The entries of extension-api that run in the window. */
const windowEntries = `${extensionApi}(model|ui)/`;
const protocol = '^packages/protocol/src/';
const store = '^packages/store/src/';
const texts = '^packages/texts/src/';
const ui = '^packages/ui/src/';
/** The reference schema of stage 0, which only "testing" passes on to tests. */
const referenceSchema = '^tools/handmodell-check/src/schema[.]ts$';

/**
 * @type {{
 *   name: string;
 *   files: string;
 *   mayImport: string[];
 *   mayUseNode?: boolean;
 * }[]}
 */
const areas = [
  { name: 'core', files: core, mayImport: [core, zod] },
  { name: 'protocol', files: protocol, mayImport: [protocol, core] },
  { name: 'extension-api', files: extensionApi, mayImport: [extensionApi, core] },
  ...['store', 'vcs', 'artifacts'].map((name) => ({
    name,
    files: `^packages/${name}/src/`,
    mayImport: [`^packages/${name}/src/`, core, librariesWithoutReact],
    mayUseNode: true,
  })),
  {
    name: 'module/model',
    files: `${modules}model/`,
    mayImport: [`${own}model/`, coreModel, extensionApi],
  },
  {
    name: 'module/engine',
    files: `${modules}engine/`,
    mayImport: [`${own}(model|engine)/`, core, extensionApi],
  },
  {
    name: 'module/ui',
    files: `${modules}ui/`,
    mayImport: [`${own}(model|ui)/`, coreModel, extensionApi, ui, texts, libraries],
  },
  {
    name: 'integration/host',
    files: `${modules}host/`,
    mayImport: [`${own}host/`, core, extensionApi],
  },
  {
    name: 'host',
    files: '^packages/host/src/',
    mayImport: [
      '^packages/(host|store|vcs|artifacts)/src/',
      core,
      protocol,
      extensionApi,
      '^packages/(modules|integrations)/[^/]+/src/(model|engine|host)/',
    ],
  },
  { name: 'ui', files: ui, mayImport: [ui, coreModel, protocol, extensionApi, texts, libraries] },
  { name: 'texts', files: texts, mayImport: [texts] },
  {
    name: 'testing',
    files: '^packages/testing/src/',
    mayImport: ['^packages/testing/src/', core, protocol, store, testTools, referenceSchema],
    mayUseNode: true,
  },
  {
    // What runs in the window. "shared" belongs to it because the window imports it.
    name: 'window',
    files: '^apps/desktop/src/(renderer|shared)/',
    mayImport: [
      '^apps/desktop/src/(renderer|shared)/',
      ui,
      texts,
      protocol,
      coreModel,
      extensionApi,
      '^packages/(modules|integrations)/[^/]+/src/(model|ui)/',
    ],
  },
];

const react = '(^react$|(^|/)node_modules/(@types/)?react/)';

/** @type {import('dependency-cruiser').IForbiddenRuleType[]} */
const forbidden = areas.flatMap(({ name, files, mayImport, mayUseNode }) => {
  const isAllowed = mayUseNode ? { dependencyTypesNot: ['core'] } : {};
  // The entry "ui" of extension-api may name the types of React; see below.
  const extra = name === 'extension-api' ? [react] : [];
  return [
    {
      name: `${name}-imports-only-what-it-may`,
      severity: 'error',
      from: { path: files, pathNot: testFile },
      to: { ...isAllowed, pathNot: [...mayImport, ...extra] },
    },
    {
      name: `${name}-tests-import-only-what-they-may`,
      severity: 'error',
      from: { path: `${files}.*${testFile}` },
      to: { ...isAllowed, pathNot: [...mayImport, ...extra, testTools, '^packages/testing/src/'] },
    },
  ];
});

forbidden.push(
  {
    name: 'core-model-never-imports-engine',
    comment: 'The user interface loads "model"; it must not get anything that changes the model.',
    severity: 'error',
    from: { path: coreModel },
    to: { path: '^packages/core/src/engine/' },
  },
  {
    name: 'extension-api-uses-only-types-of-react',
    comment: 'Only the entry "ui" may name React, and only its types.',
    severity: 'error',
    from: { path: extensionApi },
    to: { path: react, dependencyTypesNot: ['type-only'] },
  },
  {
    name: 'extension-api-names-react-only-in-ui',
    severity: 'error',
    from: { path: extensionApi, pathNot: `${extensionApi}ui/` },
    to: { path: react },
  },
  {
    name: 'protocol-uses-only-types-of-the-engine',
    comment: 'The window loads "protocol"; it must not get anything that changes the model.',
    severity: 'error',
    from: { path: protocol },
    to: { path: '^packages/core/src/engine/', dependencyTypesNot: ['type-only'] },
  },
  {
    name: 'extension-api-for-the-window-uses-only-core-model',
    comment: 'The window loads these two entries, so nothing in them may lead to "core/engine".',
    severity: 'error',
    from: { path: windowEntries, pathNot: testFile },
    to: { pathNot: [windowEntries, coreModel, react] },
  },
  {
    name: 'window-loads-only-its-entries-of-extension-api',
    comment: 'The entry "engine" would bring "core/engine" along.',
    severity: 'error',
    from: { path: [`${modules}(model|ui)/`, ui, '^apps/desktop/src/(renderer|shared)/'] },
    to: { path: extensionApi, pathNot: windowEntries },
  },
  {
    name: 'packages-have-no-files-outside-their-areas',
    comment: 'A file that belongs to no area has no rule, so it may import nothing.',
    severity: 'error',
    from: { path: '^packages/', pathNot: areas.map((area) => area.files) },
    to: {},
  },
  {
    name: 'packages-declare-what-they-import',
    comment: 'Every npm package stands in the package.json of the package that uses it.',
    severity: 'error',
    from: { path: '^(packages|apps)/' },
    to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'], pathNot: testTools },
  },
  {
    name: 'packages-import-each-other-by-name',
    comment: 'A relative import would go past the "exports" of the other package.',
    severity: 'error',
    from: { path: '^(packages/(?:(?:modules|integrations)/)?[^/]+|apps/[^/]+)/' },
    to: { dependencyTypes: ['local'], pathNot: '^$1/' },
  },
  {
    name: 'shipped-code-uses-only-dependencies',
    comment: 'The list of licences leaves out what stands under "devDependencies".',
    severity: 'error',
    from: { path: ['^apps/desktop/src/', '^packages/(?!testing/)'], pathNot: testFile },
    to: {
      dependencyTypes: ['npm-dev'],
      dependencyTypesNot: ['type-only'],
      pathNot: '(^|/)node_modules/electron/',
    },
  },
  {
    name: 'only-testing-uses-tools',
    severity: 'error',
    from: { path: '^(packages|apps)/', pathNot: '^packages/testing/src/' },
    to: { path: '^tools/' },
  },
  {
    name: 'nobody-imports-tests',
    severity: 'error',
    from: { path: '^(packages|apps)/' },
    to: { path: testFile },
  },
);

/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden,
  options: {
    // Also sees imports that are only types.
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^apps/desktop/(out|dist)/' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'types', 'node', 'default'],
      extensions: ['.ts', '.tsx', '.d.ts', '.js', '.mjs', '.cjs', '.json'],
    },
  },
};
