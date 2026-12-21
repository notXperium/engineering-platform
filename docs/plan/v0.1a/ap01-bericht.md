# Bericht AP1 Fundament

| | |
| --- | --- |
| Zweig | `ap/v0.1a/01-fundament` |
| Geprüfter Commit | `cac2822` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1a` bei `72231bb`, zusammengeführt mit `ed96193` |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag `high`, aus eigenen Angaben nicht ablesbar |

## Runde 2

| Befund | Geändert | Belegt durch |
| --- | --- | --- |
| A, G | `tools/checks/lint.ts` sucht nicht mehr selbst im Text. ESLint nennt die Kommentare, die es als Einstellung liest; jeder davon muss mit `eslint-disable-line` oder `eslint-disable-next-line` beginnen, einen Regelnamen und nach dem ersten ` -- ` einen Grund haben. Lässt sich eine Datei nicht lesen, scheitert die Prüfung. Folge: Auch `/* global … */` und `/* exported … */` scheitern, denn ESLint liest sie als Einstellung | `check.test.ts` mit den drei Proben `settings-with-allowed-words.ts`, `disable-file-with-allowed-words.ts`, `disable-without-rule-name.ts` in `fixtures/violations/`; erlaubt: `comment-about-eslint.ts` in `fixtures/allowed/` |
| B | `only-testing-uses-tools` meint nur `tools/` im Wurzelordner | `check.test.ts`: `uses-tool-of-the-package.ts` bindet `./tools/select.ts` im eigenen Paket ein und besteht; `imports.test.ts` belegt weiter das Verbot |
| F | Abschnitt 9 berichtigt: keine Ausnahme für `.skip` | – |

Beide Tests waren vor der Behebung rot. Nicht behoben, wie entschieden: C, D, E. Zu D: Die Sperre beim Ausführen umgeht auch `--reporter` auf der Befehlszeile, nicht nur `-t`, wie unten in Runde 1 steht.

## Runde 1

Alle Befunde, die der Auftrag verlangt, sind geschlossen. Zu jedem gab es zuerst ein Beispiel oder einen Test, der rot war. Die Befunde 12 und 16 hat die Leitung danach im Ablauf „Test build“ gesehen.

| Befund | Geändert | Belegt durch |
| --- | --- | --- |
| 1, 9 | Das Verbot gilt auch in `packages/testing/src` und `apps/desktop/e2e`. Dazu die Sperre beim Ausführen: `tools/checks/every-test-runs.ts` lässt beide Läufe scheitern, sobald ein Test nicht lief. Ausnahme ist nur `-t` auf der Befehlszeile | `check.test.ts` mit `skip-in-shared-suite.ts`; `test-runs.test.ts` mit fünf Schreibweisen in `fixtures/skipped-tests/`, je für `pnpm test` und `pnpm test:app` |
| 2 | Verboten sind `.mts`, `.cts` und `.jsx` überall, `.js`, `.mjs`, `.cjs` in den Ordnern `src` | `check.test.ts` mit `other-ending.mts`, `other-ending.cts`, `plain-javascript.js` |
| 3 | `lint.ts` durchsucht den ganzen Text statt einzelner Zeilen. Erlaubt ist nur noch die Form für eine Zeile mit Regel und Grund; auch `/* eslint-disable … */` für eine ganze Datei scheitert jetzt | `check.test.ts` mit `settings-over-lines.ts`, `disable-for-whole-file.ts`; erlaubt: `disable-with-reason.ts` |
| 4 | Beide Einstellungen von Vitest und `tsconfig/test.json` erfassen alle `*.test.ts(x)` unter `packages`, `apps` und `tools`. Die Einstellung für `test:app` liegt jetzt in `tools/checks/app-tests.config.ts` | `test-runs.test.ts`, „every test file is checked and belongs to exactly one run“, mit neun ungewöhnlichen Orten |
| 5 | Lesen der Dateiliste als eigene Funktion `changedFiles`; Seiten liest `tools/dev/github.ts` | `protected-files.test.ts`, „include those on the second page“, „include the old name of a renamed file“. Gegenprobe selbst gemacht: ohne weitere Seiten und ohne alten Namen scheitert je ein Test |
| 6 | `host` wird mit den Node-Typen geprüft, weil `store` sie braucht. Damit `host` dadurch nichts dazubekommt, sind `process`, `Buffer`, Zeitgeber, `fetch` und `console` dort jetzt verboten | `check.test.ts`: `host-uses-store.ts` und `store-uses-node.ts` bestehen, `host-uses-node.ts` scheitert |
| 7 | Regel `packages-import-each-other-by-name` | `check.test.ts` mit `relative-import-leaves-package.ts` |
| 8 | Regel `window-…` nach der neuen Zeile. Sie gilt auch für `src/shared`, sonst käme `host` auf dem Umweg ins Fenster. `testing` ohne beliebige npm-Bibliotheken | `imports.test.ts`, Zeilen `renderer`, `shared`, `testing` |
| 10 | `globalThis`, `global`, `window`, `self` sind im Kern und in `host` verboten | `check.test.ts` mit `clock-by-global-object.ts` |
| 11 | Text in `{'…'}` und in Backticks, auch in Attributen wie `aria-label` | `check.test.ts` mit `text-in-braces.tsx`, `text-in-backticks.tsx`, `label-in-braces.tsx` |
| 12 | Aufräumen läuft immer (`if: always()`); `shell: bash` schaltet `pipefail` ein | `workflows.test.ts`, zwei Tests. Nicht im Lauf gesehen |
| 14 | Beispiel `host` → `node:fs`. Für `protocol` und Zod keines | `imports.test.ts` |
| 15 | Vier Einträge auf der Schutzliste ergänzt | `protected-files.test.ts` |
| 16 | Kleiner Programmname nur noch für Windows und Linux. `packaged-app.ts` liest den Namen aus dem Ordner. „Test build“ sucht ihn im Archiv | Selbsttest auf dem Mac im vollen Lauf; `workflows.test.ts`. Archiv für den Mac hier auf Linux gebaut (unsigniert): der Schritt findet `Platform.app/Contents/MacOS/Platform`, mit kleinem Namen scheitert er |
| 17 | `ci-cost` fragt Tag für Tag und scheitert mit Meldung, wenn ein Tag 1.000 Läufe erreicht | `ci-cost.test.ts`, Gruppe „runsOf“ |
| 19 | Regel `shipped-code-uses-only-dependencies`: Ausgelieferter Code bindet keine `devDependencies` ein, außer Electron. Die Liste nimmt die `dependencies` von `apps/desktop` auf. Der Bau packt sie in das Programm (`externalizeDeps: false`) | `imports.test.ts` (`main` → `playwright`); `licences.test.ts` |
| Vergleichsschema | `testing` darf genau `handmodell-check/schema` einbinden (Eintrag in `exports`), alles andere aus `tools/` scheitert | `check.test.ts`: `testing-uses-reference-schema.ts` besteht samt Typprüfung; `imports.test.ts` |

Nicht behoben, wie entschieden: 13 und 18.

**Geänderte bestehende Tests:** `imports.test.ts` schrieb erlaubte Importe zwischen Paketen als relative Pfade. Genau die verbietet Befund 7; die Beispiele nennen jetzt den Paketnamen. Kein Beispiel ist entfallen.

**Namen (Befund 16):**

| | Mac | Windows |
| --- | --- | --- |
| Programm | `Platform.app` (vorher `platform.app`) | `platform.exe`, unverändert |
| Installationsordner | wohin der Nutzer es zieht | `%LOCALAPPDATA%\Programs\platform`, unverändert |
| Ordner der Nutzerdaten | `~/Library/Application Support/Platform` | `%APPDATA%\Platform` |

Die Ordner der Nutzerdaten folgen aus `productName`; gesehen habe ich nur den auf Linux (`~/.config/Platform`).

## 1. Ergebnis

AP1 ist nach Runde 2 fertig. Der volle Lauf auf Linux, macOS und Windows ist auf `cac2822` grün. Die Befunde 12 und 16 hat die Leitung im echten Lauf gesehen (Testversion 3).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | `install`, `check`, `test` auf Linux, macOS, Windows | Ablauf „Checks“, Lauf 50917467974 auf `cac2822`, drei Aufträge grün. Ausnahme: `guards.test.sh` läuft nur auf Linux (Abschnitt 5, Nr. 8) | erfüllt |
| 2 | Verbotener Import lässt `pnpm check` scheitern | `tools/checks/check.test.ts`, „fails for every single broken rule“ (Kern importiert `node:fs`; Modul importiert Modul). Die ganze Tabelle: `tools/checks/imports.test.ts` | erfüllt |
| 3 | Gebaute Anwendung startet auf macOS und Windows, zeigt `app.info` | Schritt „Start the built application“ (Selbsttest) und `apps/desktop/e2e/app.test.ts`, „shows app.info, which came through the real message channel“ | erfüllt |
| 4 | Release-Entwurf mit Dateien für Mac und Windows | Ablauf „Test build“, Lauf 50906096221, von der Leitung ausgelöst und gesehen (Prüfbericht) | erfüllt |
| 5 | Sicherheitseinstellungen des Fensters | `apps/desktop/e2e/app.test.ts`, Gruppe „security of the window“ (5 Tests an der laufenden Anwendung); `window-options.test.ts`; `page-address.test.ts` | erfüllt |
| 6 | Wann Läufe starten; Zeitgrenze je Auftrag | `tools/checks/workflows.test.ts` prüft Auslöser, Systeme und Zeitgrenzen in den Dateien. In Wirklichkeit gesehen: Pull Request startet Linux (50901736413), mit `voll` auch Mac und Windows (50902583842). Den Rest hat die Leitung gesehen (`docs/STATUS.md`) | erfüllt |
| 7 | Verbote in `pnpm check` | `tools/checks/check.test.ts`, „fails for every single broken rule“; Beispiele in `tools/checks/fixtures/violations/` | erfüllt |
| 8 | Schutzliste und Etikett `regeln` | `tools/dev/protected-files.test.ts`. In Wirklichkeit gesehen: besteht mit Etikett (Pull Request 2). Das Scheitern ohne Etikett hat die Leitung gesehen (Pull Request 3) | erfüllt |
| 9 | `tools/dev/ci-cost` | `tools/dev/ci-cost.test.ts`, „calculates the known example“ (0,346 US-Dollar aus dem Probelauf der Stufe 0) | erfüllt |
| 10 | Start auf dem Rechner der Sitzung, Bildschirmfoto | `pnpm app:self-test`; Bild selbst angesehen: zeigt Name, Version, Formatversion, Protokollversion, Betriebssystem | erfüllt |

## 3. Prüfbefehle

Ausgeführt auf Commit `cac2822`:

    $ pnpm check
    ok     types (pure) (2.6 s)
    ok     imports (4.0 s)
    ok     types (preload) (4.2 s)
    ok     types (web) (4.3 s)
    ok     format (4.9 s)
    ok     types (node) (5.0 s)
    ok     types (test) (5.7 s)
    ok     lint (11.4 s)
    real 0m11.908s

    $ pnpm test
     Test Files  17 passed (17)
          Tests  309 passed (309)
       Duration  27.83s
    24 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0
    real 0m32.826s

    $ pnpm app:build && pnpm app:self-test && pnpm test:app   (in Runde 1 auf dem Stand von `be72976`; in Runde 2 nur bei GitHub)
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Platform App version 0.1.0 …"
          Tests  9 passed (9)

Dauer der Aufträge bei GitHub im Lauf 50917467974 (jeweils alles: installieren, `check`, `test`, bauen, Selbsttest, Test der Anwendung):

| Auftrag | Dauer |
| --- | --- |
| Checks (ubuntu-24.04) | 0:57 |
| Checks (macos-15) | 1:08, davor 5 Minuten Warten auf einen Rechner |
| Checks (windows-2025) | 1:47 |
| Protected files | 0:14 |

Ein voller Lauf kostet damit gerechnet rund 0,16 US-Dollar (je Auftrag auf volle Minuten gerundet) zu den Preisen eines privaten Repositorys.

## 4. Was gebaut wurde

| Ort | Einstiege und Inhalt |
| --- | --- |
| `@platform/core` | `/model` (nur `FORMAT_VERSION`), `/engine`, `/ports` (leer). Einen Einstieg ohne Zusatz gibt es nicht, damit die Oberfläche `engine` nicht versehentlich lädt |
| `@platform/protocol` | `Request`, `Response`, `Event`, `ServiceError`, `TextRef`, `PROTOCOL_VERSION`, `isMessage`, `messageId`; `Channel` (ein Ende der Verbindung); `methods`, `isMethod`, `MethodMap`, `AppInfo` |
| `@platform/host` | `createHost({ appVersion, os }).serve(channel)`; beantwortet `app.info` |
| `@platform/ui` | `mountApp({ root, channel, moduleUis })`; darin der Aufruf-Teil `createServiceClient` und die vorläufige Seite |
| `@platform/extension-api` | `/model`, `/engine`, `/host` leer; `/ui` mit `ModuleUi` (nur `id`) |
| `@platform/texts` | `appName` (einzige Stelle des Namens), `appInfoTexts` |
| `@platform/testing` | `createChannelPair()`: zwei verbundene Enden in einem Prozess |
| `@platform/store`, `artifacts`, `vcs` | leere Hüllen |
| `@platform/module-kernel`, `-architecture`, `-requirements` | leere Hüllen mit `/model`, `/engine`, `/ui` |
| `apps/desktop` | Hauptprozess, Brücke, Dienst-Prozess, Fenster. Anmelde-Datei der Module: `src/renderer/module-uis.ts` (leere Liste) |
| `tools/checks` | `check.ts` (`pnpm check`), `lint.ts`, Wächter-Tests |
| `tools/dev` | `ci-cost`, `protected-files.ts`, `run-guards-test.ts` |
| `.github/workflows` | `checks.yml`, `protected-files.yml`, `test-build.yml` |

`packages/integrations/` ist im Workspace und in den Importregeln vorgesehen, aber noch ohne Paket: Die Architektur nennt dort erst ab v0.5 Namen.

**Lizenzen:** `apps/desktop/scripts/third-party-notices.ts` erzeugt beim Bau `THIRD-PARTY-NOTICES.txt` aus `pnpm licenses list`, mit vollem Lizenztext je Paket, samt Schrift und Symbolsatz. Fehlt einem Paket der Lizenztext, bricht der Bau ab.

## 5. Entscheidungen

1. **Node 22.23.5** für Entwicklung und Läufe, festgelegt in `.node-version`. Das ist die Version, die auf dem Rechner der Sitzung ohne weiteres Zutun läuft. Der Dienst selbst läuft in Electron mit Node 24; das prüft der Test der gebauten Anwendung.
2. **TypeScript 6.0.3** statt 7.1.2. Probe mit 7.1.2: `tsc`, dependency-cruiser und Vitest liefen, ESLint brach ab: `Error: typescript-eslint does not support TS 7.0.` (Rückgabewert 2, mit `typescript-eslint` 8.77.0). Ohne `typescript-eslint` fehlt das Verbot des Versprechens ohne `await`.
3. **pnpm 12.30.1:** Auf dem Rechner der Sitzung liest das vorinstallierte pnpm 10.28.0 `packageManager` und lädt die richtige Version von selbst. Bei GitHub tut es `corepack enable pnpm`. Die Protokolle nennen auf allen Systemen `pnpm v12.30.1`.
4. **Messprogramm von IBM:** `allowBuilds` in `pnpm-workspace.yaml` verbietet das Installationsskript der drei Pakete auf jedem Rechner. Es startet also nie, auch ohne `IBM_TELEMETRY_DISABLED`; bei GitHub ist die Variable zusätzlich gesetzt. Jedes weitere Paket mit Installationsskript hält `pnpm install` an, bis es dort eingetragen ist.
5. **`typescript-eslint` 8.76.0**, nicht 8.77.0: Letztere ist vom selben Tag, und pnpm 12 nimmt Pakete unter einem Tag nur mit Ausnahme-Einträgen.
6. **Zusätzliche Regeln in `pnpm check`**, die der Auftrag nicht nennt, weil sie `CLAUDE.md` durchsetzen: keine Uhr und kein Zufall in `core` und den Kern-Seiten der Module; keine Texte in Komponenten; keine Default-Exporte; `void versprechen` zählt als „ohne `await`“; Einstellungen für ESLint in einer Datei sind verboten. Entfernen: ein Block in `eslint.config.mjs`.
7. **Einzeltypen je Umgebung:** `tsconfig/pure.json` (weder Node noch Browser), `node.json` (auch `host`, siehe Runde 1), `web.json`, `preload.json`, `test.json`. Eine Datei, die in keiner davon vorkommt, lässt ESLint scheitern.
8. **`guards.test.sh` läuft nur auf Linux.** Es braucht `flock`; die Schutzvorrichtungen selbst gibt es nur auf dem Rechner der Sitzung. Auf Mac und Windows schreibt `pnpm test` das in die Ausgabe.
9. **Eigene Adresse `app://window`** für die Seiten statt `file://`, damit Inhaltsrichtlinie und Herkunftsprüfung wirklich greifen.
10. **Rechtschreibprüfung von Chromium ist aus.** Sie lud beim ersten Start ein Wörterbuch von einem Server von Google (im Netzprotokoll gesehen, danach weg).
11. **Entwurf der Testversion ganz oder gar nicht:** Scheitert ein Bau, löscht der Lauf seinen eigenen Entwurf; gelingt er, löscht er die älteren.
12. **Fester Startwert für alle Eigenschaftstests** in `tools/checks/test-setup.ts`.

