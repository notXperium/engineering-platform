# Bericht AP1 Fundament

| | |
| --- | --- |
| Zweig | `ap/v0.1a/01-fundament` |
| Geprüfter Commit | `ed1d259` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1a` bei `72231bb` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag `high`, aus eigenen Angaben nicht ablesbar |

## 1. Ergebnis

Gebaut ist alles; Punkt 4 (Testversion) und die Proben zu den Punkten 6 und 8 kann nur die Leitung auslösen und sind deshalb offen. Der volle Lauf auf Linux, macOS und Windows ist auf `ed1d259` grün. Vor AP6a und AP6b braucht es zwei Klärungen zur Tabelle der Importgrenzen (Abschnitt 6).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | `install`, `check`, `test` auf Linux, macOS, Windows | Ablauf „Checks“, Lauf 50903397148 auf `ed1d259`, drei Aufträge grün. Ausnahme: `guards.test.sh` läuft nur auf Linux (Abschnitt 5, Nr. 8) | erfüllt |
| 2 | Verbotener Import lässt `pnpm check` scheitern | `tools/checks/check.test.ts`, „fails for every single broken rule“ (Kern importiert `node:fs`; Modul importiert Modul). Die ganze Tabelle: `tools/checks/imports.test.ts` | erfüllt |
| 3 | Gebaute Anwendung startet auf macOS und Windows, zeigt `app.info` | Schritt „Start the built application“ (Selbsttest) und `apps/desktop/e2e/app.test.ts`, „shows app.info, which came through the real message channel“ | erfüllt |
| 4 | Release-Entwurf mit Dateien für Mac und Windows | Ablauf „Test build“; noch nie gelaufen | offen, Leitung |
| 5 | Sicherheitseinstellungen des Fensters | `apps/desktop/e2e/app.test.ts`, Gruppe „security of the window“ (5 Tests an der laufenden Anwendung); `window-options.test.ts`; `page-address.test.ts` | erfüllt |
| 6 | Wann Läufe starten; Zeitgrenze je Auftrag | `tools/checks/workflows.test.ts` prüft Auslöser, Systeme und Zeitgrenzen in den Dateien. In Wirklichkeit gesehen: Pull Request startet Linux (50901736413), mit `voll` auch Mac und Windows (50902583842) | teilweise |
| 7 | Verbote in `pnpm check` | `tools/checks/check.test.ts`, „fails for every single broken rule“; Beispiele in `tools/checks/fixtures/violations/` | erfüllt |
| 8 | Schutzliste und Etikett `regeln` | `tools/dev/protected-files.test.ts`. In Wirklichkeit gesehen: besteht mit Etikett (Pull Request 2) | teilweise |
| 9 | `tools/dev/ci-cost` | `tools/dev/ci-cost.test.ts`, „calculates the known example“ (0,346 US-Dollar aus dem Probelauf der Stufe 0) | erfüllt |
| 10 | Start auf dem Rechner der Sitzung, Bildschirmfoto | `pnpm app:self-test`; Bild selbst angesehen: zeigt Name, Version, Formatversion, Protokollversion, Betriebssystem | erfüllt |

- Punkt 4: Der Ablauf startet nur durch Hochladen in `testversion`. Schritte unter „Für die Leitung“.
- Punkt 6: Nicht gesehen sind „Hochladen ohne Pull Request startet nichts“ (seit die Abläufe im Zweig liegen, war der Pull Request immer offen) und „Hochladen in `testversion` baut“.
- Punkt 8: Das Scheitern ohne Etikett ist nur als Rechnung getestet, nicht als Lauf.

## 3. Prüfbefehle

Ausgeführt auf Commit `ed1d259`:

    $ pnpm check
    ok     types (pure) (2.0 s)
    ok     imports (2.2 s)
    ok     types (web) (2.8 s)
    ok     types (preload) (2.9 s)
    ok     format (3.3 s)
    ok     types (node) (3.8 s)
    ok     types (test) (4.5 s)
    ok     lint (8.4 s)
    real 0m8.826s

    $ pnpm test
     Test Files  15 passed (15)
          Tests  247 passed (247)
       Duration  20.05s
    24 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0
    real 0m24.230s

    $ pnpm app:build && pnpm app:self-test && pnpm test:app
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Platform App version 0.1.0 …"
          Tests  9 passed (9)

Dauer der Aufträge bei GitHub im Lauf 50903397148 (jeweils alles: installieren, `check`, `test`, bauen, Selbsttest, Test der Anwendung):

| Auftrag | Dauer |
| --- | --- |
| Checks (ubuntu-24.04) | 1:07 |
| Checks (macos-15) | 1:24, davor 5 Minuten Warten auf einen Rechner |
| Checks (windows-2025) | 1:58 |
| Protected files | 0:09 |

Ein voller Lauf kostet damit gerechnet rund 0,16 US-Dollar zu den Preisen eines privaten Repositorys.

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
7. **Einzeltypen je Umgebung:** `tsconfig/pure.json` (weder Node noch Browser), `node.json`, `web.json`, `preload.json`, `test.json`. Eine Datei, die in keiner davon vorkommt, lässt ESLint scheitern.
8. **`guards.test.sh` läuft nur auf Linux.** Es braucht `flock`; die Schutzvorrichtungen selbst gibt es nur auf dem Rechner der Sitzung. Auf Mac und Windows schreibt `pnpm test` das in die Ausgabe.
9. **Eigene Adresse `app://window`** für die Seiten statt `file://`, damit Inhaltsrichtlinie und Herkunftsprüfung wirklich greifen.
10. **Rechtschreibprüfung von Chromium ist aus.** Sie lud beim ersten Start ein Wörterbuch von einem Server von Google (im Netzprotokoll gesehen, danach weg).
11. **Entwurf der Testversion ganz oder gar nicht:** Scheitert ein Bau, löscht der Lauf seinen eigenen Entwurf; gelingt er, löscht er die älteren.
12. **Fester Startwert für alle Eigenschaftstests** in `tools/checks/test-setup.ts`.

