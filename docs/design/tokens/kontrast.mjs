// Misst den Kontrast der Farbpaare, die in den Bausteinen vorkommen, für Hell und Dunkel.
// Aufruf: node kontrast.mjs          gibt die Tabelle aus (Markdown)
//         node kontrast.mjs --strict bricht ab, wenn ein Paar sein Ziel verfehlt
//
// Maßstab (docs/design/festlegungen.md, P1): Text 4,5 zu 1; Bedienelemente, Zeichen und
// Linien 3 zu 1. Gerechnet wird nach der Formel der WCAG 2.2 (relative Leuchtdichte).
import { fileURLToPath } from 'node:url';
import { load, resolve } from './build-css.mjs';

// [Vordergrund, Fläche, wofür, Ziel]
export const PAIRS = [
  ['color.text.default', 'color.surface.window', 'Text in oberer Leiste und Navigation', 4.5],
  ['color.text.default', 'color.surface.panel', 'Text in rechter Leiste und Prüfleiste', 4.5],
  ['color.text.default', 'color.surface.content', 'Text in Tabellen und Feldern', 4.5],
  ['color.text.default', 'color.surface.canvas', 'Titel im Kasten', 4.5],
  ['color.text.default', 'color.surface.raised', 'Text in Menü und Dialog', 4.5],
  ['color.text.default', 'color.surface.header', 'Text im Tabellenkopf', 4.5],
  ['color.text.default', 'color.state.hover', 'Text auf einer Zeile unter dem Zeiger', 4.5],
  ['color.text.default', 'color.state.selected', 'Text auf einer ausgewählten Zeile', 4.5],
  ['color.text.default', 'color.state.selected-inactive', 'Text auf einer ausgewählten Zeile ohne Fokus', 4.5],
  ['color.text.muted', 'color.surface.window', 'Zurückgenommener Text in der Navigation', 4.5],
  ['color.text.muted', 'color.surface.panel', 'Beschriftung im Inspector', 4.5],
  ['color.text.muted', 'color.surface.content', 'Kennung in der Tabelle', 4.5],
  ['color.text.muted', 'color.surface.canvas', 'Kennung im Kasten', 4.5],
  ['color.text.muted', 'color.surface.raised', 'Kürzel im Menü', 4.5],
  ['color.text.muted', 'color.state.hover', 'Zurückgenommener Text unter dem Zeiger', 4.5],
  ['color.text.muted', 'color.state.selected', 'Kennung auf einer ausgewählten Zeile', 4.5],
  ['color.text.placeholder', 'color.surface.content', 'Platzhalter im Feld', 4.5],
  ['color.text.link', 'color.surface.panel', 'Verweis in der Prüfleiste', 4.5],
  ['color.text.link', 'color.surface.content', 'Verweis in der Arbeitsfläche', 4.5],
  ['color.text.link', 'color.state.selected', 'Aktiver Eintrag der Navigation', 4.5],
  ['color.text.on-accent', 'color.accent.default', 'Text der Hauptaktion', 4.5],
  ['color.text.on-accent', 'color.accent.hover', 'Text der Hauptaktion unter dem Zeiger', 4.5],
  ['color.text.on-tooltip', 'color.surface.tooltip', 'Text im Tooltip', 4.5],
  ['color.accent.default', 'color.surface.content', 'Markierung des aktiven Reiters, Rahmen der Auswahl', 3],
  ['color.accent.default', 'color.surface.window', 'Markierung des aktiven Eintrags', 3],
  ['color.state.focus', 'color.surface.content', 'Fokusring auf der Arbeitsfläche', 3],
  ['color.state.focus', 'color.surface.window', 'Fokusring in Leiste und Navigation', 3],
  ['color.state.focus', 'color.surface.panel', 'Fokusring in der rechten Leiste', 3],
  ['color.border.control', 'color.surface.content', 'Rahmen eines Felds auf der Arbeitsfläche', 3],
  ['color.border.control', 'color.surface.panel', 'Rahmen eines Felds in der rechten Leiste', 3],
  ['color.border.control', 'color.surface.window', 'Rahmen eines Felds in der oberen Leiste', 3],
  ['color.border.control', 'color.surface.raised', 'Rahmen eines Felds im Dialog', 3],
  ['color.border.strong', 'color.surface.canvas', 'Rahmen eines Kastens', 3],
  ['color.graph.edge', 'color.surface.canvas', 'Linie im Graph', 3],
  ['color.tone.positive.fg', 'color.surface.canvas', 'Zeichen „in Ordnung“ im Kasten', 3],
  ['color.tone.positive.fg', 'color.surface.panel', 'Text „in Ordnung“ in der rechten Leiste', 4.5],
  ['color.tone.positive.fg', 'color.surface.content', 'Text „in Ordnung“ in der Tabelle', 4.5],
  ['color.tone.attention.fg', 'color.surface.canvas', 'Zeichen „zu prüfen“ im Kasten', 3],
  ['color.tone.attention.fg', 'color.surface.panel', 'Text „zu prüfen“ in der Prüfleiste', 4.5],
  ['color.tone.attention.fg', 'color.surface.content', 'Text „zu prüfen“ in der Tabelle', 4.5],
  ['color.tone.attention.fg', 'color.tone.attention.bg', 'Text auf getönter Fläche „zu prüfen“', 4.5],
  ['color.tone.attention.border', 'color.surface.canvas', 'Kante „zu prüfen“ am Kasten (dazu immer das Zeichen)', 3],
  ['color.tone.negative.fg', 'color.surface.canvas', 'Zeichen „Problem“ im Kasten', 3],
  ['color.tone.negative.fg', 'color.surface.panel', 'Text „Problem“ in der Prüfleiste', 4.5],
  ['color.tone.negative.fg', 'color.surface.content', 'Text „Problem“ in der Tabelle', 4.5],
  ['color.tone.negative.fg', 'color.tone.negative.bg', 'Text auf getönter Fläche „Problem“', 4.5],
  ['color.tone.negative.border', 'color.surface.canvas', 'Kante „Problem“ am Kasten', 3],
  ['color.tone.positive.fg', 'color.tone.positive.bg', 'Text auf getönter Fläche „in Ordnung“', 4.5],
  ['color.tone.neutral.fg', 'color.tone.neutral.bg', 'Text auf getönter Fläche ohne Wertung', 4.5],
  ['color.tone.neutral.fg', 'color.surface.panel', 'Zeichen eines Hinweises in der Prüfleiste', 3],
  ['color.text.default', 'color.tone.attention.bg', 'Normaler Text auf getönter Fläche „zu prüfen“', 4.5],
  ['color.text.default', 'color.tone.negative.bg', 'Normaler Text auf getönter Fläche „Problem“', 4.5],
  ['color.text.on-accent', 'color.accent.pressed', 'Text der Hauptaktion beim Drücken', 4.5],
  ['color.text.on-danger', 'color.danger.default', 'Text der gefährlichen Schaltfläche', 4.5],
  ['color.text.on-danger', 'color.danger.hover', 'Text der gefährlichen Schaltfläche unter dem Zeiger', 4.5],
  ['color.text.default', 'color.surface.disabled', 'Wert in einem schreibgeschützten Feld', 4.5],
  ['color.text.muted', 'color.surface.header', 'Kopf einer Tabellenspalte', 4.5],
  ['color.accent.default', 'color.surface.panel', 'Kästchen und Schalter eingeschaltet, in der rechten Leiste', 3],
  ['color.accent.default', 'color.surface.raised', 'Kästchen und Schalter eingeschaltet, im Dialog', 3],
  ['color.scrollbar.thumb', 'color.surface.content', 'Griff des Rollbalkens (Zusatz, nicht nötig zum Bedienen)', 1.5],
  ['color.tone.negative.border', 'color.surface.content', 'Rahmen eines Felds mit Fehler', 3],
  ['color.tone.negative.fg', 'color.surface.raised', 'Fehlertext im Dialog', 4.5],
  ['color.text.default', 'color.graph.layer-node', 'Titel im Knoten einer Ebene', 4.5],
  ['color.text.muted', 'color.graph.layer-node', 'Kennung im Knoten einer Ebene', 4.5],
  ['color.accent.default', 'color.surface.canvas', 'Rahmen eines ausgewählten Kastens, ausgewählte Linie', 3],
  ['color.text.default', 'color.state.drop-target', 'Titel im Kasten, der Ziel beim Ziehen ist', 4.5],
  ['color.text.muted', 'color.state.selected', 'Kennung im ausgewählten Kasten', 4.5],
];

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export function measure() {
  const { base, light, dark } = load();
  const themes = { light: new Map([...base, ...light]), dark: new Map([...base, ...dark]) };
  const hex = (theme, name) => {
    const token = themes[theme].get(name);
    if (!token) throw new Error(`unknown token ${name}`);
    return resolve(token.$value, themes[theme]).hex;
  };
  return PAIRS.map(([fg, bg, what, target]) => {
    const l = ratio(hex('light', fg), hex('light', bg));
    const d = ratio(hex('dark', fg), hex('dark', bg));
    return { fg, bg, what, target, light: l, dark: d, ok: l >= target && d >= target };
  });
}

const fmt = (n) => `${n.toFixed(1).replace('.', ',')} : 1`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = measure();
  console.log('| Vordergrund | Fläche | Wofür | Hell | Dunkel | Ziel | Erfüllt |');
  console.log('| --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) {
    console.log(`| \`${r.fg}\` | \`${r.bg}\` | ${r.what} | ${fmt(r.light)} | ${fmt(r.dark)} | ${fmt(r.target)} | ${r.ok ? 'ja' : '**nein**'} |`);
  }
  const failed = rows.filter((r) => !r.ok);
  console.error(failed.length ? `\n${failed.length} Paar(e) unter dem Ziel` : `\nalle ${rows.length} Paare erreichen ihr Ziel`);
  if (failed.length && process.argv.includes('--strict')) process.exit(2);
}
