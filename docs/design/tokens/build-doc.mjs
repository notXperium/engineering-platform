// Schreibt die Tabellen der benannten Werte und den Nachweis des Kontrasts nach docs/design.md.
// Ohne zusätzliche Pakete. Aufruf: node build-doc.mjs          (schreibt die Blöcke neu)
//                                  node build-doc.mjs --check  (bricht ab, wenn docs/design.md veraltet ist)
//
// In docs/design.md steht jeder erzeugte Block zwischen zwei Zeilen:
//   <!-- ERZEUGT:<name> START -->
//   <!-- ERZEUGT:<name> ENDE -->
// Alles dazwischen ersetzt dieses Skript. Quelle sind die drei JSON-Dateien in diesem Ordner.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, resolve } from './build-css.mjs';
import { measure } from './kontrast.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, '..', '..', 'design.md');

const { base, light, dark } = load();
const allLight = new Map([...base, ...light]);
const allDark = new Map([...base, ...dark]);

const num = (n) => String(n).replace('.', ',');
const colorText = (c) => {
  if (c.alpha === undefined || c.alpha === 1) return `\`${c.hex}\``;
  return `\`${c.hex}\`, ${num(Math.round(c.alpha * 100))} % deckend`;
};
const familyName = (ref) => (String(ref).includes('mono') ? 'IBM Plex Mono' : 'IBM Plex Sans');

/** Human-readable value of one token, in German. */
function valueText(token, all) {
  const v = resolve(token.$value, all);
  switch (token.$type) {
    case 'color': return colorText(v);
    case 'dimension': return `${num(v.value)} ${v.unit}`;
    case 'number': return num(v);
    case 'fontWeight': return String(v);
    case 'fontFamily': return v.join(', ');
    case 'duration': return `${num(v.value)} ${v.unit}`;
    case 'cubicBezier': return `cubic-bezier(${v.join(', ')})`;
    case 'strokeStyle':
      return typeof v === 'string' ? 'durchgezogen' : `Strich und Lücke: ${v.dashArray.map((d) => d.value).join(' ')}`;
    case 'shadow':
      return v.map((s) => `${s.offsetX.value} ${s.offsetY.value} ${s.blur.value} ${s.spread.value} ${colorText(s.color)}`).join('; ');
    case 'typography': {
      const size = v.fontSize.value;
      return `${familyName(v.fontFamily)}, ${size} / ${Math.round(size * v.lineHeight)}, Gewicht ${v.fontWeight}`;
    }
    default: throw new Error(`unknown $type ${token.$type}`);
  }
}

/** For a role: the palette step it points to, e.g. "neutral.100". */
const paletteRef = (token) => {
  const m = typeof token.$value === 'string' && token.$value.match(/^\{color\.palette\.([^}]+)\}$/);
  return m ? ` (${m[1]})` : '';
};

const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const byPrefix = (map, ...prefixes) => [...map].filter(([name]) => prefixes.some((p) => name === p || name.startsWith(`${p}.`)));
const valueRows = (prefixes) => byPrefix(base, ...prefixes).map(([name, t]) => [`\`${name}\``, t.$description ?? '', valueText(t, base)]);

const blocks = {
  palette() {
    const families = new Map();
    for (const [name, t] of byPrefix(base, 'color.palette')) {
      const [, , family, step] = name.split('.');
      if (!families.has(family)) families.set(family, []);
      families.get(family).push(`${step} \`${resolve(t.$value, base).hex}\``);
    }
    return table(['Familie', 'Name', 'Stufen und Werte'], [...families].map(([f, steps]) => [f, `\`color.palette.${f}.<stufe>\``, steps.join(' · ')]));
  },
  rollen() {
    return table(['Name', 'Bedeutung', 'Hell', 'Dunkel'], [...light].map(([name, t]) => [
      `\`${name}\``, t.$description, valueText(t, allLight) + paletteRef(t), valueText(dark.get(name), allDark) + paletteRef(dark.get(name)),
    ]));
  },
  kontrast() {
    const fmt = (n) => `${num(n.toFixed(1))} : 1`;
    const rows = measure();
    const failed = rows.filter((r) => !r.ok);
    if (failed.length) throw new Error(`contrast target missed: ${failed.map((r) => `${r.fg} on ${r.bg}`).join(', ')}`);
    return `${table(['Vordergrund', 'Fläche', 'Wofür', 'Hell', 'Dunkel', 'Ziel', 'Erfüllt'], rows.map((r) => [`\`${r.fg}\``, `\`${r.bg}\``, r.what, fmt(r.light), fmt(r.dark), fmt(r.target), 'ja']))}\n\nGemessen mit \`docs/design/tokens/kontrast.mjs\`: ${rows.length} Paare, alle erreichen ihr Ziel.`;
  },
  schrift: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['font'])),
  textstile() {
    return table(['Name', 'Wofür', 'Schrift', 'Größe / Zeilenhöhe', 'Gewicht'], byPrefix(base, 'text').map(([name, t]) => {
      const v = resolve(t.$value, base);
      return [`\`${name}\``, t.$description, familyName(v.fontFamily), `${v.fontSize.value} / ${Math.round(v.fontSize.value * v.lineHeight)}`, String(v.fontWeight)];
    }));
  },
  abstaende: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['space'])),
  masse: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['size'])),
  formen: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['radius', 'border', 'shadow', 'z'])),
  bewegung: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['motion'])),
  graph: () => table(['Name', 'Bedeutung', 'Wert'], valueRows(['graph'])),
  verzeichnis() {
    const roles = [...light].map(([name, t]) => [`\`${name}\``, t.$description, valueText(t, allLight), valueText(dark.get(name), allDark)]);
    const rest = [...base].filter(([name]) => !name.startsWith('color.palette')).map(([name, t]) => [`\`${name}\``, t.$description ?? '', valueText(t, base)]);
    const palette = byPrefix(base, 'color.palette').map(([name, t]) => [`\`${name}\``, valueText(t, base)]);
    return [
      `**Rollen der Farben** (${roles.length} Namen, je ein Wert für Hell und Dunkel)`, '', table(['Name', 'Bedeutung', 'Hell', 'Dunkel'], roles), '',
      `**Werte, die in Hell und Dunkel gleich sind** (${rest.length} Namen)`, '', table(['Name', 'Bedeutung', 'Wert'], rest), '',
      `**Grundpalette** (${palette.length} Namen; nur die Rollen dürfen darauf verweisen, nie eine Komponente)`, '', table(['Name', 'Wert'], palette),
    ].join('\n');
  },
};

let text = readFileSync(target, 'utf8');
const found = [];
text = text.replace(/(<!-- ERZEUGT:([a-z-]+) START -->\n)[\s\S]*?(<!-- ERZEUGT:\2 ENDE -->)/g, (all, start, name, end) => {
  if (!blocks[name]) throw new Error(`docs/design.md: unknown block ${name}`);
  found.push(name);
  return `${start}${blocks[name]()}\n${end}`;
});
const missing = Object.keys(blocks).filter((b) => !found.includes(b));
if (missing.length) throw new Error(`docs/design.md: block missing: ${missing.join(', ')}`);

if (process.argv.includes('--check')) {
  if (text !== readFileSync(target, 'utf8')) {
    console.error('docs/design.md is out of date. Run: node docs/design/tokens/build-doc.mjs');
    process.exit(2);
  }
  console.log(`docs/design.md is up to date (${found.length} blocks)`);
} else {
  writeFileSync(target, text);
  console.log(`docs/design.md: ${found.length} blocks written`);
}
