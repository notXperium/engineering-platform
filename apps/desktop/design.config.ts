import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Carries the approved design over to packages/ui. The files in docs/design stay
// the source; nobody changes the written ones by hand, and design.config.test.ts
// complains when they differ.
// Usage: pnpm --filter @platform/desktop design

const root = path.resolve(import.meta.dirname, '../..');
const tokens = path.join(root, 'docs/design/tokens');
const symbols = path.join(root, 'docs/design/muster/symbole.json');
const target = path.join(root, 'packages/ui/src');

interface Token {
  readonly $type: string;
  readonly $value: unknown;
}
type Tokens = ReadonlyMap<string, Token>;

/** Everything that is written, by the path of the file. */
export function designFiles(): ReadonlyMap<string, string> {
  return new Map([
    [path.join(target, 'tokens/tokens.css'), styleSheet()],
    [path.join(target, 'tokens/values.ts'), values()],
    [path.join(target, 'icons/icon-table.ts'), iconTable()],
  ]);
}

/** The tool of the design session, run as it stands. */
function styleSheet(): string {
  const tool = pathToFileURL(path.join(tokens, 'build-css.mjs')).href;
  const code = `import { buildCss } from ${JSON.stringify(tool)}; process.stdout.write(buildCss());`;
  const css = execFileSync(process.execPath, ['--input-type=module', '--eval', code], {
    encoding: 'utf8',
  });
  const [, ...declarations] = css.split('*/\n');
  return [
    '/* Written by apps/desktop/design.config.ts from docs/design/tokens. Do not change by hand. */',
    // Quotes as the formatter wants them.
    declarations.join('*/\n').replaceAll(/"([^"\n]*)"/g, "'$1'"),
  ].join('\n');
}

function values(): string {
  const base = readTokens('base');
  const numbers = [...base].flatMap(([name, { $type: type, $value: value }]) => {
    const number = type === 'dimension' || type === 'duration' ? valueOf(value) : value;
    return typeof number === 'number' && type !== 'fontWeight' ? [`  '${name}': ${number},`] : [];
  });
  const colors = (['light', 'dark'] as const).flatMap((theme) => {
    const all = new Map([...base, ...readTokens(theme)]);
    return [
      `  ${theme}: {`,
      `    background: '${colorOf('color.surface.window', all)}',`,
      `    symbols: '${colorOf('color.text.default', all)}',`,
      '  },',
    ];
  });
  return `// Written by apps/desktop/design.config.ts from docs/design/tokens. Do not change by hand.

/** Named sizes in pixels, durations in milliseconds and plain numbers, for code that has to calculate. */
export const tokens = {
${numbers.join('\n')}
} as const;

/** The two roles the system needs to draw the window before and around the page. */
export const windowColors = {
${colors.join('\n')}
} as const;
`;
}

function iconTable(): string {
  const content = JSON.parse(readFileSync(symbols, 'utf8')) as Readonly<Record<string, string>>;
  const names = Object.fromEntries(
    Object.entries(content).filter(([meaning]) => !meaning.startsWith('$')),
  );
  const icons = [...new Set(Object.values(names))].sort();
  const variable = (name: string, size: number) =>
    `${name.replaceAll(/-+([a-z0-9])/g, (_match, letter: string) => letter.toUpperCase())}${size}`;
  const imports = icons.flatMap((name) =>
    [16, 32].map((size) => `import ${variable(name, size)} from '#carbon/${name}/${size}.js';`),
  );
  const key = (meaning: string) => (/^[a-z]+$/.test(meaning) ? meaning : `'${meaning}'`);
  const rows = Object.entries(names).map(
    ([meaning, name]) =>
      `  ${key(meaning)}: { 16: ${variable(name, 16)}, 32: ${variable(name, 32)} },`,
  );
  return `// Written by apps/desktop/design.config.ts from docs/design/muster/symbole.json. Do not change by hand.
// Carbon Icons, Copyright IBM Corp., Apache-2.0, unchanged.
${imports.join('\n')}

/** Meaning to drawing. A component names the meaning, never the name at Carbon. */
export const iconTable = {
${rows.map(folded).join('\n')}
} as const;

export type IconName = keyof typeof iconTable;
`;
}

/** Breaks a row that is too long for the formatter. */
function folded(row: string): string {
  if (row.length <= 100) return row;
  return row.replace('{ ', '{\n    ').replace(', 32', ',\n    32').replace(/ },$/, ',\n  },');
}

function readTokens(name: string): Tokens {
  const all = new Map<string, Token>();
  const collect = (tree: Readonly<Record<string, unknown>>, prefix: string) => {
    for (const [key, value] of Object.entries(tree)) {
      if (key.startsWith('$') || typeof value !== 'object' || value === null) continue;
      if ('$value' in value) all.set(prefix + key, value as Token);
      else collect(value as Record<string, unknown>, `${prefix}${key}.`);
    }
  };
  const text = readFileSync(path.join(tokens, `${name}.tokens.json`), 'utf8');
  collect(JSON.parse(text) as Record<string, unknown>, '');
  return all;
}

const valueOf = (value: unknown): number => (value as { readonly value: number }).value;

/** Follows a reference such as "{color.palette.neutral.100}" to its color. */
function colorOf(name: string, all: Tokens): string {
  const value = all.get(name)?.$value;
  if (typeof value === 'string') return colorOf(value.slice(1, -1), all);
  return (value as { readonly hex: string }).hex;
}

if (import.meta.main) {
  for (const [file, content] of designFiles()) {
    writeFileSync(file, content);
    console.log(path.relative(root, file));
  }
}
