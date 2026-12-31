# Messwerte AP2 (Runde 1 und 2)

Abschnitte 1 bis 4 (Runde 1): gemessen am 31.12.2026 zwischen 19:57 und 20:04 UTC auf dem Rechner der Sitzung (Linux, 4 Kerne), einzeln, ohne andere Last von mir. Abschnitt 5 (Runde 2) nennt seine Zeit selbst. Jede Zeile ist die unveränderte Ausgabe.

## 1. Wie lange eine geschlossene Fläche noch da ist

Mit den gewöhnlichen Dauern (`docs/design.md`, 16): Dialog 220 ms, alles andere 80 ms. Gezählt wird im Fenster, vom ersten Bild an, in dem die Fläche geschlossen ist, bis zum ersten Bild ohne sie. Das sind je nach Lage der Bilder bis zu zwei Bilder (33 ms) mehr als die Dauer der Bewegung. Je fünf Runden. „closed at once“ heißt: geschlossen, sobald die Fläche da ist, also während sie erscheint.

Das Skript steht in Abschnitt 4. So lief es, auf dem neuen Stand und in einer Kopie der Basis `0126bb6`, beide vorher gebaut (`pnpm app:build`):

```bash
cd apps/desktop && node scripts/with-display.ts pnpm exec vitest run --config ../../tools/checks/app-tests.config.ts zz-measure.test.ts
```

Neuer Stand (Runde 1):

```text
[measured] Dialog, open for long: 233, 213, 235, 236, 232 ms
[measured] Dialog, closed at once: 240, 245, 244, 236, 244 ms
[measured] Menu, open for long: 95, 98, 101, 100, 96 ms
[measured] Menu, closed at once: 101, 94, 99, 100, 100 ms
[measured] Context menu, open for long: 98, 87, 100, 101, 92 ms
[measured] Context menu, closed at once: 92, 98, 101, 91, 91 ms
[measured] Popover, open for long: 103, 100, 98, 101, 100 ms
[measured] Popover, closed at once: 97, 101, 99, 101, 100 ms
[measured] List of a choice, open for long: 100, 97, 99, 99, 97 ms
[measured] List of a choice, closed at once: 100, 99, 99, 100, 97 ms
[measured] Tooltip, open for long: 100, 100, 100, 100, 101 ms
[measured] Tooltip, closed at once: 100, 100, 100, 100, 99 ms
[measured] Command palette, open for long: 86, 78, 86, 88, 98 ms
[measured] Command palette, closed at once: 85, 99, 91, 87, 88 ms
[measured] From the click to the field: 78, 75, 52, 50, 57, 84, 51, 63, 47, 44, 48, 53, 45, 63, 54, 44, 47, 42, 49, 60 ms
```

Vorher, Basis `0126bb6`:

```text
[measured] Dialog, open for long: 247, 256, 250, 241, 250 ms
[measured] Dialog, closed at once: 243, 24, 242, 22, 17 ms
[measured] Menu, open for long: 100, 100, 100, 100, 98 ms
[measured] Menu, closed at once: 117, 17, 116, 17, 17 ms
[measured] Context menu, open for long: 98, 95, 101, 100, 100 ms
[measured] Context menu, closed at once: 99, 100, 16, 108, 97 ms
[measured] Popover, open for long: 98, 100, 98, 99, 99 ms
[measured] Popover, closed at once: 100, 100, 99, 101, 100 ms
[measured] List of a choice, open for long: 99, 100, 100, 100, 94 ms
[measured] List of a choice, closed at once: 100, 101, 99, 97, 98 ms
[measured] Tooltip, open for long: 100, 100, 101, 101, 99 ms
[measured] Tooltip, closed at once: 100, 101, 101, 100, 101 ms
[measured] Command palette, open for long: 102, 98, 106, 99, 95 ms
[measured] Command palette, closed at once: 21, 10, 32, 8, 34 ms
[measured] From the click to the field: 82, 56, 61, 48, 56, 51, 51, 47, 50, 45, 52, 46, 45, 42, 43, 51, 42, 40, 42, 42 ms
```

