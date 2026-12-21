// Erzeugt tokens.css aus base.tokens.json, light.tokens.json und dark.tokens.json.
// Ohne zusätzliche Pakete. Aufruf: node build-css.mjs
//
// Regeln (docs/design/form-des-ergebnisses.md, Abschnitt 3):
// - Aus dem Punkt im Namen wird ein Bindestrich: color.surface.panel -> --color-surface-panel.
// - light und dark müssen genau dieselben Namen haben, sonst bricht das Skript ab.
// - Jede Rolle braucht eine $description.
// - Ein Textstil wird zu einer font-Kurzform und zu Einzelwerten. Die Zeilenhöhe wird
//   auf ganze Bildpunkte gerundet (Größe mal Faktor).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(here, name), 'utf8'));

/** Flattens a token tree to a Map of "a.b.c" -> token. */
export function flatten(tree, prefix = '', out = new Map()) {
  for (const [key, value] of Object.entries(tree)) {
    if (key.startsWith('$')) continue;
    const name = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && '$value' in value) out.set(name, value);
    else if (value && typeof value === 'object') flatten(value, name, out);
  }
  return out;
}

/** Follows references like "{color.palette.neutral.200}" until a real value is reached. */
export function resolve(value, all, seen = []) {
  if (typeof value === 'string' && /^\{[^}]+\}$/.test(value)) {
    const target = value.slice(1, -1);
    if (seen.includes(target)) throw new Error(`reference loop: ${[...seen, target].join(' -> ')}`);
    const token = all.get(target);
    if (!token) throw new Error(`unknown reference ${value}`);
    return resolve(token.$value, all, [...seen, target]);
  }
  return value;
}

const px = (d) => `${d.value}${d.unit}`;
function colorCss(c) {
  if (c.alpha === undefined || c.alpha === 1) return c.hex;
  const [r, g, b] = c.components.map((v) => Math.round(v * 255));
  return `rgba(${r}, ${g}, ${b}, ${c.alpha})`;
}
const familyCss = (list) => list.map((f) => (/[^a-z-]/i.test(f) ? `"${f}"` : f)).join(', ');

/** Returns the CSS declarations of one token as [name, value] pairs. */
function declarations(name, token, all) {
  const varName = `--${name.replaceAll('.', '-')}`;
  const v = resolve(token.$value, all);
  switch (token.$type) {
    case 'color': return [[varName, colorCss(v)]];
    case 'dimension': return [[varName, px(v)]];
    case 'number': case 'fontWeight': return [[varName, String(v)]];
    case 'fontFamily': return [[varName, familyCss(v)]];
    case 'duration': return [[varName, px(v)]];
    case 'cubicBezier': return [[varName, `cubic-bezier(${v.join(', ')})`]];
    case 'strokeStyle':
      return [[varName, typeof v === 'string' ? 'none' : v.dashArray.map((d) => d.value).join(' ')]];
    case 'shadow':
      return [[varName, v.map((s) => `${px(s.offsetX)} ${px(s.offsetY)} ${px(s.blur)} ${px(s.spread)} ${colorCss(s.color)}`).join(', ')]];
    case 'typography': {
      const family = familyCss(resolve(v.fontFamily, all));
      const size = v.fontSize.value;
      const line = Math.round(size * v.lineHeight);
      return [
        [varName, `${v.fontWeight} ${size}px/${line}px ${family}`],
        [`${varName}-size`, `${size}px`],
        [`${varName}-line-height`, `${line}px`],
        [`${varName}-weight`, String(v.fontWeight)],
      ];
    }
    default: throw new Error(`${name}: unknown $type ${token.$type}`);
  }
}

export function load() {
  const base = flatten(read('base.tokens.json'));
  const light = flatten(read('light.tokens.json'));
  const dark = flatten(read('dark.tokens.json'));
  const onlyLight = [...light.keys()].filter((k) => !dark.has(k));
  const onlyDark = [...dark.keys()].filter((k) => !light.has(k));
  if (onlyLight.length || onlyDark.length) {
    throw new Error(`light and dark differ. Only in light: ${onlyLight.join(', ') || '-'}. Only in dark: ${onlyDark.join(', ') || '-'}`);
  }
  for (const [name, token] of [...light, ...dark]) {
    if (!token.$description) throw new Error(`${name}: role without $description`);
    if (base.has(name)) throw new Error(`${name}: defined in base and as a role`);
  }
  return { base, light, dark };
}

function block(tokens, all, indent) {
  const lines = [];
  for (const [name, token] of tokens) {
    for (const [prop, value] of declarations(name, token, all)) lines.push(`${indent}${prop}: ${value};`);
  }
  return lines.join('\n');
}

export function buildCss() {
  const { base, light, dark } = load();
  const allLight = new Map([...base, ...light]);
  const allDark = new Map([...base, ...dark]);
  return `/* Erzeugt von build-css.mjs aus base.tokens.json, light.tokens.json und dark.tokens.json.
   Nicht von Hand ändern. Quelle sind die drei JSON-Dateien. */
:root {
  color-scheme: light;
${block(base, allLight, '  ')}
${block(light, allLight, '  ')}
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${block(dark, allDark, '    ')}
  }
}
:root[data-theme="dark"] {
  color-scheme: dark;
${block(dark, allDark, '  ')}
}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = buildCss();
  writeFileSync(join(here, 'tokens.css'), css);
  const { base, light } = load();
  console.log(`tokens.css written: ${base.size} base values, ${light.size} roles for light and dark`);
}
