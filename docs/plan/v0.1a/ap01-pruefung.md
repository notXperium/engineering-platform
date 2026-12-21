# Prüfung AP1 Fundament

Abgelegt von der leitenden Sitzung am 21.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a86ffd0c123d2a5fa`, 234.722 Tokens, 19,8 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap01-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `9a862ab` im Zweig `ap/v0.1a/01-fundament` (Code zuletzt `ed1d259`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `72231bb` |
| Modell | Fable 5.2 (`claude-fable-5-2`); Denkstufe aus eigenen Angaben nicht ablesbar |

`$W` = `/home/user/engineering-platform/.claude/worktrees/agent-a86ffd0c123d2a5fa`. Arbeitsverzeichnis am Ende sauber (`git status` leer, HEAD `9a862ab`).

## 1. Urteil

**Nicht bestanden.** Die Architektur ist eingehalten, alle Läufe sind grün, und die zehn Abnahmepunkte sind im Wortlaut belegt. Aber vier Verbote und Schutzvorrichtungen lassen sich umgehen, ohne dass `pnpm check` oder `pnpm test` es merken, und eine Gegenprobe zur Schutzliste bleibt grün (Befunde 1 bis 5, alle klein zu beheben).

Selbst ausgeführt auf `9a862ab`: `pnpm check` 8 Schritte ok (10,6 s); `pnpm test` 15 Dateien, 247 Tests, dazu 24 und 52 bestanden (29 s); `pnpm app:build`, `pnpm app:self-test` (SELF-TEST-OK), `pnpm test:app` 9 Tests. Stimmt mit dem Bericht überein.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | Lauf 50904960765 auf `9a862ab`, drei Aufträge grün | In den Protokollen gelesen: je „15 passed“, pnpm 12.30.1. `guards.test.sh` nur auf Linux (im Bericht genannt) |
| 2 | erfüllt | `tools/checks/check.test.ts` „fails for every single broken rule“, `tools/checks/imports.test.ts` | Jede Zeile „darf nicht“ der Tabelle hat ein Beispiel |
| 3 | erfüllt | Schritt „Start the built application“, `apps/desktop/e2e/app.test.ts` | Protokoll: `SELF-TEST-OK … platform=darwin arch=arm64` und `platform=win32 arch=x64`, mit Text des Fensters |
| 4 | erfüllt (nur gelesen) | Lauf 50906096221 | Entwurf `testversion-1` mit `Platform-0.1.0-test.1-mac-arm64.zip` und `…-win-x64.exe`. Nicht gesehen: Scheitern eines Baus, Löschen älterer Entwürfe |
| 5 | erfüllt | `e2e/app.test.ts` Gruppe „security of the window“, `window-options.test.ts`, `page-address.test.ts` | Gegenproben unten |
| 6 | nicht prüfbar (Teile gesehen) | `tools/checks/workflows.test.ts` | Der Test belegt nur, was in den Dateien steht (Auslöser, Zeitgrenze je Auftrag: 20/5/5/25/5). Gesehen: Lauf 50901736413 nur Linux, mit `voll` drei Aufträge, `testversion` baut. Nicht gesehen: Hochladen ohne Pull Request |
| 7 | erfüllt im Wortlaut | `check.test.ts` mit `fixtures/violations/` | Je ein Beispiel scheitert. Die Verbote sind aber umgehbar: Befunde 1 bis 3 |
| 8 | nicht prüfbar | `tools/dev/protected-files.test.ts` | Der Test belegt nur die Rechnung (`judge`, `protectedAmong`). Selbst gelesen, nur lesend: Skript gegen Pull Request 2 liefert alle 137 Dateien über zwei Seiten und besteht mit Etikett. Scheitern ohne Etikett: nicht gesehen. Siehe Befund 5 |
| 9 | erfüllt | `tools/dev/ci-cost.test.ts` „calculates the known example“ | Selbst gestartet: Dezember 22/9/9 Minuten, 0,78 US-Dollar; nachgerechnet, stimmt |
| 10 | erfüllt | `pnpm app:self-test` | Bild `$W/apps/desktop/dist/self-test/window.png` angesehen: Name, drei Versionen, Betriebssystem |

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `.dependency-cruiser.mjs`: `core` darf `node:*` | `check.test.ts` und vier Fälle in `imports.test.ts` scheitern |
| 2 | `host` darf `node:*`, `protocol` darf Zod | kein Test der Importgrenzen scheitert (147 bestanden); siehe Befund 14 |
| 7 | `eslint.config.mjs`: `no-explicit-any` aus | `check.test.ts` scheitert |
| 7 | `tools/checks/test-setup.ts`: fester Startwert entfernt | `property-tests.test.ts` scheitert |
| 5 | Inhaltsrichtlinie, `will-navigate`, Rechte-Sperre entfernt, neu gebaut | drei Tests in `e2e/app.test.ts` scheitern |
| 5 | `resolvePage` ohne Ordnerprüfung | drei Tests in `page-address.test.ts` scheitern |
| 5 | Herkunftsprüfung des Absenders in `main/index.ts:31` entfernt, neu gebaut | **kein Test scheitert** (9 bestanden); Befund 13 |
| 8 | `protected-files.ts`: `--paginate` und `previous_filename` entfernt | **kein Test scheitert** (29 bestanden); Befund 5 |
| 6 | `timeout-minutes` aus einem Auftrag entfernt; `pull_request_target` gesetzt | `workflows.test.ts` scheitert beide Male |
| 9 | Preis für macOS geändert | drei Tests in `ci-cost.test.ts` scheitern |
| Name | `'Platform'` als Zeichenkette in `main/index.ts` | `app-name.test.ts` scheitert |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `$W/eslint.config.mjs:90` | Das Verbot von `.skip` gilt nur in `*.test.ts(x)`. In einer gemeinsamen Testreihe unter `packages/testing/src/` (dort kommen die Vertragstests von AP5 hin) gehen `it.skip` und `describe.skipIf` durch | Probe: Reihe in `packages/testing/src/`, Aufruf aus `packages/host/src/x.test.ts`: `pnpm check` 8 mal ok, Vitest „2 skipped“, Rückgabewert 0 |
| 2 | muss | `$W/eslint.config.mjs:48` | ESLint liest nur `.ts` und `.tsx`. Dateien `.mts` und `.cts` stehen in den tsconfigs, werden aber nie gelintet: dort gilt kein einziges Verbot | Probe `packages/ui/src/x.mts` mit `any` und `packages/core/src/model/x.mts` mit `Date.now()`: `pnpm check` meldet beide nicht |
| 3 | muss | `$W/tools/checks/lint.ts:24` | Die Suche nach Einstellungen in einer Datei prüft zeilenweise `/\/\*\s*eslint\s/`. Steht nach `/* eslint` ein Zeilenumbruch, greift sie nicht, ESLint nimmt die Einstellung aber an. Damit ist jede Regel ohne Begründung abschaltbar | Probe: `/* eslint⏎ @typescript-eslint/no-explicit-any: off */` plus `any`: Schritte „lint“ und „format“ ok |
| 4 | muss | `$W/vitest.config.ts:7`, `$W/apps/desktop/e2e/vitest.config.ts:8`, `$W/tsconfig/test.json:11` | `tsconfig/test.json` nimmt `apps/desktop/**/*.test.ts(x)` auf, Vitest läuft aber nur über `apps/*/{src,scripts}/**/*.test.ts` und die oberste Ebene von `e2e/`. Solche Tests werden geprüft und gelintet, aber nie ausgeführt | Drei absichtlich falsche Tests (`src/renderer/x.test.tsx`, `e2e/flows/x.test.ts`, `apps/desktop/x.test.ts`): ESLint ok, in `tsc --listFilesOnly` enthalten, in `vitest list` beider Einstellungen nicht |
| 5 | muss | `$W/tools/dev/protected-files.ts:46-64` | Das Lesen der Dateiliste (Seiten, umbenannte Dateien) hat keinen Test. Fällt `--paginate` weg, besteht ein Pull Request, dessen geschützte Datei auf Seite 2 liegt | Gegenprobe oben. Der heutige Code arbeitet richtig (137 Dateien gelesen) |
| 6 | sollte | `$W/tsconfig/pure.json:13` | `packages/host/src` liegt im Projekt ohne Node-Typen. Der erste Import von `store` mit `node:fs` aus `host` (laut Tabelle erlaubt) lässt „types (pure)“ scheitern. Vor AP5/AP6 lösen, sonst muss dort jemand eine geschützte Datei ändern | Probe: `packages/store/src/x.ts(1,30): error TS2591: Cannot find name 'node:fs'` im Schritt „types (pure)“ |
| 7 | sollte | `$W/.dependency-cruiser.mjs:50-99` | Ein relativer Import über Paketgrenzen umgeht `exports`. `04-code-aufbau.md`, Abschnitt 3, sagt, tiefe Importe seien nicht möglich | Probe `packages/modules/kernel/src/ui/x.ts` importiert `../../../../ui/src/service-client.ts`: „imports“ ok |
| 8 | sollte | `$W/.dependency-cruiser.mjs` (keine Regel für `apps/desktop`) | Weitere offene Stelle der Tabelle, im Bericht nicht genannt: Code des Fensters in `apps/desktop/src/renderer` darf `@platform/core/engine` und `@platform/host` importieren. Dazu Zeile 96: `testing` darf jede npm-Bibliothek, der Bericht nennt nur `node:*` und Testwerkzeug | Probe: beide Importe im Fenster, „imports“ und „types (web)“ ohne Meldung dazu; `node:fs` dort scheitert |
| 9 | sollte | `$W/eslint.config.mjs:10-17` | Über einen umbenannten Import gehen `skipIf`, `todo`, `runIf`, `fails` durch, ebenso `it('name')` ohne Funktion. `.only` so geschrieben fällt erst in `pnpm test` auf (`allowOnly: false`) | Probe `import { it as spec }`, `spec.skipIf(true)(…)`, `spec.todo(…)`: Lint ok, Vitest „1 skipped, 2 todo“, Rückgabewert 0 |
| 10 | sollte | `$W/eslint.config.mjs:104-115` | Uhr und Zufall im Kern über `globalThis.Date.now()` und `globalThis.Math.random()` werden nicht gemeldet | Probe in `packages/core/src/model/`: `pnpm check` ohne Meldung |
| 11 | sollte | `$W/eslint.config.mjs:26-29` | Text in einer Komponente als `{'Hello world'}` wird nicht gemeldet | Probe in `packages/ui/src/x.tsx`: ohne Meldung |
| 12 | sollte | `$W/.github/workflows/test-build.yml:87` und `:95-99` | Bricht ein neuer Lauf den laufenden ab, läuft das Aufräumen nicht (`!cancelled()`); dessen Entwurf, auch halb gefüllt, bleibt bis zum nächsten gelungenen Bau. Der Schritt läuft ohne `pipefail`: Scheitert das Auflisten, ist der Auftrag grün. Sonst löscht er nur Entwürfe mit `testversion-` am Anfang, gelesen und in Ordnung | Gelesen; der Auftrag hat kein `defaults.run.shell` |
| 13 | sollte | `$W/apps/desktop/src/main/index.ts:31` | Die Herkunftsprüfung des Absenders hat keinen Test. Sie ist eine zweite Sperre und keine der Einstellungen aus Abschnitt 4 | Gegenprobe oben |
| 14 | sollte | `$W/tools/checks/imports.test.ts:69` und `:114` | Die strengen Lesarten „`host` ohne `node:*`“ und „`protocol` ohne Zod“ sind umgesetzt, aber durch kein Beispiel festgehalten. Nach der Entscheidung der Leitung nachtragen | Gegenprobe oben |
| 15 | sollte | `$W/tools/dev/protected-files.ts:7-24` | Nicht auf der Liste, obwohl sie bestimmen, was geprüft wird: `tools/handmodell-check/**` (Teil von `pnpm test`), `apps/desktop/scripts/**` und die Skripte in `apps/desktop/package.json` (was die Schritte bei GitHub starten), `CLAUDE.md` in Unterordnern, `.mcp.json`. Ein anders geschriebener Pfad hilft nicht: GitHub liefert Pfade in einer Form | Gelesen und mit `protectedAmong` verglichen |
| 16 | sollte | `$W/apps/desktop/electron-builder.config.mjs:12`, `$W/apps/desktop/scripts/packaged-app.ts:11` | `executableName` auf oberster Ebene benennt auch das Mac-Programm klein: Der Nutzer sieht „platform“ statt „Platform“. `packaged-app.ts` sucht `Platform.app` und findet es nur, weil das Dateisystem Groß und Klein nicht unterscheidet | Protokoll Lauf 50906096221, Mac: `apps/desktop/dist/mac-arm64/platform.app: valid on disk`; `app-builder-lib/out/appInfo.js:57` |
| 17 | sollte | `$W/tools/dev/ci-cost.ts:98-101` | GitHub liefert höchstens 1.000 Läufe je Abfrage; darüber rechnet das Skript still zu wenig. AP1 allein erzeugte 18 Läufe an einem Abend | Gelesen; im Bericht als „nicht geprüft“ genannt, ohne Warnung im Skript |
| 18 | sollte | `$W/tools/checks/` | Der Ordner liegt außerhalb des erlaubten Bereichs (Auftrag, Abschnitt 4: nur `tools/dev/`); der Bericht nennt das nicht. Inhaltlich unbedenklich, die Leitung sollte es nachträglich billigen | `git diff --stat`, 23 Dateien dort |
| 19 | sollte | `$W/apps/desktop/scripts/third-party-notices.ts:23` | Die Liste nimmt nur Laufzeit-Abhängigkeiten der Workspace-Pakete. Eine npm-Bibliothek, die `apps/desktop` später selbst einbindet (dort ist alles `devDependencies`), fehlte in der Liste | Gelesen; heutige Liste: 9 Pakete, vollständig |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 15 Dateien, 247 Tests, 24 und 52 bestanden | ja | selbst ausgeführt |
| Dauer 1:07, 1:24, 1:58 im Lauf 50903397148; „rund 0,16 US-Dollar“ | ja | `gh api …/jobs`: 67 s, 84 s, 118 s; gerechnet 0,162. Keine Rohdatei im Zweig, aber über die Lauf-Nummer nachprüfbar |
| 0,346 US-Dollar aus dem Probelauf | ja | `docs/spikes/04-testversion-probelauf.md:110` |
| Fünf offene Stellen der Tabelle so umgesetzt wie beschrieben | ja, mit Ergänzung | Datei Zeile für Zeile gelesen; `host`→`node:fs` und `protocol`→Zod per Probe abgelehnt. Weitere offene Stellen: Befunde 7 und 8. Lockerer als die Tabelle sonst nirgends |
| Name der Anwendung an einer Stelle | ja | `git grep Platform` außerhalb `docs/`: nur `packages/texts/src/app-name.ts:2` |
| Alle Texte des Fensters in `packages/texts` | ja | `app-info-page.tsx`, `mount-app.tsx`, `index.html` gelesen |
| Fenster: Einstellungen, Inhaltsrichtlinie, `app://window`, Brücke | ja | Gelesen und Gegenproben. Kein Weg aus dem Ordner (auch kodierte `..`, unter Windows durch `path.join` gedeckt). Die Brücke legt genau `requestServicePort` offen |
| Abläufe: nur `pull_request` und `push` auf `testversion`, kleinste Rechte, keine Geheimnisse, Zeitgrenzen | ja | Gelesen. `contents: write` nur in `test-build.yml`, je Auftrag. Zwei fremde Aktionen, beide `actions/*` mit 40-stelligem Commit |
| Versionen wie `07-pakete.md`, außer TypeScript 6.0.3; `pnpm peers check` ohne Befund | ja | alle `package.json` verglichen; Befehl ausgeführt |
| Schutzliste wie im Bericht aufgezählt | ja | mit `protected-files.ts:7-24` verglichen |

## 6. Nicht geprüft

- Ob die festen Commits der beiden Aktionen zu den genannten Versionen (v7.0.1, v7.2.0) gehören: Der Zugang dieser Sitzung reicht nicht in fremde Repositories.
- Die Probe mit TypeScript 7: nicht wiederholt; im Bericht steht nur eine Zeile der Ausgabe, keine Rohdatei.
- Probe-Pull-Requests zu den Punkten 6 und 8, Scheitern eines Baus der Testversion, Aufräumen mit älteren Entwürfen: Sache der Leitung; ich habe nur gelesen.
- Das Fenster auf Mac und Windows als Bild: nur der Text aus den Protokollen. Die heruntergeladenen Dateien der Testversion habe ich nicht geöffnet.
- `pnpm app:dev`, ein privates Repository bei `ci-cost`, Pull Requests mit mehr als 3.000 Dateien.
- Auf dem Rechner der Sitzung lief die Anwendung ohne Prozess-Sandbox (`--no-sandbox`, Administrator); mit Sandbox nur in den Läufen bei GitHub.

---

# Nachtrag zur Prüfung AP1 Fundament, Runde 1

Abgelegt von der leitenden Sitzung am 21.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent, fortgesetzt; zusammen mit der ersten Prüfung 333.372 Tokens, diese Runde 12,7 Minuten). Was die Leitung zu den neuen Befunden entschieden hat, steht in `ap01-auftrag.md`, Abschnitt „Korrektur, Runde 2“.

Geprüft: `40c0b90` im Zweig `ap/v0.1a/01-fundament` (Code zuletzt `be72976`), verglichen mit `9a862ab` und mit `origin/stufe-v0.1a` (enthalten bei `c3aad71`). Modell: Fable 5.2 (`claude-fable-5-2`), Denkstufe nicht ablesbar. `$W` = `/home/user/engineering-platform/.claude/worktrees/agent-a86ffd0c123d2a5fa`; Arbeitsverzeichnis am Ende sauber, HEAD `40c0b90`.

## 1. Urteil

**Nicht bestanden.** Alle Befunde bis auf einen sind zu, die Gegenproben scheitern jetzt, wie sie sollen, und nichts Bestehendes wurde entwertet. Offen ist Befund 3: Die neue Ausnahme in `lint.ts` lässt drei Schreibweisen durch, eine davon hat der alte Stand noch gemeldet (neuer Befund A, eine Zeile zu beheben).

Selbst ausgeführt auf `40c0b90`: `pnpm check` 8 Schritte ok; `pnpm test` 17 Dateien, 309 Tests, dazu 24 und 52 bestanden; `pnpm app:build`, `pnpm app:self-test` (SELF-TEST-OK), `pnpm test:app` 9 Tests. Stimmt mit dem Bericht. Lauf 50913023224 auf `40c0b90`: drei Aufträge grün.

## 2. Befunde der ersten Prüfung

| Befund | Stand | Wie geprüft |
| --- | --- | --- |
| 1 | zu | Dieselbe Probe (`it.skip`, `describe.skipIf` in `packages/testing/src/`): Lint meldet drei Stellen. Variante in einer Datei `…/testing/src/x.config.ts` mit umbenanntem Import: Lint schweigt (Zeile 101-105 schaltet die Regel für `*.config.ts` ab), die Sperre beim Ausführen fängt es |
| 2 | zu | `.mts` in `ui` und `core`, dazu `.jsx`: „Source files end in .ts or .tsx“ |
| 3 | **offen** | Die alte Probe (Umbruch nach `/* eslint`) wird gemeldet. Drei Varianten gehen durch: neuer Befund A |
| 4 | zu | Absichtlich falsche Tests an fünf Orten (`src/renderer/x.test.tsx`, `e2e/flows/`, `apps/desktop/`, `apps/desktop/test/`, `packages/ui/`): jeder steht in genau einem der beiden Läufe und in `tsconfig/test.json` |
| 5 | zu | Gegenprobe wiederholt: ohne weitere Seiten scheitert „include those on the second page“, ohne alten Namen „include the old name of a renamed file“ |
| 6 | zu | `host` bindet `store` mit `node:fs` ein: Typprüfung ok. `process` in `core` und `protocol` scheitert weiter |
| 7 | zu | Relativer Pfad, Pfad über `node_modules/@platform/ui/src/…` und `@platform/ui/src/…` beim Namen: alle drei scheitern |
| 8 | zu | Fenster bindet `core/engine` und `host` ein: `window-imports-only-what-it-may`. `testing` bindet `react` ein: scheitert |
| 9 | zu, durch die Sperre | Lint meldet den umbenannten Import weiter nicht; Vitest endet mit 1 und nennt „did not run“ für `skipIf`, `todo` und `it('name')` ohne Funktion |
| 10 | zu, mit Rest | `globalThis.Date.now()` und `globalThis.Math.random()` gemeldet. Rest: neuer Befund E |
| 11 | zu, mit Rest | `{'Hello world'}` gemeldet. Rest: neuer Befund E |
| 12 | zu | `workflows.test.ts` scheitert ohne `always()` und ohne `shell: bash`. Im Lauf der Leitung gelesen: abgebrochener Lauf 50914171860 führt das Aufräumen aus (`BUILD: cancelled`, `TAG: testversion-2`); danach gibt es nur den Entwurf `testversion-3` |
| 14 | zu | `host` darf `node:*`: „host/src/x.ts may not import node:fs“ scheitert. Für `protocol` und Zod wie entschieden kein Beispiel |
| 15 | zu | `protectedAmong`: `tools/handmodell-check/`, `apps/desktop/scripts/`, `packages/core/CLAUDE.md`, `.mcp.json` geschützt, auch die neuen `tools/checks/app-tests.config.ts` und `every-test-runs.ts` |
| 16 | zu | Lauf 50914332152 der Leitung, Mac: `Platform.app/Contents/MacOS/Platform`, SELF-TEST-OK; Windows: `…\Programs\platform\platform.exe`, SELF-TEST-OK. Linux hier: `linux-unpacked/platform` |
| 17 | zu | Ohne die Prüfung auf 1.000 scheitert „fails if one day has more runs than GitHub serves“. Live: 24 Läufe, gleich der Zahl von GitHub für den Monat; 32/18/20 Minuten, 1,61 US-Dollar, nachgerechnet |
| 19 | zu | `apps/desktop/src/main` bindet `vite` ein: `shipped-code-uses-only-dependencies`. Liste nach dem Bau: 9 Pakete wie zuvor |

Zu Punkt 2 der Bitte (wurde etwas gelockert?): `eslint.config.mjs`, `.dependency-cruiser.mjs`, `tsconfig/` und beide Einstellungen von Vitest gelesen und mit dem alten Stand verglichen: keine Regel entfernt, außer der Stelle in Befund A. Gegenproben wiederholt, alle scheitern: `core` darf `node:*`; `no-explicit-any` aus; Preis für macOS; Zeitgrenze entfernt; `pull_request_target`; Name an zweiter Stelle. Neue Wächter gegengeprüft, alle scheitern: Sperre aus `vitest.config.ts` entfernt; `app-tests.config.ts` nur oberste Ebene; Fenster darf `host`; Verbot von `.mts` entfernt.

Zu Punkt 3 (geänderte Tests): Stimmt. In `imports.test.ts` ist kein Beispiel entfallen; vier Zeilen sind durch Obermengen ersetzt, Importe zwischen Paketen nennen jetzt den Namen (182 statt 149 Tests). `check.test.ts`, `workflows.test.ts`, `ci-cost.test.ts`, `protected-files.test.ts` sind nur erweitert; `allowed-disable.ts` ist unverändert umbenannt.

## 3. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| A | muss | `$W/tools/checks/lint.ts:8-9` | Die Ausnahme `allowedSetting` sucht `eslint-disable-line … -- …` irgendwo im Rest der Zeile, nicht am Anfang der Anweisung. Wer die Worte in die Begründung schreibt, schaltet beliebige Regeln ab. Die erste Schreibweise hat der alte Stand gemeldet. Abhilfe: die Anweisung selbst prüfen, am Anfang verankert, mit Regelname vor dem ersten ` -- ` | Drei Proben in `packages/ui/src/` mit `any`, `pnpm check` ohne Meldung: (1) `/* eslint @typescript-eslint/no-explicit-any: off -- eslint-disable-line a -- b */`; (2) `/* eslint-disable -- eslint-disable-line a -- b */` für die ganze Datei; (3) `// eslint-disable-next-line -- a reason -- and more` ohne Regelname |
| B | sollte | `$W/.dependency-cruiser.mjs:197` | `only-testing-uses-tools` trifft jeden Pfad mit `/tools/`, auch einen Ordner `tools` im eigenen Paket. Das steht AP7 und AP9 im Weg. Abhilfe: `^tools/` | Probe: `packages/ui/src/x.ts` bindet `./tools/select.ts` ein: `error only-testing-uses-tools` |
| C | sollte | `$W/eslint.config.mjs:127-145`, `$W/tsconfig/node.json:10` | Seit `host` mit den Node-Typen geprüft wird, sind dort Namen erreichbar, die vorher unbekannt waren und nicht auf der Verbotsliste stehen: Netz, Zufall, Zeitgeber | Probe in `packages/host/src/`: `new WebSocket(…)`, `crypto.randomUUID()`, `AbortSignal.timeout(10)`, `performance.now()`: `pnpm check` ohne Meldung |
| D | sollte | `$W/tools/checks/every-test-runs.ts:8`, `$W/apps/desktop/package.json:15` | Die Sperre ist ein Reporter. `--reporter=…` auf der Befehlszeile ersetzt ihn. Das Skript `test:app` steht nicht auf der Schutzliste | Probe: `vitest run --reporter=dot` mit drei abgeschalteten Tests endet mit 0 |
| E | sollte | `$W/eslint.config.mjs:27-37` und `:121-124` | Reste zu 11 und 10: Text in einer Bedingung oder Verkettung und Zufall über einen zweiten Namen gehen durch | `{isOpen ? 'Close' : 'Open'}`, `{'Hello ' + name}`, `title={isOpen ? 'Close it' : 'Open it'}`; `const numbers = Math; numbers.random()` in `core`: ohne Meldung |
| F | sollte | `$W/docs/plan/v0.1a/ap01-bericht.md:192` gegen `:190` | Der Bericht nennt noch die begründete Ausnahme für `.skip`. Seit der Sperre gibt es keine. Für Tests, die nur auf einem System gelten (AP5, Punkt 7), fehlt ein erlaubter Weg; der nächstliegende, `if (…) it(…)`, ist für Lint und Sperre unsichtbar | Probe: `if (1 + 1 !== 2) { it(…) }` und `it.each([])(…)`: Lint ok, Vitest „1 passed“, Rückgabewert 0 |
| G | sollte | `$W/tools/checks/lint.ts:8` | Ein gewöhnlicher Kommentar, der mit „eslint“ beginnt, gilt als Einstellung. Laut, nicht still | `// eslint is strict about this export …`: „settings for ESLint in a file“ |