## 6. Abweichungen von docs/architecture/

Keine Abweichung. Zu entscheiden bleibt, was schon in `docs/STATUS.md` steht: Zod in `protocol` (vor AP6a), `extension-api/model` und `/ui` nur mit `core/model` (mit AP4).

In `04-code-aufbau.md`, Abschnitt 3, bitte nachtragen:

- Die Zeile für den Code des Fensters gilt auch für `apps/desktop/src/shared`.
- Ausgelieferter Code bindet nur `dependencies` ein, keine `devDependencies` (Ausnahme: Electron und reine Typen). Nur so ist die Liste der Lizenzen vollständig.
- Quelldateien enden auf `.ts` oder `.tsx`.
- `host` bekommt auch Zeitgeber, `console` und `process` nur über einen Zugang von außen.

## 7. Neue Abhängigkeiten

Nur Pakete aus Abschnitt 8 des Auftrags, in den Versionen aus `07-pakete.md`, außer `typescript` 6.0.3 (Apache-2.0). Typ-Pakete: `@types/node` 22.20.8, `@types/react` 19.3.4, `@types/react-dom` 19.3.0 (alle MIT). Als Gegenstück verlangte kein Paket ein weiteres (`pnpm peers check`: „No peer dependency issues found“).

## 8. Nicht geprüft

