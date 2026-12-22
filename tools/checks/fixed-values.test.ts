import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Looks come from the design tokens (docs/design.md, "Wie diese Datei zu lesen
// ist", rule 1): no color, font, length, duration, layer or opacity is written
// into the style sheets and components of the user interface. Where a color can
// stand, the search knows what is allowed, not what is forbidden.

const root = path.resolve(import.meta.dirname, '../..');
const places = [
  'packages/ui/src',
  'packages/modules/*/src/ui',
  'packages/integrations/*/src/ui',
  'apps/desktop/src/renderer',
];
/** Written from the source of the tokens. */
const written = ['packages/ui/src/tokens/tokens.css', 'packages/ui/src/tokens/values.ts'];

/** Each one alone, with its reason. The last test complains when one is no longer needed. */
const exceptions: readonly {
  readonly file: string;
  readonly value: string;
  readonly why: string;
}[] = [
  {
    file: 'packages/ui/src/components/notice.css',
    value: 'max-width: 44ch',
    why: 'docs/design.md, 8.21: "höchstens 44 Zeichen breit"; so it stands in the pattern',
  },
  {
    file: 'packages/ui/src/styles/base.css',
    value: '--motion-duration-normal: 0s',
    why: 'docs/design.md, 16: with less motion the durations become 0',
  },
  {
    file: 'packages/ui/src/styles/base.css',
    value: '--motion-duration-slow: 0s',
    why: 'docs/design.md, 16: with less motion the durations become 0',
  },
  {
    file: 'packages/ui/src/components/waiting.tsx',
    value: 'width: `${String((100 * value) / max)}%`',
    why: 'the share that is done, calculated',
  },
];

// ------------------------------------------------------------- what is allowed

/** Properties whose value can hold a color, also inside of a gradient or a shadow. */
const canHoldColor =
  /^--|color|background|border|outline|fill|stroke|shadow|decoration|filter|mask|image|rule|emphasis|caret|list-style/;
/** All words that may stand in one of them. A color is none of them. */
const wordsBesideColor = new Set(
  (
    'none solid dashed dotted double hidden collapse separate transparent currentcolor inherit ' +
    'initial unset revert inset auto center top bottom left right contain cover repeat no-repeat ' +
    'repeat-x repeat-y fixed local scroll border-box padding-box content-box text underline ' +
    'overline line-through wavy from-font evenodd nonzero round butt square miter bevel to at ' +
    'circle ellipse closest-side farthest-corner var calc min max clamp url linear-gradient ' +
    'radial-gradient conic-gradient repeating-linear-gradient drop-shadow blur'
  ).split(' '),
);
/** Colors of the system: only while it has taken over all colors (docs/design.md, 3.5). */
const systemColors = new Set(
  'canvas canvastext linktext graytext highlight highlighttext buttontext buttonface buttonborder field fieldtext'.split(
    ' ',
  ),
);

const lengthUnits =
  'px|pt|pc|cm|mm|q|in|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)';
/** A share (50%, 1fr) and an angle (1turn) are no measure of the design. */
const measure = new RegExp(
  String.raw`(?<![\w.#-])[+-]?(?:\d+\.?\d*|\.\d+)(?:${lengthUnits}|m?s)\b`,
  'i',
);
const colorText =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(|--color-palette-/i;

const withoutVariables = (value: string): string => {
  const next = value.replaceAll(/var\(\s*--[\w-]+\s*\)/g, ' ');
  return next === value ? value : withoutVariables(next);
};

/** Whether this value of this property (as in a style sheet) is written by hand. */
function isFixed(property: string, value: string, moreWords = new Set<string>()): boolean {
  if (colorText.test(value) || measure.test(value)) return true;
  const plain = withoutVariables(value)
    .replaceAll(/'[^']*'|"[^"]*"|url\([^)]*\)/g, ' ')
    .trim();
  if (/^(font|font-size|font-family|font-weight|line-height|letter-spacing)$/.test(property)) {
    return !/^(inherit)?$/.test(plain);
  }
  if (property === 'z-index') return /\d/.test(plain);
  if (property === 'opacity') return !/^[01]?$/.test(plain);
  if (
    /^(transition|animation)/.test(property) &&
    /\bease\b|\bcubic-bezier\(|\bsteps\(/.test(plain)
  ) {
    return true;
  }
  if (!canHoldColor.test(property)) return false;
  const words = plain.toLowerCase().match(/(?<![\w.-])-?[a-z][\w-]*/g) ?? [];
  return words.some((word) => !wordsBesideColor.has(word) && !moreWords.has(word));
}

// ---------------------------------------------------------------- style sheets

function inStyleSheet(text: string): string[] {
  const css = text
    .replaceAll(/\/\*.*?\*\//gs, '')
    // Here a weight is the name of a file of the font, not a choice.
    .replaceAll(/@font-face\s*\{[^}]*\}/g, '');
  const { inside, outside } = splitForcedColors(css);
  const conditions = [...css.matchAll(/@(?:media|container|supports)[^{]*/g)]
    .map(([condition]) => condition.trim())
    .filter((condition) => measure.test(condition));
  return [...conditions, ...inDeclarations(outside), ...inDeclarations(inside, systemColors)];
}

function inDeclarations(css: string, moreWords?: Set<string>): string[] {
  return [...css.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:\s*([^;{}]+)(?=[;}])/g)].flatMap(
    ([, name = '', value = '']) =>
      isFixed(name, value, moreWords) ? [`${name}: ${value.trim()}`] : [],
  );
}

/** Takes the blocks out that hold only while the system has taken over the colors. */
function splitForcedColors(css: string): { readonly inside: string; readonly outside: string } {
  const start = css.search(/@media \(forced-colors: active\)\s*\{/);
  if (start < 0) return { inside: '', outside: css };
  let end = css.indexOf('{', start) + 1;
  for (let depth = 1; depth > 0 && end < css.length; end++) {
    if (css[end] === '{') depth++;
    if (css[end] === '}') depth--;
  }
  const rest = splitForcedColors(css.slice(end));
  return {
    inside: css.slice(start, end) + rest.inside,
    outside: css.slice(0, start) + rest.outside,
  };
}

// ------------------------------------------------------------------ components

/** Properties of a style, as React writes them, whose number is a measure. */
const styleNumbers =
  /^(?:(?:min|max)?(?:width|height)|(?:inline|block)Size|top|right|bottom|left|inset\w*|padding\w*|margin\w*|gap|rowGap|columnGap|border\w*|outline\w*|fontSize|fontWeight|lineHeight|letterSpacing|zIndex|opacity|strokeWidth|\w*Duration|\w*Delay|flexBasis|textIndent|translate|(?:row|column)Rule\w*)$/i;
/** Measures of a drawing, written as attributes. */
const drawnNumbers =
  /^(?:width|height|x|y|x1|x2|y1|y2|r|rx|ry|cx|cy|dx|dy|strokeWidth|fontSize|opacity)$/;
const inStyleSheetForm = (name: string): string =>
  name.startsWith('--') ? name : name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function inCode(file: string, text: string): string[] {
  const kind = file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const found: string[] = [];
  const numbers = new Map<string, number>();

  const nameOf = (name: ts.Node): string =>
    ts.isStringLiteral(name) ? name.text : name.getText(source);

  /** Every number and every text below this expression, constants of the file included. */
  const literals = (node: ts.Node): (number | string)[] => {
    if (ts.isNumericLiteral(node)) return [Number(node.text)];
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) return [node.text];
    if (ts.isIdentifier(node)) return numbers.has(node.text) ? [numbers.get(node.text) ?? 0] : [];
    // tokens['space.4'] is a name, not a value.
    if (ts.isElementAccessExpression(node)) return [];
    return node.getChildren(source).flatMap(literals);
  };
  const isFixedStyle = (name: string, value: ts.Node, takesNumber: RegExp): boolean =>
    literals(value).some((literal) =>
      typeof literal === 'number'
        ? takesNumber.test(name) && literal !== 0 && !(name === 'opacity' && literal === 1)
        : isFixed(inStyleSheetForm(name), literal),
    );

  const visit = (node: ts.Node): void => {
    const complain = () => found.push(node.getText(source));
    if (ts.isPropertyAssignment(node)) {
      const name = nameOf(node.name);
      const isStyle = styleNumbers.test(name) || canHoldColor.test(inStyleSheetForm(name));
      if (isStyle && isFixedStyle(name, node.initializer, styleNumbers)) {
        complain();
        return;
      }
    } else if (ts.isJsxAttribute(node) && node.initializer) {
      const name = nameOf(node.name);
      const isDrawn = drawnNumbers.test(name);
      const isColor = /^(?:color|fill|stroke|stopColor|floodColor|bgcolor)$/i.test(name);
      const asNumber =
        isDrawn && ts.isStringLiteral(node.initializer) && +node.initializer.text !== 0;
      if (
        asNumber ||
        ((isDrawn || isColor) && isFixedStyle(name, node.initializer, drawnNumbers))
      ) {
        complain();
        return;
      }
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      /(^|\.)style$/.test(node.left.expression.getText(source))
    ) {
      if (literals(node.right).some((literal) => literal !== 0 && literal !== '')) complain();
      return;
    } else if (
      ts.isCallExpression(node) &&
      /\.setProperty$/.test(node.expression.getText(source))
    ) {
      const [, value] = node.arguments;
      if (value && literals(value).length > 0) complain();
      return;
    } else if (
      (ts.isStringLiteralLike(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddleOrTemplateTail(node)) &&
      !ts.isImportDeclaration(node.parent) &&
      (colorText.test(node.text) || measure.test(node.text))
    ) {
      complain();
    }
    ts.forEachChild(node, visit);
  };

  ts.forEachChild(source, function collect(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isNumericLiteral(node.initializer)
    ) {
      numbers.set(node.name.getText(source), Number(node.initializer.text));
    }
    ts.forEachChild(node, collect);
  });
  visit(source);
  return found;
}

const fixedValues = (file: string, text: string): string[] =>
  file.endsWith('.css') ? inStyleSheet(text) : inCode(file, text);

// ----------------------------------------------------------------------- tests

describe('the user interface', () => {
  const files = places
    .flatMap((place) => globSync(`${place}/**/*.{css,ts,tsx}`, { cwd: root }))
    .map((file) => file.replaceAll(path.sep, '/'))
    .filter((file) => !written.includes(file) && !/\.test\.tsx?$/.test(file));
  const found = files.flatMap((file) =>
    fixedValues(file, readFileSync(path.join(root, file), 'utf8')).map((value) => ({
      file,
      value,
    })),
  );
  const isSame = (a: { file: string; value: string }, b: { file: string; value: string }) =>
    a.file === b.file && a.value === b.value;

  it('is searched as a whole', () => {
    expect(files).toContain('packages/ui/src/styles.css');
    expect(files.filter((file) => file.endsWith('.tsx')).length).toBeGreaterThan(5);
    expect(files.some((file) => file.startsWith('packages/modules/architecture/'))).toBe(true);
  });

  it('has no value of its own, except for those with a reason', () => {
    expect(found.filter((one) => !exceptions.some((exception) => isSame(one, exception)))).toEqual(
      [],
    );
  });

  it('needs every exception', () => {
    expect(exceptions.filter((exception) => !found.some((one) => isSame(one, exception)))).toEqual(
      [],
    );
  });
});

const rule = (declaration: string) => ['a.css', `.a { ${declaration}; }`] as const;
const style = (content: string) => ['a.tsx', `<p style={{ ${content} }} />`] as const;

describe('the search finds', () => {
  it.each([
    // Colors
    rule('color: #fff'),
    rule('background: rgba(0, 0, 0, 0.5)'),
    rule('color: hsl(10 20% 30%)'),
    rule('color: oklch(0.5 0.1 200)'),
    rule('color: var(--color-palette-blue-600)'),
    ...['red', 'fuchsia', 'coral', 'turquoise', 'darkcyan', 'rebeccapurple', 'lightgray'].map(
      (color) => rule(`border: var(--border-width-thin) solid ${color}`),
    ),
    rule('background: linear-gradient(to right, var(--color-text-muted), peru)'),
    rule('box-shadow: 0 0 0 var(--border-width-thin) tomato'),
    rule('--own-color: salmon'),
    rule('text-decoration: underline thistle'),
    rule('color: Highlight'),
    // Fonts
    rule('font-size: 13px'),
    rule('font-size: large'),
    rule('font-size: 90%'),
    rule('font: 400 0.8rem sans-serif'),
    rule('font-weight: 700'),
    rule('line-height: 1.4'),
    // Lengths
    ...['7px', '2ch', '3vmin', '4dvh', '1.5em', '.5rem', '2pt', '5cqw', '-3px'].map((length) =>
      rule(`margin: 0 ${length}`),
    ),
    ['a.css', '@media (max-width: 600px) { .a { margin: 0; } }'],
    // Time, layers, opacity
    rule('transition: color 200ms'),
    rule('animation: appear 0.2s'),
    rule('transition: color var(--motion-duration-fast) ease-in'),
    rule('transition-timing-function: cubic-bezier(0, 0, 1, 1)'),
    rule('z-index: 7'),
    rule('opacity: 0.35'),
    // The same in components
    style("color: '#1f5cd1'"),
    style("borderTopColor: 'red'"),
    style("outlineColor: 'rebeccapurple'"),
    style("background: isOn ? 'coral' : undefined"),
    style("'--own': 'peru'"),
    style('fontSize: 13'),
    style('width: 240'),
    style('padding: 7'),
    style('marginTop: -4'),
    style('width: isWide ? 240 : undefined'),
    style('left: start + 12'),
    style("height: '3dvh'"),
    style('zIndex: 7'),
    style('opacity: 0.5'),
    style("transition: 'opacity 200ms'"),
    ['a.tsx', '<svg width={24} height={24} />'],
    ['a.tsx', '<svg width="24" />'],
    ['a.tsx', '<path fill="red" />'],
    ['a.tsx', '<path stroke={isOn ? "teal" : "none"} strokeWidth={2} />'],
    ['a.tsx', 'const style = { paddingLeft: 7 };'],
    ['a.tsx', 'const WIDTH = 240; const a = <p style={{ width: WIDTH }} />;'],
    ['a.ts', "const width = '12px';"],
    ['a.ts', "const line = `1px solid ${'rgb(0 0 0)'}`;"],
    ['a.ts', "element.style.color = 'teal';"],
    ['a.ts', "element.style.zIndex = '7';"],
    ['a.ts', "element.style.setProperty('--own', 'teal');"],
  ] satisfies (readonly [string, string])[])('in %s: %s', (file, text) => {
    expect(fixedValues(file, text)).not.toEqual([]);
  });
});

describe('the search leaves alone', () => {
  it.each([
    rule('color: var(--color-text-default); font: var(--text-body); margin: 0'),
    rule('border: var(--border-width-thin) solid transparent; width: 100%'),
    rule('background: none; color: currentColor; font: inherit; white-space: nowrap'),
    rule('grid-template-columns: 1fr minmax(25%, auto); flex: 1 1 0; transform: rotate(1turn)'),
    rule('width: calc(100% - 2 * var(--space-7)); opacity: 0; z-index: var(--z-menu)'),
    rule('transition: background-color var(--motion-duration-fast) var(--motion-easing-exit)'),
    rule('animation: spin var(--motion-duration-spin) linear infinite; cursor: col-resize'),
    ['a.css', '/* 13px, red */ .a { margin: 0; }'],
    ['a.css', '@media (forced-colors: active) { .a { background: ButtonText; } }'],
    ['a.css', "@font-face { font-family: 'Plex'; font-weight: 500; src: url('a.woff2'); }"],
    ['a.tsx', '// #123456\n<use href="#icon" />'],
    ['a.tsx', "const size = tokens['font.size.min'];"],
    style("top: thumb.start, height: tokens['space.4'], opacity: 0, left: 0"),
    ['a.tsx', '<Icon name="add" size={32} />'],
    ['a.tsx', '<svg viewBox="0 0 16 16"><path d={d} fill="none" /></svg>'],
    ['a.ts', "const text = { title: 'Red and 90 % of it', order: 7 };"],
  ] satisfies (readonly [string, string])[])('%s: %s', (file, text) => {
    expect(fixedValues(file, text)).toEqual([]);
  });
});
