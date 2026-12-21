// Macht Bilder einer Musterseite, hell und dunkel, damit die Sitzung sie selbst ansehen kann.
// Kein Code der Anwendung.
//
//   node bild.cjs <seite.html> <ziel-vorsilbe> <node_modules> [breite=1320] [themen=light,dark]
//
// <seite.html> ist die Fassung zum Ansehen aus "bauen.mjs ansehen". Die Schriftdateien kommen aus
// <node_modules> (@ibm/plex-sans, @ibm/plex-mono) statt aus dem Netz. Die Seite wird in Stücken von
// höchstens 1500 Bildpunkten Höhe abgelegt: <vorsilbe>-light-1.png, -2.png und so weiter.
// Playwright ist auf dem Rechner der Sitzung vorinstalliert (require, nicht import).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
(async () => {
  const [file, prefix, modules, w = '1320', themes = 'light,dark'] = process.argv.slice(2);
  if (!file || !prefix || !modules) { console.error('Aufruf: node bild.cjs <seite.html> <ziel-vorsilbe> <node_modules> [breite] [themen]'); process.exit(64); }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('https://cdn.jsdelivr.net/npm/**', (route) => {
    const m = route.request().url().match(/npm\/(@[^/]+\/[^@/]+)@[^/]+\/(.*)$/);
    const f = m && path.join(path.resolve(modules), m[1], m[2]);
    if (f && fs.existsSync(f)) return route.fulfill({ path: f, contentType: 'font/woff2' });
    errors.push('nicht ausgeliefert: ' + route.request().url());
    return route.abort();
  });
  await page.goto('file://' + path.resolve(file));
  for (const t of themes.split(',')) {
    await page.click(`[data-setze-thema="${t}"]`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    let i = 0;
    for (let y = 0; y < h; y += 1500) {
      await page.screenshot({ path: `${prefix}-${t}-${++i}.png`, fullPage: true, clip: { x: 0, y, width: +w, height: Math.min(1500, h - y) } });
    }
    console.log(t, 'Höhe', h, 'Stücke', i);
  }
  console.log('Fehler:', JSON.stringify(errors));
  await browser.close();
})();