## 6. Abweichungen von docs/architecture/

Keine Abweichung. Die Tabelle in `04-code-aufbau.md`, Abschnitt 3, lässt aber Stellen offen. Ich habe sie streng gelesen; bitte entscheiden und nachtragen:

| Stelle | So umgesetzt | Folge |
| --- | --- | --- |
| `protocol` darf nur `core` | **kein Zod** in `protocol` | AP6a soll „Prüfregeln“ für alle Nachrichten bauen. Zurzeit sind es handgeschriebene Prüfungen. Vorschlag: Zod dort erlauben. **Vor AP6a klären** |
| `host`: `node:*` steht weder unter „darf“ noch unter „darf nicht“ | verboten | AP6b muss Protokolldatei und Diagnosedatei schreiben. Vorschlag: über `store` oder `node:*` für `host` erlauben. **Vor AP6b klären** |
| `ui`, `modules/*/ui`: fremde Pakete nicht genannt | erlaubt, wenn sie im eigenen `package.json` stehen; nie Electron oder Testwerkzeug | sonst wäre React verboten |
| `testing`: `node:*` und Testwerkzeug nicht genannt | erlaubt | Probedaten lesen, gemeinsame Testreihen |
| `extension-api` | die ganze Zeile „darf `core`“, auch für den Einstieg `ui` | `ui` könnte `engine` mittelbar laden. Vorschlag: `extension-api/model` und `/ui` auf `core/model` beschränken, wenn AP4 die Verträge schreibt |

Einzutragen durch die Leitung: Node-Version (`04-code-aufbau.md`, Abschnitt 9), TypeScript 6.0.3 (`07-pakete.md`, Zeile und Hinweis 1), die Befehle aus Abschnitt 9 unten (`CLAUDE.md`, Abschnitt 5).

## 7. Neue Abhängigkeiten

Nur Pakete aus Abschnitt 8 des Auftrags, in den Versionen aus `07-pakete.md`, außer `typescript` 6.0.3 (Apache-2.0). Typ-Pakete: `@types/node` 22.20.8, `@types/react` 19.3.4, `@types/react-dom` 19.3.0 (alle MIT). Als Gegenstück verlangte kein Paket ein weiteres (`pnpm peers check`: „No peer dependency issues found“).

## 8. Nicht geprüft