Vorher verschwanden Dialog, Menü, Kontextmenü und Palette also oft sofort (8 bis 34 ms), aber nicht jedes Mal: Kam das Schließen, bevor der Browser die Bewegung begonnen hatte, blendeten sie aus. Bei Popover, Liste und Tooltip hat diese Messung den Fehler nicht gezeigt.

Die letzte Zeile ist die Zeit vom Klick auf „New interface“ bis zum Fokus im Feld für den Namen, 20 Runden: neu 42 bis 84 ms, vorher 40 bis 82 ms.

## 2. Die Zeitfenster der Tests

Jeder Test sagt selbst, wie viel er von seinem Fenster gebraucht hat (`[motion]`). Aus `components.test.ts` und `closing-dialog.test.ts`:

```text
[motion] .dialog was closed after: 100 of 3000 ms
[motion] .dialog faded for: 3019 of 3000 ms
[motion] .dialog got brighter by 0.000 of 0.1
[motion] .menu was closed after: 33 of 3000 ms
[motion] .menu faded for: 3034 of 3000 ms
[motion] .menu got brighter by 0.000 of 0.1
[motion] .popover was closed after: 0 of 3000 ms
[motion] .popover faded for: 3030 of 3000 ms
[motion] .popover got brighter by 0.000 of 0.1
[motion] .choice-list was closed after: 33 of 3000 ms
[motion] .choice-list faded for: 3034 of 3000 ms
[motion] .choice-list got brighter by 0.000 of 0.1
[motion] .tooltip was closed after: 317 of 3000 ms
[motion] .tooltip faded for: 3032 of 3000 ms
[motion] .tooltip got brighter by 0.000 of 0.1
[motion] a closed toast was looked at after: 0 of 3000 ms
[motion] .menu was opened again after about: 50 of 3000 ms
[motion] .popover was opened again after about: 50 of 3000 ms
[motion] Escape came and was looked at after 83, 83, 83, 83, 67, 67, 83, 83, 83, 83, 83, 100, 83, 83, 83, 83, 83, 100, 100, 117 of 3000 ms
```

## 3. Dieselben Tests auf einem viermal langsameren Fenster

In Kopien beider Dateien, gleich nach dem Start des Fensters, eingefügt und danach wieder entfernt:

```ts
const session = await page.context().newCDPSession(page);
await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
```

Das bremst das Rechnen im Fenster auf ein Viertel, nicht den Prozess des Tests und nicht den Dienst. Alle 26 Tests beider Dateien bestanden:

```text
[motion] .dialog was closed after: 233 of 3000 ms
[motion] .dialog faded for: 3026 of 3000 ms
[motion] .dialog got brighter by 0.000 of 0.1
[motion] .menu was closed after: 83 of 3000 ms
[motion] .menu faded for: 3043 of 3000 ms
[motion] .menu got brighter by 0.000 of 0.1
[motion] .popover was closed after: 33 of 3000 ms
[motion] .popover faded for: 3020 of 3000 ms
[motion] .popover got brighter by 0.000 of 0.1
[motion] .choice-list was closed after: 83 of 3000 ms
[motion] .choice-list faded for: 3023 of 3000 ms
[motion] .choice-list got brighter by 0.000 of 0.1
[motion] .tooltip was closed after: 333 of 3000 ms
[motion] .tooltip faded for: 3010 of 3000 ms
[motion] .tooltip got brighter by 0.000 of 0.1
[motion] a closed toast was looked at after: 33 of 3000 ms
[motion] .menu was opened again after about: 217 of 3000 ms
[motion] .popover was opened again after about: 150 of 3000 ms
[motion] not reduced, a dialog fades for 220ms, linux
[motion] Escape came and was looked at after 467, 617, 417, 400, 350, 367, 433, 450, 367, 433, 417, 367, 417, 533, 533, 450, 417, 433, 483, 450 of 3000 ms
```

## 4. Das Skript der Messung

Lag während der Messung als `apps/desktop/e2e/zz-measure.test.ts` und ist kein Teil der Anwendung.