- „Test build“ habe ich nicht selbst gesehen; das hat die Leitung (Testversion 3). Das Scheitern beim Auflisten der Entwürfe belegt nur der Test auf die Zeile `shell: bash`.
- Ob GitHub bei einem Pull Request mit mehr als 3.000 Dateien alle liefert; das Skript merkt es nicht.
- Das Bild des Fensters auf Mac und Windows habe ich nicht gesehen, nur den Text, den das Fenster dort laut Selbsttest zeigt.
- Auf dem Rechner der Sitzung läuft Chromium als Administrator ohne seine Prozess-Sandbox (`--no-sandbox`). Mit Sandbox geprüft ist die Anwendung bei GitHub auf allen drei Systemen.
- `pnpm app:dev` (Entwicklung mit laufender Aktualisierung) habe ich nur auf dem Rechner der Sitzung probiert, mit `--noSandbox`; das Fenster zeigte `app.info`.
- `ci-cost` mit einem privaten Repository; mehr als 1.000 Läufe nur gegen einen nachgestellten Ersatz.
- Die Schutzliste schützt vor Versehen, nicht vor Absicht: Ein Pull Request kann den Ablauf selbst ändern, der ihn prüft. Das fällt nur beim Lesen der Änderungen auf.

## 9. Für die Nachbarn