- Der Ablauf „Test build“ ist nie gelaufen: Entwurf anlegen, Signatur auf dem Mac, Installer unter Windows (`installer-test.ts`), Anhängen, Aufräumen. Lokal geprüft sind nur der Auswahl-Ausdruck beim Aufräumen, die Versionsnummer `0.1.0-test.N` im Fenster und die Schutzeinstellungen des Baus für den Nutzer (ausgelesen; einziger Unterschied zum Test-Bau ist `nodeCliInspect`).
- Die Probe-Pull-Requests zu den Punkten 6 und 8.
- Das Bild des Fensters auf Mac und Windows habe ich nicht gesehen, nur den Text, den das Fenster dort laut Selbsttest zeigt.
- Auf dem Rechner der Sitzung läuft Chromium als Administrator ohne seine Prozess-Sandbox (`--no-sandbox`). Mit Sandbox geprüft ist die Anwendung bei GitHub auf allen drei Systemen.
- `pnpm app:dev` (Entwicklung mit laufender Aktualisierung) habe ich nur auf dem Rechner der Sitzung probiert, mit `--noSandbox`; das Fenster zeigte `app.info`.
- `ci-cost` mit einem privaten Repository; mehr als 1.000 Läufe im Monat (GitHub liefert dann nicht alle).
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
- `.skip`, `.only`, `.todo`, `skipIf` und `runIf` sind verboten; eine begründete Ausnahme braucht `// eslint-disable-next-line … -- Grund`.
- AP6: `ServiceError` und `TextRef` stehen vorläufig in `protocol`; sie gehören zu `CommandError` in `core`. Wirft eine Antwort im Dienst einen Fehler, gibt es noch keine Antwort `internal`.
- AP7: Die Inhaltsrichtlinie (`apps/desktop/src/main/page-address.ts`) erlaubt keine `<style>`-Blöcke zur Laufzeit und keine `data:`-Bilder; alle Rechte des Fensters sind gesperrt, auch das Schreiben in die Zwischenablage. Ein ESLint-Zusatz für React Hooks fehlt (`eslint-plugin-react-hooks`, nicht im Auftrag); Vorschlag: vor AP7 prüfen.

**Für die Leitung**

- *Punkt 4, jetzt sinnvoll:* `tools/dev/git-remote.sh push origin ap/v0.1a/01-fundament:testversion` (der Zweig muss lokal da sein). Erwartet: Ablauf „Test build“ mit den Aufträgen „Create the draft“, „Build (macos-15)“, „Build (windows-2025)“, „Remove drafts that are no longer needed“, alle grün; danach genau ein Entwurf `testversion-<n>` mit `Platform-0.1.0-test.<n>-mac-arm64.zip` und `Platform-0.1.0-test.<n>-win-x64.exe`.
- *Punkt 6:* Einen Zweig von `ap/v0.1a/01-fundament` ohne Pull Request hochladen; unter `actions/runs?branch=<zweig>` steht danach nichts. Dann Pull Request ohne Etikett: „Checks“ hat genau den Auftrag „Checks (ubuntu-24.04)“. Etikett `voll`: neuer Lauf mit drei Aufträgen. Jedes gesetzte Etikett startet „Checks“ neu, damit nie ein übersprungener Lauf einen echten verdeckt.
- *Punkt 8:* Probe-Pull-Request, der eine Leerzeile in `docs/architecture/README.md` ergänzt, Ziel `ap/v0.1a/01-fundament` (die Abläufe müssen im Zweig liegen). Ohne Etikett: Ablauf „Protected files“, Auftrag „Protected files“ scheitert und nennt die Datei. Etikett `regeln` setzen: neuer Lauf, grün. Etikett entfernen: wieder rot.
- *Schutzliste* (`tools/dev/protected-files.ts`): `.github/`, `.claude/`, `CLAUDE.md`, `docs/architecture/`, `tools/checks/`, `tools/dev/`, `package.json` und `pnpm-workspace.yaml` im Wurzelordner, `.gitattributes`, `tsconfig/`, und überall: `tsconfig*.json`, `eslint.config.*`, Einstellungen von Prettier und dependency-cruiser, `vitest.config.*`, `vite.config.*`, `.npmrc`, `.pnpmfile.*`, `.node-version`. Umbenannte Dateien zählen auch mit dem alten Namen. Nicht darauf: `package.json` der einzelnen Pakete und das Lockfile, sonst bräuchte jedes neue Paket das Etikett.

## 10. Stand

- 21:02 UTC, `a84970a`: Zweig und Bericht angelegt.
- 21:12 UTC, `02ee4b1`: Workspace, Hüllen, Electron-Schale mit `app.info` über den echten Kanal.
- 21:18 UTC: `pnpm check` mit Importgrenzen und Verboten, Wächter-Tests.
- 21:20 UTC, `ba39310`: Abläufe bei GitHub, `ci-cost`, Schutzliste. Erster Linux-Lauf grün.
- 21:26 UTC, `2976449`: Name und Texte an einer Stelle geprüft. Erster voller Lauf grün.
- 21:35 UTC, `ed1d259`: zwei unbenutzte Abhängigkeiten entfernt. Voller Lauf grün. Offen: Punkte 4, 6, 8 bei der Leitung.
