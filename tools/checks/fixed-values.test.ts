import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Looks come from the design tokens (docs/design.md, "Wie diese Datei zu lesen
// ist", rule 1): no color, font, length, duration, layer or opacity is written
// into the style sheets and components of the user interface. Where a color can
// stand, the search knows what is allowed, not what is forbidden.
//
// In code it looks at what goes to an element as a style: "style" and everything
// that is called like it, CSSProperties, changes of "element.style", keyframes,
// and the measures, colors and fonts written as attributes. Elsewhere only a text
// that is a color or a measure as a whole is found.
//
// It reads the code without running it. What it cannot see:
// - a value that comes out of another file, or out of a function of this file as
//   a number or a text (`width: wide()`); a style object from one is seen;
// - what a variable is set to after its declaration;
// - a number that is a factor, since that is a calculation: `count * 24`;
// - numbers that a library takes as options, such as `fitView({ duration: 200 })`.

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
];

// ------------------------------------------------------------- what is allowed

/** Properties whose value can hold a color, also inside of a gradient or a shadow. */
const holdsColor = new RegExp(
  '^(?:' +
    [
      '(?:.*-)?color',
      'background(?:-image)?',
      'border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?',
      'outline|fill|stroke|column-rule',
      'text-(?:decoration|emphasis|shadow)|box-shadow',
      '(?:backdrop-)?filter',
      '(?:mask|border-image|mask-border)(?:-image|-source)?',
    ].join('|') +
    ')$',
);
const wordSet = (words: string): ReadonlySet<string> => new Set(words.trim().split(/\s+/));
/** All words that may stand in one of them. A color is none of them. */
const wordsBesideColor = wordSet(`
  none solid dashed dotted double groove ridge outset hidden collapse separate transparent
  currentcolor inherit initial unset revert inset auto center top bottom left right contain cover
  repeat no-repeat repeat-x repeat-y space fixed local scroll border-box padding-box content-box
  text underline overline line-through wavy from-font evenodd nonzero round butt square miter bevel
  to at circle ellipse closest-side farthest-corner var calc min max clamp url linear-gradient
  radial-gradient conic-gradient repeating-linear-gradient drop-shadow blur alpha luminance`);
/** Colors of the system: only while it has taken over all colors (docs/design.md, 3.5). */
const systemColors = wordSet(`
  canvas canvastext linktext graytext highlight highlighttext buttontext buttonface buttonborder
  field fieldtext`);
/** Every color that has a name (CSS Color 4, 6.1), for places where any other word may stand. */
const namedColors = wordSet(`
  aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
  brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue
  darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange
  darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise
  darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen
  fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred
  indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen
  lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta
  maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue
  mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin
  navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen
  paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple
  red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet
  wheat white whitesmoke yellow yellowgreen`);

const lengthUnits =
  'px|pt|pc|cm|mm|q|in|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)';
