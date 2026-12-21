// Werkzeug für die Musterseiten. Kein Code der Anwendung.
//
//   node bauen.mjs symbole <node_modules>      setzt die Symbole aus symbole.json in jede Musterseite ein
//                                              (zwischen <!-- SYMBOLE:START --> und <!-- SYMBOLE:END -->)
//   node bauen.mjs ansehen <seite.html> <ziel> schreibt eine Fassung zum Ansehen in eine einzige Datei:
//                                              tokens.css, bausteine.css, seite.css und seite.js stehen darin
//
// Die Symbole stammen unverändert aus dem Paket @carbon/icons (Apache-2.0), Ordner svg/16 und svg/32.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const muster = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [mode, a, b] = process.argv.slice(2);

function sprite(modules) {
  const map = JSON.parse(readFileSync(join(muster, 'symbole.json'), 'utf8'));
  const missing = [];
  let out = '<svg xmlns="http://www.w3.org/2000/svg" class="symbole" aria-hidden="true">\n';
  for (const [meaning, name] of Object.entries(map)) {
    if (meaning.startsWith('$')) continue;
    // 68 Symbole haben eine eigene Zeichnung für 16 Bildpunkte. Sie geht vor, weil die Anwendung
    // Symbole in 16 zeichnet. Alle anderen sind die Zeichnung für 32, auf die Hälfte verkleinert.
    const small = join(modules, '@carbon/icons/svg/16', `${name}.svg`);
    const large = join(modules, '@carbon/icons/svg/32', `${name}.svg`);
    const file = existsSync(small) ? small : large;
    if (!existsSync(file)) { missing.push(`${meaning} -> ${name}`); continue; }
    const svg = readFileSync(file, 'utf8');
    const box = (svg.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 32 32';
    const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
    out += `<symbol id="i-${meaning}" viewBox="${box}">${inner}</symbol>\n`;
  }
  if (missing.length) throw new Error(`Symbole fehlen im Paket:\n  ${missing.join('\n  ')}`);
  return `${out}</svg>`;
}

if (mode === 'symbole') {
  const svg = sprite(a);
  for (const file of readdirSync(muster).filter((f) => f.endsWith('.html'))) {
    const path = join(muster, file);
    const html = readFileSync(path, 'utf8');
    const next = html.replace(/<!-- SYMBOLE:START -->[\s\S]*?<!-- SYMBOLE:END -->/, () => `<!-- SYMBOLE:START -->\n${svg}\n<!-- SYMBOLE:END -->`);
    if (next === html && !html.includes('<!-- SYMBOLE:START -->')) throw new Error(`${file}: Marke für die Symbole fehlt`);
    writeFileSync(path, next);
    console.log(`${file}: Symbole eingesetzt`);
  }
} else if (mode === 'ansehen') {
  let html = readFileSync(resolve(a), 'utf8');
  const base = dirname(resolve(a));
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) => `<style>\n${readFileSync(join(base, href), 'utf8')}\n</style>`);
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => `<script>\n${readFileSync(join(base, src), 'utf8')}\n</script>`);
  writeFileSync(resolve(b), html);
  console.log(`${b} geschrieben, ${(html.length / 1024).toFixed(0)} KB`);
} else {
  console.error('Aufruf: node bauen.mjs symbole <node_modules> | ansehen <seite.html> <ziel>');
  process.exit(64);
}