Zu Punkt 4 (strenger als verlangt): nichts davon ist falsch.

- **Fensterregel für `src/shared`:** richtig. Folge für AP6: Was Hauptprozess und Dienst teilen und Node, Electron oder Typen aus `host` braucht, kann nicht dort liegen; ein neuer Ordner braucht einen Platz in `tsconfig/` und damit das Etikett `regeln`.
- **`host` ohne Zeitgeber, `console`, `process`:** passt zu `04-code-aufbau.md`, Abschnitt 3; AP6b braucht dann für alles Zeitgesteuerte einen Zugang von außen. Die Liste ist unvollständig (Befund C).
- **`/* eslint-disable */` für eine ganze Datei:** Das Verbot ist richtig, greift aber nicht sicher (Befund A, Probe 2).

Zu Punkt 5 (Sperre beim Ausführen): Sie greift in `pnpm test` (Probe über eine gemeinsame Testreihe: Rückgabewert 1) und in `pnpm test:app` (Probe `apps/desktop/e2e/x.test.ts` mit `skipIf`: „did not run“, Rückgabewert 1). Wege daran vorbei außer `-t`: `--reporter` (Befund D), dazu jede Auswahl auf der Befehlszeile (Dateiname, `--shard`, `--exclude`), und Tests, die gar nicht erst angemeldet werden (Befund F).