/** Not 0. A share (50%, 1fr) and an angle (1turn) are no measure of the design. */
const measure = new RegExp(
  String.raw`(?<![\w.#-])[+-]?(?=[\d.]*[1-9])(?:\d+\.?\d*|\.\d+)(?:${lengthUnits}|m?s)\b`,
  'i',
);
const colorText =
  /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(|--color-palette-/i;

const withoutVariables = (value: string): string => {
  const next = value.replaceAll(/var\(\s*--[\w-]+\s*\)/g, ' ');
  return next === value ? value : withoutVariables(next);
};
const wordsOf = (value: string): readonly string[] =>
  value.toLowerCase().match(/(?<![\w.#-])-?[a-z][\w-]*/g) ?? [];

/** Whether this value of this property (as in a style sheet) is written by hand. */
function isFixed(
  property: string,
  value: string,
  moreWords: ReadonlySet<string> = new Set(),
): boolean {
  if (/^(font|font-size|font-family|font-weight|line-height|letter-spacing)$/.test(property)) {
    return !/^(inherit|0)?$/.test(withoutVariables(value).trim());
  }
  const unquoted = value.replaceAll(/'[^']*'|"[^"]*"|url\([^)]*\)/g, ' ');
  if (colorText.test(unquoted) || measure.test(unquoted)) return true;
  const plain = withoutVariables(unquoted).trim();
  if (property === 'z-index') return /[1-9]/.test(plain);
  if (/(^|-)opacity$/.test(property)) return !/^[01]?$/.test(plain);
  if (/-width$/.test(property) && /\b(?:thin|medium|thick)\b/.test(plain)) return true;
  if (
    /^(transition|animation)/.test(property) &&
    /\bease\b|\bcubic-bezier\(|\bsteps\(/.test(plain)
  ) {
    return true;
  }
  return wordsOf(plain).some((word) =>
    holdsColor.test(property)
      ? !wordsBesideColor.has(word) && !moreWords.has(word)
      : namedColors.has(word),
  );
}

/** Words of a text that is a value, such as "1px solid", and not a sentence. */
const wordsOfValues = wordSet(`
  all opacity transform width height left top background-color border-color box-shadow linear ease
  ease-in ease-out ease-in-out sans-serif serif monospace bold normal italic rgb rgba hsl hsla hwb
  lab lch oklab oklch color color-mix light-dark in srgb from`);
function isFixedText(text: string): boolean {
  if (!colorText.test(text) && !measure.test(text)) return false;
  return wordsOf(withoutVariables(text)).every(
    (word) => wordsBesideColor.has(word) || wordsOfValues.has(word) || namedColors.has(word),
  );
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

function inDeclarations(css: string, moreWords?: ReadonlySet<string>): string[] {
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

/** Numbers without a unit that are no value of the design. All others are lengths, times or layers. */
const plainNumbers =
  /^(?:--.*|flex(?:Grow|Shrink)?|order|grid\w*|column(?:s|Count)|orphans|widows|tabSize|zoom|scale|rotate|aspectRatio|animationIterationCount|\w*[lL]ineClamp|stroke(?:Dash\w*|Miterlimit)|offset|iterations|iterationStart)$/;
/** Measures of a drawing, written as attributes. */
const drawnNumbers =
  /^(?:width|height|x|y|x1|x2|y1|y2|r|rx|ry|cx|cy|dx|dy|strokeWidth|fontSize|opacity)$/;
const drawnTexts = /^(?:fill|stroke|stopColor|floodColor|bgcolor|fontFamily|fontWeight)$/i;
const isStyleName = (name: string): boolean => /styles?$/i.test(name);
const isStyleType = (type: ts.TypeNode | undefined): boolean =>
  type !== undefined && /\bCSSProperties\b/.test(type.getText());
const inStyleSheetForm = (name: string): string =>
  name.startsWith('--') ? name : name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

type Constant = number | string;

/** The expression without brackets and without what is said about its type. */
function bare(node: ts.Node): ts.Node {
  return ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isNonNullExpression(node)
    ? bare(node.expression)
    : node;
}

/** What the nearest variable of this name was declared with. A parameter, for example, hides it. */
function declared(use: ts.Identifier): ts.Node | undefined {
  const names = (name: ts.BindingName): boolean =>
    ts.isIdentifier(name)
      ? name.text === use.text
      : name.elements.some((one) => ts.isBindingElement(one) && names(one.name));
  for (let scope = use.parent; ; scope = scope.parent) {
    if (ts.isFunctionLike(scope) && scope.parameters.some(({ name }) => names(name))) {
      return undefined;
    }
    if (ts.isBlock(scope) || ts.isSourceFile(scope)) {
      for (const statement of scope.statements) {
        if (ts.isFunctionDeclaration(statement) && statement.name?.text === use.text) {
          return statement;
        }
        if (!ts.isVariableStatement(statement)) continue;
        const found = statement.declarationList.declarations.find(({ name }) => names(name));
        if (found) return ts.isIdentifier(found.name) ? found.initializer : undefined;
      }
    }
    if (ts.isSourceFile(scope)) return undefined;
  }
}

/** The expression behind the name of a variable or behind a part of an object, in this file. */
function behind(node: ts.Node): ts.Node | undefined {
  if (ts.isIdentifier(node)) return declared(node);
  if (!ts.isPropertyAccessExpression(node)) return undefined;
  const whole = behind(node.expression);
  const object = whole && bare(whole);
  if (!object || !ts.isObjectLiteralExpression(object)) return undefined;
  return object.properties
    .filter(ts.isPropertyAssignment)
    .find(({ name }) => nameOf(name) === node.name.text)?.initializer;
}

const nameOf = (name: ts.PropertyName | ts.JsxAttributeName): string =>
  ts.isComputedPropertyName(name)
    ? String(constant(name.expression) ?? '')
    : ts.isStringLiteralLike(name)
      ? name.text
      : name.getText();

/** What the expression is, if it is the same each time. */
function constant(expression: ts.Node, depth = 0): Constant | undefined {
  const node = bare(expression);
  // A variable can be declared with itself: "const a = a".
  if (depth > 20) return undefined;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isPrefixUnaryExpression(node)) {
    const value = constant(node.operand, depth + 1);
    if (typeof value !== 'number') return undefined;
    if (node.operator === ts.SyntaxKind.MinusToken) return -value;
    return node.operator === ts.SyntaxKind.PlusToken ? value : undefined;
  }
  if (ts.isTemplateExpression(node)) {
    const parts = node.templateSpans.map(({ expression: part, literal }) => {
      const value = constant(part, depth + 1);
      return value === undefined ? undefined : `${String(value)}${literal.text}`;
    });
    return parts.includes(undefined) ? undefined : node.head.text + parts.join('');
  }
  if (ts.isBinaryExpression(node)) {
    const left = constant(node.left, depth + 1);
    const right = constant(node.right, depth + 1);
    if (left === undefined || right === undefined) return undefined;
    const operator = node.operatorToken.kind;
    if (typeof left === 'string' || typeof right === 'string') {
      return operator === ts.SyntaxKind.PlusToken ? `${String(left)}${String(right)}` : undefined;
    }
    if (operator === ts.SyntaxKind.PlusToken) return left + right;
    if (operator === ts.SyntaxKind.MinusToken) return left - right;
    if (operator === ts.SyntaxKind.AsteriskToken) return left * right;
    return operator === ts.SyntaxKind.SlashToken ? left / right : undefined;
  }
  const source = behind(node);
  return source && constant(source, depth + 1);
}

const comparisons: ReadonlySet<ts.SyntaxKind> = new Set([
  ts.SyntaxKind.LessThanToken,
  ts.SyntaxKind.LessThanEqualsToken,
  ts.SyntaxKind.GreaterThanToken,
  ts.SyntaxKind.GreaterThanEqualsToken,
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
]);

/** The numbers and texts that the value of this expression is, or is a sum of. */
function constants(expression: ts.Node, depth = 0): readonly Constant[] {
  const node = bare(expression);
  if (depth > 20) return [];
  const value = constant(node);
  if (value !== undefined) return [value];
  const inside = (...nodes: readonly ts.Node[]) => nodes.flatMap((one) => constants(one, depth));
  if (ts.isConditionalExpression(node)) return inside(node.whenTrue, node.whenFalse);
  if (ts.isBinaryExpression(node)) {
    const operator = node.operatorToken.kind;
    if (comparisons.has(operator)) return [];
    const isScaled =
      operator === ts.SyntaxKind.AsteriskToken || operator === ts.SyntaxKind.SlashToken;
    const sides = [node.left, node.right];
    // A factor alone is no length: "width / 2".
    return inside(...(isScaled ? sides.filter((side) => constant(side) === undefined) : sides));
  }
  // tokens['space.4'] is a name, not a value.
  if (ts.isElementAccessExpression(node)) return [];
  if (ts.isCallExpression(node)) {
    const callee = bare(node.expression);
    const isCalculation = callee.getText().startsWith('Math.');
    // In "items.at(-1)" the number is no value; and a variable can come out of any function.
    if (ts.isPropertyAccessExpression(callee) && !isCalculation) return inside(callee.expression);
    return depth > 0 && !isCalculation ? [] : inside(...node.arguments);
  }
  if (ts.isIdentifier(node) || ts.isPropertyAccessExpression(node)) {
    const source = behind(node);
    return source && !ts.isFunctionLike(bare(source)) ? constants(source, depth + 1) : [];
  }
  if (ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) return [node.text];
  return inside(...node.getChildren());
}

function isFixedStyle(name: string, value: ts.Node, moreWords?: ReadonlySet<string>): boolean {
  const property = inStyleSheetForm(name);
  return constants(value).some((one) => {
    if (typeof one === 'string') return isFixed(property, one, moreWords);
    if (one === 0 || plainNumbers.test(name)) return false;
    return !(/opacity$/i.test(name) && one === 1);
  });
}

function inCode(file: string, text: string): string[] {
  const kind = file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  /** Each place once, although a style can be reached on several ways. */
  const found = new Set<ts.Node>();
  const seen = new Set<ts.Node>();

  /** Looks through everything that this expression can be as a style. */
  const inStyle = (expression: ts.Node): void => {
    const node = bare(expression);
    if (seen.has(node)) return;
    seen.add(node);
    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isSpreadAssignment(property)) inStyle(property.expression);
        else if (ts.isShorthandPropertyAssignment(property)) {
          if (isFixedStyle(property.name.text, property.name)) found.add(property);
        } else if (ts.isPropertyAssignment(property)) {
          // Several styles in one object, or a state of one.
          if (ts.isObjectLiteralExpression(bare(property.initializer))) {
            inStyle(property.initializer);
          } else if (isFixedStyle(nameOf(property.name), property.initializer)) {
            found.add(property);
          }
        }
      }
      return;
    }
    const other = behind(node);
    if (other) inStyle(other);
    else if (!ts.isPropertyAccessExpression(node)) ts.forEachChild(node, inStyle);
  };

  /** A whole style as one text: "color: red; margin: 0". */
  const isFixedStyleText = (value: ts.Node): boolean => {
    const whole = bare(value);
    const styleText = ts.isTemplateExpression(whole)
      ? whole.head.text + whole.templateSpans.map(({ literal }) => ` ${literal.text}`).join('')
      : String(constant(whole) ?? '');
    return inDeclarations(`{${styleText};}`).length > 0;
  };

  const visit = (node: ts.Node): void => {
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = nameOf(node.name);
      const { initializer } = node;
      const value =
        ts.isJsxExpression(initializer) && initializer.expression
          ? initializer.expression
          : initializer;
      const isDrawn = drawnNumbers.test(name);
      const asNumber = isDrawn && Number(constant(value)) !== 0 && !isNaN(Number(constant(value)));
      if (isStyleName(name)) inStyle(value);
      else if (asNumber || ((isDrawn || drawnTexts.test(name)) && isFixedStyle(name, value))) {
        found.add(node);
      } else if (name === 'color' && isFixedStyle('--kind', value)) {
        // A component of ours may call its kinds like this: color="neutral".
        found.add(node);
      }
    } else if (ts.isVariableDeclaration(node) && node.initializer) {
      if (isStyleName(node.name.getText()) || isStyleType(node.type)) inStyle(node.initializer);
    } else if (ts.isPropertyAssignment(node)) {
      if (isStyleName(nameOf(node.name))) inStyle(node.initializer);
    } else if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
      if (isStyleType(node.type)) inStyle(node.expression);
    } else if (ts.isFunctionLike(node)) {
      const name = node.name?.getText() ?? '';
      if (isStyleType(node.type) || isStyleName(name)) ts.forEachChild(node, inStyle);
    } else if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left)
    ) {
      const name = node.left.name.text;
      const isOfElement = /(^|\.)style$/.test(node.left.expression.getText());
      // The last two draw on a canvas.
      const isDrawing = /^(?:fill|stroke)Style$/.test(name) || name === 'font';
      if (isOfElement && name === 'cssText' && isFixedStyleText(node.right)) found.add(node);
      else if (isOfElement && isFixedStyle(name, node.right)) found.add(node);
      else if (isDrawing && isFixedStyle(name === 'font' ? name : 'color', node.right)) {
        found.add(node);
      } else if (name === 'style') inStyle(node.right);
    } else if (ts.isCallExpression(node)) {
      const [first, second] = node.arguments;
      const callee = node.expression.getText();
      if (callee.endsWith('.setProperty') && first && second) {
        if (isFixedStyle(String(constant(first) ?? ''), second)) found.add(node);
      } else if (callee.endsWith('.setAttribute') && first && second) {
        if (constant(first) === 'style' && isFixedStyleText(second)) found.add(node);
      } else if (
        callee.endsWith('.animate') ||
        (callee === 'Object.assign' && first && /(^|\.)style$/.test(first.getText()))
      ) {
        node.arguments.forEach(inStyle);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  ts.forEachChild(source, function texts(node): void {
    if (found.has(node) || ts.isImportDeclaration(node)) return;
    const isText =
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node);
    if (isText && isFixedText(node.text)) found.add(node);
    ts.forEachChild(node, texts);
  });
  return [...found].map((node) => node.getText());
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
    // Fonts in components
    style("fontFamily: 'Arial'"),
    style(`fontFamily: "'IBM Plex Sans'"`),
    ['a.tsx', '<text fontFamily="Arial" />'],
    rule("font-family: 'Arial'"),
    // Through constants of the same file
    ['a.tsx', 'const width = 240; const a = <p style={{ width }} />;'],
    ['a.tsx', "const c = 'red'; const a = <p style={{ color: c }} />;"],
    ['a.tsx', 'const W = 120 * 2; const a = <p style={{ width: W }} />;'],
    ['a.tsx', 'const W = 240; const a = <p style={{ width: `${W}px` }} />;'],
    ['a.tsx', 'const W = 240; const a = <p style={{ left: x + W }} />;'],
    ['a.tsx', 'const left = x + 240; const a = <p style={{ left }} />;'],
    ['a.tsx', 'const sizes = { big: 240 }; const a = <p style={{ width: sizes.big }} />;'],
    ['a.tsx', 'const W = 240; const a = <svg width={W} />;'],
    ['a.tsx', 'const box = { width: 240 }; const a = <p style={box} />;'],
    ['a.tsx', 'const box = { width: 240 }; const a = <p style={{ ...box, height }} />;'],
    ['a.tsx', 'const box = (d: number) => ({ left: d + 7 }); const a = <p style={box(1)} />;'],
    ['a.tsx', 'const a = <p style={useMemo(() => ({ left: 7 }), [])} />;'],
    // Everything else that goes to an element as a style
    ['a.ts', 'const box: CSSProperties = { width: 240 };'],
    ['a.ts', 'const box = { width: 240 } satisfies React.CSSProperties;'],
    ['a.ts', "const node = { id: 'a', style: { width: 240 } };"],
    ['a.tsx', '<Flow containerStyle={{ padding: 7 }} />'],
    ['a.ts', "element.style.cssText = 'margin: 0; color: teal';"],
    ['a.ts', "element.setAttribute('style', `left: ${x}px; color: teal`);"],
    ['a.ts', "Object.assign(element.style, { color: 'teal' });"],
    ['a.ts', 'element.animate([{ opacity: 0.3 }], { duration: 200 });'],
    ['a.ts', "context.fillStyle = 'teal';"],
    ['a.ts', "context.font = '12px Arial';"],
    // A sum stays a fixed length, also next to a factor
    style('left: x / 2 + 240'),
    style('width: Math.max(240, x)'),
    style('width: size ?? 240'),
    style('width: 2 * 120'),
    rule('border-width: thin'),
    rule('z-index: -1'),
    rule('list-style: linear-gradient(tomato, var(--color-text-muted))'),
  ] satisfies (readonly [string, string])[])('in %s: %s', (file, text) => {
    expect(fixedValues(file, text)).not.toEqual([]);
  });
});