```ts
// Measures how long a closed surface is still there, at the usual durations,
// and how long the field for the name of a new interface needs. Only prints.
import { it } from 'vitest';
import { GraphBench, likeThePattern, sampleWithView } from './graph-bench.ts';
import { openShowcase } from './showcase/open-showcase.ts';

const ROUNDS = 5;
type Noting = typeof globalThis & { gone: Promise<string>; picked: number; ready: number };

it('surfaces', { timeout: 300_000 }, async () => {
  const s = await openShowcase({ view: 'components' });
  const { page } = s;
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first();
  const enter = (name: string) => async () => {
    await button(name).focus();
    await page.keyboard.press('Enter');
  };
  const escape = () => page.keyboard.press('Escape');
  const away = () => page.mouse.move(700, 5);
  const cases = [
    ['Dialog', '.dialog', enter('Dialog'), escape],
    ['Menu', '.menu', enter('Menu'), escape],
    ['Context menu', '.menu', () => button('Context menu').click({ button: 'right' }), escape],
    ['Popover', '.popover', enter('Popover'), escape],
    [
      'List of a choice',
      '.choice-list',
      async () => {
        await page.getByRole('combobox', { name: 'Unit' }).focus();
        await page.keyboard.press('Enter');
      },
      escape,
    ],
    ['Tooltip', '.tooltip', () => button('Add link').hover(), away],
  ] as const;
  for (const [name, selector, open, close] of cases) {
    for (const how of ['open for long', 'closed at once'] as const) {
      const times: string[] = [];
      for (let round = 0; round < ROUNDS; round++) {
        await away();
        await page.waitForTimeout(600);
        await open();
        await page.locator(selector).waitFor();
        if (how === 'open for long') await page.waitForTimeout(400);
        await page.evaluate((wanted) => {
          (globalThis as Noting).gone = new Promise((resolve) => {
            let start: number | undefined;
            const look = () => {
              const element = document.querySelector(wanted);
              if (element?.matches('[data-state="closed"]')) start ??= performance.now();
              if (element) requestAnimationFrame(look);
              else resolve(start === undefined ? 'at once' : (performance.now() - start).toFixed(0));
            };
            look();
          });
        }, selector);
        await close();
        times.push(await page.evaluate(() => (globalThis as Noting).gone));
      }
      console.log(`[measured] ${name}, ${how}: ${times.join(', ')} ms`);
    }
  }
  await s.close();

  const w = await openShowcase({});
  for (const how of ['open for long', 'closed at once'] as const) {
    const times: string[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      await w.page.waitForTimeout(300);
      await w.page.keyboard.press('Meta+k');
      await w.page.locator('.palette').waitFor();
      if (how === 'open for long') await w.page.waitForTimeout(400);
      await w.page.evaluate(() => {
        (globalThis as Noting).gone = new Promise((resolve) => {
          let start: number | undefined;
          const look = () => {
            const element = document.querySelector('.palette');
            if (element?.matches('[data-state="closed"]')) start ??= performance.now();
            if (element) requestAnimationFrame(look);
            else resolve(start === undefined ? 'at once' : (performance.now() - start).toFixed(0));
          };
          look();
        });
      });
      await w.page.keyboard.press('Escape');
      times.push(await w.page.evaluate(() => (globalThis as Noting).gone));
    }
    console.log(`[measured] Command palette, ${how}: ${times.join(', ')} ms`);
  }
  await w.close();
});

it('the field for the name of a new interface', { timeout: 300_000 }, async () => {
  const size = { width: 1640, height: 1040 };
  const bench = new GraphBench(
    await openShowcase({ projects: [sampleWithView(likeThePattern)], size, system: 'mac' }),
  );
  await bench.box('EL-001').waitFor();
  await bench.settled();
  await bench.page.evaluate(() => {
    const seen = globalThis as Noting;
    window.addEventListener('click', () => (seen.picked = performance.now()), true);
    window.addEventListener(
      'focusin',
      ({ target }) => {
        if ((target as Element).matches('.g-name__input')) seen.ready = performance.now();
      },
      true,
    );
  });
  const times: number[] = [];
  for (let round = 0; round < 20; round++) {
    const { x, y, height } = await bench.rect(bench.box('EL-012'));
    const to = await bench.middle(bench.box('EL-010'));
    await bench.pull({ x, y: y + height / 2 }, to);
    await bench.page.getByRole('menuitem', { name: 'New interface' }).click();
    await bench.page.keyboard.type('I2S audio');
    await bench.page.locator('.g-name__input').waitFor();
    await bench.settled();
    times.push(
      await bench.page.evaluate(() => {
        const { picked, ready } = globalThis as Noting;
        return ready - picked;
      }),
    );
    await bench.press('Escape');
    await bench.step('undo');
  }
  console.log(`[measured] From the click to the field: ${times.map((t) => t.toFixed(0)).join(', ')} ms`);
  await bench.showcase.close();
});
```