## 4. Nicht geprüft

- Den Bau der Testversion habe ich nicht ausgelöst; zu 12 und 16 nur den Ablauf und die Protokolle der beiden Läufe der Leitung gelesen. Die Dateien des Entwurfs habe ich nicht geöffnet.
- Scheitern des Auflistens im Aufräumen (`pipefail`): nur durch den Test auf die Zeile `shell: bash` belegt, nicht im Lauf gesehen.
- Ordner der Nutzerdaten auf Mac und Windows (Tabelle „Namen“ im Bericht): nicht gesehen, nur Linux.
- `ci-cost` mit einem privaten Repository und mit wirklich mehr als 1.000 Läufen: nur gegen den nachgestellten Ersatz im Test.
- Befunde 13 und 18: wie entschieden nicht erneut geprüft.
- Ob die festen Commits der beiden Aktionen zu den genannten Versionen gehören: weiter kein Zugang zu fremden Repositories.

---

# Zweiter Nachtrag zur Prüfung AP1 Fundament, Runde 2

Abgelegt von der leitenden Sitzung am 21.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent, fortgesetzt).

Geprüft: `05a38b1` im Zweig `ap/v0.1a/01-fundament` (Code zuletzt `cac2822`), verglichen mit `40c0b90`. Modell: Fable 5.2 (`claude-fable-5-2`), Denkstufe nicht ablesbar. `$W` = `/home/user/engineering-platform/.claude/worktrees/agent-a86ffd0c123d2a5fa`; Arbeitsverzeichnis am Ende sauber, HEAD `05a38b1`.