**Befehle**

| Befehl | Wirkung |
| --- | --- |
| `pnpm check`, `pnpm test` | wie in `CLAUDE.md`; `pnpm format` bringt den Code in Form |
| `pnpm app:build` | baut die Anwendung für diesen Rechner nach `apps/desktop/dist/` |
| `pnpm app:self-test` | startet die gebaute Anwendung, prüft das Fenster, Bild in `apps/desktop/dist/self-test/window.png`. Auf dem Rechner der Sitzung mit unsichtbarem Bildschirm, von selbst |
| `pnpm test:app` | Playwright an der gebauten Anwendung (T8), Bild in `apps/desktop/dist/pictures/`. Braucht vorher `pnpm app:build`, nicht den Bau für den Nutzer |
| `tools/dev/ci-cost [JJJJ-MM]` | Verbrauch des Monats |

**Fallen**

- Importe innerhalb eines Pakets nennen die Endung (`./x.ts`), sonst kann Node die Datei nicht direkt laden.
- Ein neuer Einstieg eines Pakets steht in `exports` der `package.json`; ein neuer Ordner braucht einen Platz in `tsconfig/` und in `.dependency-cruiser.mjs`.
- fast-check 5 hat keinen Default-Export: `import * as fc from 'fast-check'`.
- Probedaten unter `packages/testing/fixtures/` behalten ihre Bytes (`.gitattributes`), Prettier fasst sie nicht an.
- Fremde Pakete immer über den Namen einbinden (`@platform/core/model`), nie über `../..`.
- Eine Bibliothek, die im Programm landet, steht unter `dependencies`, nie unter `devDependencies`.
- AP2: `import { TYPES } from 'handmodell-check/schema'` geht nur in `packages/testing/src`.
- v0.1b, v0.1c: Der Bau packt alles in das Programm und liefert kein `node_modules` mit. `@parcel/watcher` und `dugite` bringen Binärdateien mit und brauchen dann eine Ausnahme in `electron.vite.config.ts` und `electron-builder.config.mjs`.
- `.skip`, `.only`, `.todo`, `skipIf` und `runIf` sind verboten, ohne Ausnahme: Auch mit Begründung für ESLint scheitert der Lauf. Ein Test, der nur auf einem System gilt, wird dort angemeldet, wo er gilt, und nirgends übersprungen. Den Weg dafür legt die Leitung mit dem Auftrag für AP5 fest.
- AP6: `ServiceError` und `TextRef` stehen vorläufig in `protocol`; sie gehören zu `CommandError` in `core`. Wirft eine Antwort im Dienst einen Fehler, gibt es noch keine Antwort `internal`.
- AP7: Die Inhaltsrichtlinie (`apps/desktop/src/main/page-address.ts`) erlaubt keine `<style>`-Blöcke zur Laufzeit und keine `data:`-Bilder; alle Rechte des Fensters sind gesperrt, auch das Schreiben in die Zwischenablage. Ein ESLint-Zusatz für React Hooks fehlt (`eslint-plugin-react-hooks`, nicht im Auftrag); Vorschlag: vor AP7 prüfen.