it('knows every color that has a name', () => {
  expect(namedColors.size).toBe(148);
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
    // Calculated: a number is only a factor
    style('left: x - width / 2, top: -y, width: 2 * n, height: Math.round(h * 0.5)'),
    style('width: `${String((100 * value) / max)}%`, left: `${x}px`'),
    style("paddingLeft: depth * tokens['space.6'], opacity: isOn ? 1 : 0"),
    style('width: count > 3 ? wide : narrow, height: rows.at(-1).height'),
    ['a.tsx', '<circle cx={w / 2} cy={h * 0.5} r={r} />'],
    // Not a style
    ['a.ts', 'const steps = { left: 1, right: -1 };'],
    ['a.ts', 'const size = z.object({ width: z.int().min(1), height: z.int().min(1) });'],
    ['a.ts', 'flow.fitView({ padding: 0.1 });'],
    ['a.ts', "const texts = ['5s timeout', 'H2 at 3in'];"],
    // Another variable of the same name
    [
      'a.tsx',
      'const width = 240; const A = ({ width }: Props) => <p style={{ width }} />; use(width);',
    ],
    // 0, everywhere
    rule('z-index: 0; letter-spacing: 0; transition-duration: 0s; margin: 0px'),
    style("zIndex: 0, top: '0'"),
    // Words of properties that hold nothing of the design
    rule('list-style: disc; image-rendering: pixelated; color-scheme: light dark'),
    rule('--align: start; background-blend-mode: multiply; border-style: groove'),
    rule("content: '5s'; grid-template-areas: 'red blue'"),
    style("display: 'grid', flexGrow: 2, gridRow: 3, cursor: 'grab', '--depth': 2"),
    ['a.ts', "element.style.cursor = 'grabbing';"],
    ['a.tsx', '<Tag color="neutral" />'],
  ] satisfies (readonly [string, string])[])('%s: %s', (file, text) => {
    expect(fixedValues(file, text)).toEqual([]);
  });
});