## 1. Urteil

**Bestanden.** Die Befunde A, G und B sind zu, und ich habe keine Schreibweise mehr gefunden, die eine Regel in einer Datei abschaltet, ohne dass `pnpm check` scheitert. In den neun Dateien ist nichts gelockert; neue Befunde gibt es keine.

Selbst ausgeführt auf `05a38b1`: `pnpm check` 8 Schritte ok; `pnpm test` 17 Dateien, 309 Tests, dazu 24 und 52 bestanden. Lauf 50918827579 auf `05a38b1`: Linux, Mac und Windows grün; „Protected files“ grün.

## 2. Befunde

| Befund | Stand | Wie geprüft |
| --- | --- | --- |
| A | zu | Meine drei Proben scheitern jetzt mit „settings for ESLint in a file“. Dazu 19 weitere Schreibweisen in `packages/ui/src/`, jede mit `any` (siehe unten). `lint.ts` nimmt dieselbe Liste, aus der ESLint selbst seine Einstellungen liest (`source-code.js:869` und `:923`), eine Lücke zwischen beiden kann es also nicht geben |
| G | zu | `// eslint is strict about this export …`, `// eslint-plugin-foo …` und `/* globally unique */` bestehen. Ein Blockkommentar, der mit „eslint “ beginnt, scheitert weiter; das ist richtig, weil ESLint ihn selbst als Einstellung liest und daran scheitert |
| B | zu | `./tools/…` in `packages/ui/src` und in `packages/modules/kernel/src/ui`: ohne Meldung. Aus dem Wurzelordner `tools/` scheitern: relativer Pfad aus `ui`, aus `apps/desktop/src/main` und aus `testing` (auch auf `schema.ts`); Paketname `handmodell-check/schema` aus `apps/desktop/src/main` und aus `store` (Abhängigkeit dafür nur in meinem Arbeitsverzeichnis eingetragen). `packages/testing/src` → `handmodell-check/schema` besteht |
| Punkt 4 | nichts gelockert | Vergleich gelesen: in `.dependency-cruiser.mjs` nur der Anker `^tools/`; in `check.test.ts` nur Zeilen ergänzt; `lint.ts`: die Prüfung „ohne Begründung“ ist unverändert, die Suche im Text ist durch die Liste von ESLint ersetzt |