**Für die Leitung**

- *Schutzliste* (`tools/dev/protected-files.ts`): `.github/`, `.claude/`, jede `CLAUDE.md`, `docs/architecture/`, `tools/checks/`, `tools/dev/`, `tools/handmodell-check/`, `apps/desktop/scripts/`, `.mcp.json`, `package.json` und `pnpm-workspace.yaml` im Wurzelordner, `.gitattributes`, `tsconfig/`, und überall: `tsconfig*.json`, `eslint.config.*`, Einstellungen von Prettier und dependency-cruiser, `vitest.config.*`, `vite.config.*`, `.npmrc`, `.pnpmfile.*`, `.node-version`. Umbenannte Dateien zählen auch mit dem alten Namen. Nicht darauf: `package.json` der einzelnen Pakete und das Lockfile, sonst bräuchte jedes neue Paket das Etikett.

## 10. Stand

- 21:02 UTC, `a84970a`: Zweig und Bericht angelegt.
- 21:12 UTC, `02ee4b1`: Workspace, Hüllen, Electron-Schale mit `app.info` über den echten Kanal.
- 21:18 UTC: `pnpm check` mit Importgrenzen und Verboten, Wächter-Tests.
- 21:20 UTC, `ba39310`: Abläufe bei GitHub, `ci-cost`, Schutzliste. Erster Linux-Lauf grün.
- 21:26 UTC, `2976449`: Name und Texte an einer Stelle geprüft. Erster voller Lauf grün.
- 21:35 UTC, `ed1d259`: zwei unbenutzte Abhängigkeiten entfernt. Voller Lauf grün. Offen: Punkte 4, 6, 8 bei der Leitung.
- 22:10 UTC, `54291d4`: Runde 1 begonnen, `stufe-v0.1a` (`c3aad71`) zusammengeführt, Beispiele zu den Befunden rot.
- 22:18 UTC, `be72976`: alle verlangten Befunde behoben, voller Lauf grün. Als Nächstes: Testversion durch die Leitung.
- 22:44 UTC, `cac2822`: Runde 2, `ed96193` zusammengeführt, Befunde A, B, F, G behoben, voller Lauf grün.