## 5. „asks before changes are lost that cannot be written (P12)“ (Runde 2, K7)

### 5.1 Wer geschrieben hat

12 Läufe des alten Tests auf `5193d26` (31.12.2026, 21:44 bis 21:46 UTC), je mit neuem Start. Statt zu scheitern, gab der Klick auf „Try again“ nach 4 s auf, und der Test druckte das Protokoll des Dienstes (`logs/service.log`): 10-mal kam der Klick an, 2-mal nicht. Je ein Beispiel; vorn stehen die Sekunden der Uhr (genauer schreibt das Protokoll nicht), `call session.save` ist eine Anfrage des Fensters:

```text
XX clicked true ## 19Z start   | 20Z save  changed-outside | 20Z reload  unreadable-file | 20Z reload  unreadable-file | 20Z call session.save internal | 21Z reload  unreadable-file | 21Z call projects.close conflict | 21Z reload  unreadable-file | 21Z reload  ok | 21Z save  ok | 21Z call session.save ok
XX clicked false ## 23Z start   | 24Z save  changed-outside | 24Z reload  unreadable-file | 24Z reload  unreadable-file | 24Z call session.save internal | 25Z reload  unreadable-file | 25Z call projects.close conflict | 25Z reload  ok | 25Z save  ok
```

Ohne Klick fehlt am Ende die Anfrage `call session.save ok`: Der Dienst hat von selbst neu versucht und geschrieben. Mit Klick steht sie da; dort war der eigene Versuch des Dienstes gerade noch an der beschädigten Datei gescheitert (das letzte `unreadable-file` ohne Anfrage danach).

### 5.2 Der neue Test, 26-mal hintereinander

Mit dem Skript der Leitung, `p12-probe.sh <Arbeitsverzeichnis> 26 <Datei>`; es ruft je Lauf `vitest run … projects-service -t "asks before changes are lost"` auf:

```text
run 1: ok 13071ms 21:47:26
run 2: ok 13027ms 21:47:40
run 3: ok 13128ms 21:47:54
run 4: ok 13115ms 21:48:08
run 5: ok 13417ms 21:48:23
run 6: ok 13238ms 21:48:37
run 7: ok 13142ms 21:48:52
run 8: ok 13513ms 21:49:07
run 9: ok 13457ms 21:49:22
run 10: ok 13000ms 21:49:36
run 11: ok 12997ms 21:49:50
run 12: ok 12915ms 21:50:04
run 13: ok 12949ms 21:50:18
run 14: ok 12985ms 21:50:32
run 15: ok 12973ms 21:50:46
run 16: ok 12958ms 21:51:00
run 17: ok 12915ms 21:51:13
run 18: ok 12977ms 21:51:27
run 19: ok 13024ms 21:51:41
run 20: ok 13011ms 21:51:55
run 21: ok 12907ms 21:52:09
run 22: ok 32932ms 21:52:43
run 23: ok 12921ms 21:52:57
run 24: ok 12932ms 21:53:11
run 25: ok 13007ms 21:53:25
run 26: ok 12885ms 21:53:39
passed 26, failed 0 of 26
```

Der eine Lauf mit 32,9 s ist der seltene Fall, in dem der Dienst mitten in den fünf Klicks von selbst versucht hat; dann wartet der Test auf den nächsten eigenen Versuch, höchstens 30 s.