Die weiteren Schreibweisen zu A, alle gemeldet:

- Blockkommentar mit Regel aus, über zwei Zeilen; `eslint-disable` über drei Zeilen; `/*eslint-disable*/` ohne Leerzeichen.
- `eslint-disable` für die ganze Datei mit Regel und Grund.
- Erlaubte Worte in der Begründung eines verbotenen Kommentars.
- Regelname fehlt; Grund fehlt (`… --` am Ende, `--` ohne Leerzeichen, `// eslint-disable-line` allein).
- `/* eslint-enable */`, `/* eslint-env node */`, `/* global … */`, `/* exported … */`.
- Zwei Kommentare in einer Zeile, erlaubter vor verbotenem und umgekehrt: Jeder wird einzeln geprüft.
- `.tsx` mit `{/* eslint-disable */}`.
- Eine Datei, die sich nicht parsen lässt: „settings for ESLint could not be looked up“, dazu der Fehler von ESLint.

Bestanden haben nur die erlaubten Formen: Zeilen- und Blockkommentar mit Regel und Grund, dieselbe Form über mehrere Zeilen, `eslint-disable-line` am Zeilenende, und in `.tsx` als `{/* eslint-disable-next-line <Regel> -- <Grund> */}`.

Ein Hinweis ohne Stufe: Als Grund genügt jede Zeichenfolge, auch `-- --`. Ob ein Grund taugt, kann nur der Prüf-Agent am Vergleich lesen.

Gegenproben, beide scheitern in `tools/checks/check.test.ts`:

| Was ich verändert habe | Ergebnis |
| --- | --- |
| `lint.ts:62`: Prüfung nicht mehr am Anfang der Anweisung verankert | „fails for every single broken rule“ scheitert an `settings-with-allowed-words.ts` |
| `.dependency-cruiser.mjs:197`: wieder `(^\|/)tools/` | „passes on the repository, also with everything that is allowed“ scheitert, Schritt „imports“ |

## 3. Nicht geprüft

- C, D, E und F: wie entschieden nicht erneut geprüft; den geänderten Satz im Bericht (F) habe ich nicht gelesen.
- `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` habe ich in dieser Runde nicht wiederholt: Die neun Dateien berühren die Anwendung nicht; im Lauf bei GitHub sind die Schritte auf allen drei Systemen grün.
- `origin/stufe-v0.1a` steht inzwischen einen Commit weiter (`a107a9a`, nur `docs/STATUS.md` und `docs/plan/v0.1a/verlauf.md`); der Zweig enthält ihn noch nicht.
