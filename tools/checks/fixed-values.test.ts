import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Looks come from the design tokens (docs/design.md, "Wie diese Datei zu lesen
// ist", rule 1): no color, no size of a font and no other length is written
// into the style sheets and components of the user interface.

const root = path.resolve(import.meta.dirname, '../..');
const places = [
  'packages/ui/src',
  'packages/modules/*/src/ui',
  'packages/integrations/*/src/ui',
  'apps/desktop/src/renderer',
];
/** Written from the source of the tokens. */
const written = ['packages/ui/src/tokens/tokens.css', 'packages/ui/src/tokens/values.ts'];

const colorNames =
  'aqua|beige|black|blue|brown|cyan|crimson|gold|gray|green|grey|indigo|ivory|khaki|lime|magenta|maroon|navy|olive|orange|orchid|pink|plum|purple|red|salmon|silver|snow|tan|teal|tomato|violet|wheat|white|yellow|[a-z]+(?:blue|gray|green|grey|orange|pink|red|white|yellow)';
const color = String.raw`#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(`;
const palette = String.raw`--color-palette-`;
const length = String.raw`(?<![\w.-])\d*\.?\d+(?:px|pt|r?em|vh|vw|cm|mm|in)\b`;

function fixedValues(file: string, text: string): string[] {
  return file.endsWith('.css') ? inStyleSheet(text) : inCode(text);
}

function inStyleSheet(text: string): string[] {
  const css = text
    .replaceAll(/\/\*.*?\*\//gs, '')
    // Here a weight is the name of a file of the font, not a choice.
    .replaceAll(/@font-face\s*\{[^}]*\}/g, '');
  const always = all(new RegExp(`${color}|${palette}|${length}`, 'gi'), css);
  const declarations = css.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g);
  const inDeclarations = [...declarations].flatMap(([whole, name = '', value = '']) => {
    const plain = value.replaceAll(/var\([^()]*\)/g, '').trim();
    const isFont = /^(font|font-size|font-family|font-weight|line-height)$/.test(name);
    if (isFont) return /^(inherit)?$/.test(plain) ? [] : [whole];
    return new RegExp(String.raw`(?<![\w-])(?:${colorNames})(?![\w-])`, 'i').test(plain)
      ? [whole]
      : [];
  });
  return [...always, ...inDeclarations];
}

function inCode(text: string): string[] {
  const code = text.replaceAll(/\/\*.*?\*\//gs, '').replaceAll(/^\s*\/\/.*$/gm, '');
  return [
    ...all(new RegExp(`(?<=['"\`][^'"\`]*)(?:${color}|${palette}|${length})`, 'gi'), code),
    // Only a style sheet chooses a font, and it chooses a named style.
    ...all(/\bfont(?:Size|Family|Weight)?\s*[:=](?!=)/g, code),
    ...all(/\blineHeight\s*[:=](?!=)/g, code),
    ...all(
      new RegExp(
        String.raw`\b(?:color|background|backgroundColor|borderColor|fill|stroke)\s*[:=]\s*\{?['"](?:${colorNames})['"]`,
        'gi',
      ),
      code,
    ),
  ];
}

const all = (pattern: RegExp, text: string): string[] =>
  [...text.matchAll(pattern)].map(([found]) => found);

describe('the user interface', () => {
  const files = places
    .flatMap((place) => globSync(`${place}/**/*.{css,ts,tsx}`, { cwd: root }))
    .map((file) => file.replaceAll(path.sep, '/'))
    .filter((file) => !written.includes(file) && !/\.test\.tsx?$/.test(file));

  it('is searched as a whole', () => {
    expect(files).toContain('packages/ui/src/styles.css');
    expect(files.filter((file) => file.endsWith('.tsx')).length).toBeGreaterThan(5);
    expect(files.some((file) => file.startsWith('packages/modules/architecture/'))).toBe(true);
  });

  it('has no color, size or font of its own', () => {
    const found = files.flatMap((file) =>
      fixedValues(file, readFileSync(path.join(root, file), 'utf8')).map(
        (value) => `${file}: ${value}`,
      ),
    );
    expect(found).toEqual([]);
  });
});

describe('the search', () => {
  it.each([
    ['a.css', '.a { color: #fff; }'],
    ['a.css', '.a { background: rgba(0, 0, 0, 0.5); }'],
    ['a.css', '.a { border: var(--border-width-thin) solid red; }'],
    ['a.css', '.a { color: var(--color-palette-blue-600); }'],
    ['a.css', '.a { font-size: 13px; }'],
    ['a.css', '.a { font-size: large }'],
    ['a.css', '.a { font: 400 0.8rem sans-serif; }'],
    ['a.css', '.a { font-weight: 700; }'],
    ['a.css', '.a { padding: 0 7px; }'],
    ['a.css', '@media print { .a { color: lightgray; } }'],
    ['a.tsx', "<p style={{ color: '#1f5cd1' }} />"],
    ['a.tsx', '<path fill="red" />'],
    ['a.tsx', '<p style={{ fontSize: 13 }} />'],
    ['a.tsx', "const width = '12px';"],
    ['a.ts', "const line = `1px solid ${'rgb(0 0 0)'}`;"],
  ])('finds a fixed value in %s: %s', (file, text) => {
    expect(fixedValues(file, text)).not.toEqual([]);
  });

  it.each([
    ['a.css', '.a { color: var(--color-text-default); font: var(--text-body); margin: 0; }'],
    ['a.css', '.a { border: var(--border-width-thin) solid transparent; width: 100%; }'],
    ['a.css', '.a { background: none; color: currentColor; font: inherit; white-space: nowrap; }'],
    ['a.css', '/* 13px, red */ .a { max-width: 44ch; grid-template-columns: 1fr auto; }'],
    ['a.css', "@font-face { font-family: 'Plex'; font-weight: 500; src: url('a.woff2'); }"],
    ['a.tsx', '// #123456\n<use href="#icon" />'],
    ['a.tsx', "const size = tokens['font.size.min'];"],
  ])('leaves %s alone: %s', (file, text) => {
    expect(fixedValues(file, text)).toEqual([]);
  });
});
