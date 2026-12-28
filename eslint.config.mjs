import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const environments = ['pure', 'node', 'web', 'preload', 'test'];
const testFiles = ['**/*.test.ts', '**/*.test.tsx'];
/** Tests can also stand in the suites that several packages share. */
const filesWithTests = [...testFiles, 'packages/testing/src/**', 'apps/desktop/e2e/**'];

/** Switching a test off: it.skip, describe.only, it.concurrent.skip, test['skip'], xit, ... */
const switchedOffTest = 'skip|only|todo|skipIf|runIf|fails';
const testFunctions = 'it|test|describe|suite|bench';
const switchedOffTests = [
  `MemberExpression[property.name=/^(${switchedOffTest})$/]:matches([object.name=/^(${testFunctions})$/], [object.object.name=/^(${testFunctions})$/], [object.type="CallExpression"])`,
  `MemberExpression[computed=true][property.value=/^(${switchedOffTest})$/]`,
  // Options of a test: it('name', { skip: true }, ...)
  `CallExpression[callee.name=/^(${testFunctions})$/] > ObjectExpression > Property[key.name=/^(${switchedOffTest})$/]`,
  // Inside a test: it('name', (context) => context.skip())
  'CallExpression[callee.property.name="skip"]',
  'CallExpression[callee.name=/^(xit|xtest|xdescribe|fit|fdescribe)$/]',
].map((selector) => ({ selector, message: 'Tests are not switched off or singled out.' }));

const noDefaultExport = {
  selector: 'ExportDefaultDeclaration, ExportSpecifier[exported.name="default"]',
  message: 'No default exports (04-code-aufbau.md, section 7).',
};

/** Texts of the user interface stand in packages/texts (CLAUDE.md, section 6). */
const textInBraces = [
  'Literal[value=/[A-Za-z]/]',
  'TemplateLiteral:has(> TemplateElement[value.raw=/[A-Za-z]/])',
].join(', ');
const shownAttribute =
  'JSXAttribute[name.name=/^(title|alt|label|placeholder|aria-label|aria-description)$/]';
const textsInComponents = [
  'JSXText[value=/[A-Za-z]/]',
  `:matches(JSXElement, JSXFragment, ${shownAttribute}) > JSXExpressionContainer > :matches(${textInBraces})`,
  `${shownAttribute} > Literal`,
].map((selector) => ({ selector, message: 'Texts come from packages/texts.' }));

/** Names behind which every global name can be reached. */
const globalObjects = ['globalThis', 'global', 'window', 'self'];
const forbidGlobals = (/** @type {string} */ message, /** @type {string[]} */ ...names) => [
  'error',
  ...[...names, ...globalObjects].map((name) => ({ name, message })),
];

export default tseslint.config(
  {
    // handmodell-check is a tool of stage 0 with its own self-test.
    ignores: [
      '**/node_modules/',
      '**/out/',
      '**/dist/',
      '.claude/',
      'docs/',
      'tools/handmodell-check/',
      // Broken on purpose; check.test.ts expects complaints about them.
      'tools/checks/fixtures/',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [tseslint.configs.recommendedTypeChecked],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    languageOptions: {
      parserOptions: {
        project: environments.map((name) => `./tsconfig/${name}.json`),
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': ['error', { fixToUnknown: false }],
      // "void promise" would hide a promise nobody waits for.
      '@typescript-eslint/no-floating-promises': [
        'error',
        { ignoreVoid: false, checkThenables: true },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      'no-restricted-syntax': ['error', noDefaultExport],
      eqeqeq: 'error',
    },
  },
  {
    files: ['**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', noDefaultExport, ...textsInComponents] },
  },
  {
    // React relies on these rules; breaking one shows up only while it runs.
    files: [
      'packages/ui/src/**',
      'packages/{modules,integrations}/*/src/ui/**',
      'apps/desktop/{src/renderer,e2e}/**',
    ],
    extends: [reactHooks.configs.flat['recommended-latest']],
  },
  {
    files: filesWithTests,
    rules: { 'no-restricted-syntax': ['error', noDefaultExport, ...switchedOffTests] },
  },
  {
    // The tools that read these files ask for a default export.
    files: ['**/*.config.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // The core is a pure function of its input (CLAUDE.md, section 3, rule 2).
    // Clock and chance arrive through ports.
    files: ['packages/core/src/**', 'packages/modules/*/src/{model,engine}/**'],
    ignores: testFiles,
    rules: {
      'no-restricted-globals': forbidGlobals(
        'Clock and chance come through a port.',
        'Date',
        'Temporal',
        'crypto',
        'performance',
        'setTimeout',
        'setInterval',
      ),
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Chance comes through a port.' },
      ],
    },
  },
  {
    // The types of Node are known here only because of "store".
    files: ['packages/host/src/**'],
    ignores: testFiles,
    rules: {
      'no-restricted-globals': forbidGlobals(
        'The service reaches Node through "store" or through what apps/desktop gives it.',
        'process',
        'Buffer',
        'require',
        'module',
        'setTimeout',
        'setInterval',
        'setImmediate',
        'fetch',
        'console',
        'Date',
        'Temporal',
        'crypto',
        'performance',
      ),
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Chance comes from apps/desktop.' },
      ],
    },
  },
  {
    // Every other rule, tsconfig/ and the import boundaries look at .ts and .tsx.
    files: ['**/*.{mts,cts,jsx}', '{packages,apps}/**/src/**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.base],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: 'Program', message: 'Source files end in .ts or .tsx.' },
      ],
    },
  },
);
