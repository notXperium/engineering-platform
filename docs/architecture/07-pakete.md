# Geprüfte Bausteine: Wartung und Lizenz

Stand: 19.12.2026, ergänzt am 21.12.2026. Geprüft wurde jeder Baustein aus dem Abschnitt „Technology Stack“ des Konzepts. Am 21.12.2026 kamen die Werkzeuge für Stil und Bau dazu, die AP1 braucht (Bereich „Werkzeuge“ in Abschnitt 2), geprüft in der Paket-Registratur von npm. Ebenfalls am 21.12.2026 kamen Schrift und Symbolsatz aus der Design-Runde dazu (Abschnitt 7). Am selben Tag hat die leitende Sitzung der Stufe v0.1a die Testhilfen für Bausteine der Oberfläche ergänzt (Bereich „Tests der Oberfläche“ in Abschnitt 2), geprüft in der Paket-Registratur von npm: Version, Lizenz und Datum der letzten Veröffentlichung. Nach AP1 von v0.1a (21.12.2026) steht TypeScript auf 6.0.3 (Hinweis 1), und die Typ-Pakete zu Node und React sind eingetragen.

**Wie geprüft wurde:** Ein Agent hat Version, Datum der letzten Veröffentlichung und Lizenz aus der npm-Registry gelesen, die Lizenzdateien in den Repositorys geöffnet und die Abhängigkeiten der Pakete untereinander verglichen. Die Sitzung hat Version und Lizenz aller Pakete danach selbst gegen die npm-Registry nachgeprüft; die Angaben stimmen überein.

**Grenze der Prüfung:** Die GitHub-Schnittstelle war für fremde Repositorys gesperrt. Zahl offener Fehler und Datum des letzten Commits fehlen deshalb meist. Als Zeichen der Pflege dient das Datum der letzten Veröffentlichung. Das ist keine Rechtsberatung.

## 1. Ergebnis in einem Satz

Alle vorgeschlagenen Bausteine sind brauchbar. Zwei brauchen einen Ausweg (STEP-Vorschau, Excel), fünf brauchen einen Hinweis im Bau. Kein Baustein muss vor v0.1a ersetzt werden.

## 2. Übersicht

| Bereich | Paket | Version | Letzte Veröffentlichung | Lizenz | Urteil |
| --- | --- | --- | --- | --- | --- |
| Sprache | `typescript` | 6.0.3 | 16.04.2026 | Apache-2.0 | ok mit Hinweis 1 |
| Typen (Ergänzung aus AP1) | `@types/node` | 22.20.8 | 10.12.2026 | MIT | ok |
| Typen (Ergänzung aus AP1) | `@types/react` | 19.3.4 | 14.12.2026 | MIT | ok |
| Typen (Ergänzung aus AP1) | `@types/react-dom` | 19.3.0 | 09.09.2026 | MIT | ok |
| Desktop-Schale | `electron` | 45.8.2 | 18.12.2026 | MIT | ok mit Hinweis 2 |
| Oberfläche | `react`, `react-dom` | 19.3.1 | 14.10.2026 | MIT | ok |
| Oberfläche | `vite` | 8.4.4 | 15.12.2026 | MIT | ok |
| Graph-Editor | `@xyflow/react` | 13.1.0 | 10.12.2026 | MIT | ok |
| Graph-Editor, mittelbar (Ergänzung mit AP10) | `react-compiler-runtime` | 1.0.0 | 07.10.2025 | MIT | ok. Abhängigkeit von `@xyflow/react`, aus dem Repository facebook/react. Das Paket bringt auf npm keine Lizenzdatei mit; der Text liegt deshalb unter `apps/desktop/resources/licences/` und kommt von dort in die Lizenzliste (in der npm-Registry geprüft am 22.12.2026) |
| Graph-Editor, mittelbar (Ergänzung mit AP10) | `@xyflow/system` 1.0.2, `classcat` 5.0.5 (beide MIT); `d3-color` 3.1.1, `d3-dispatch` 3.0.2, `d3-drag` 3.0.1, `d3-interpolate` 3.0.2, `d3-selection` 3.0.1, `d3-timer` 3.0.2, `d3-transition` 3.0.2, `d3-zoom` 3.0.1 (alle ISC); `d3-ease` 3.0.2 (BSD-3-Clause) | | | MIT, ISC, BSD-3-Clause | ok. Kommen mit `@xyflow/react` 13.1.0; alle mit Lizenztext in der Lizenzliste der gebauten Anwendung. Dazu sechs Pakete `@types/d3-*` (MIT, nur Typen, nicht im Programm), die `@xyflow/system` unter `dependencies` führt. Vom Prüf-Agenten von AP10 am 22.12.2026 geprüft; `elkjs` steht mit EPL-Text und Bezugsquelle in der Liste |
| Tabelle, mittelbar (Ergänzung mit AP9) | `@tanstack/table-core` 9.3.1, `@tanstack/virtual-core` 3.22.2, `@tanstack/react-store` 0.11.4, `@tanstack/store` 0.11.3, `use-sync-external-store` 1.7.0 | | | MIT | ok. Kommen mit `@tanstack/react-table` 9.3.1 und `@tanstack/react-virtual` 3.15.4; alle mit Lizenztext in der Lizenzliste der gebauten Anwendung, keines mit einem Skript für die Installation (vom Prüf-Agenten von AP9 am 22.12.2026 geprüft). `@tanstack/react-table` bringt Anleitungen für KI-Werkzeuge mit, die `pnpm install` als wartend meldet; ihnen wurde nicht zugestimmt, nichts davon wird installiert oder ausgeliefert |
| Automatische Anordnung | `elkjs` | 0.12.2 | 25.11.2026 | EPL-2.0 | ok mit Hinweis 3 |
| Tabellen | `@tanstack/react-table` | 9.3.1 | 12.10.2026 | MIT | ok |
| Tabellen | `@tanstack/react-virtual` | 3.15.4 | 18.12.2026 | MIT | ok |
| Bedienelemente | `radix-ui` | 1.9.1 | 17.12.2026 | MIT | ok mit Hinweis 17 |
| Befehlspalette | `cmdk` | 1.1.1 | 14.03.2025 | MIT | ok mit Hinweis 4 |
| Arbeitsbereich | `react-resizable-panels` | 4.27.5 | 17.12.2026 | MIT | ok |
| Arbeitsbereich, später | `dockview` | 8.11.1 | 03.12.2026 | MIT | ok |
| Zustand der Oberfläche | `zustand` | 5.1.0 | 06.11.2026 | MIT | ok |
| Validierung | `zod` | 4.6.7 | 12.10.2026 | MIT | ok |
| Diagnosedatei (Ergänzung vor AP6b) | `fflate` | 0.8.4 | 07.12.2026 | MIT | ok. Reines JavaScript ohne Abhängigkeiten und ohne Node; packt die Diagnosedatei als ZIP (`04-code-aufbau.md`, Abschnitt 8). In der npm-Registry geprüft am 22.12.2026. Sitzt im Einstieg des Dienstes in `apps/desktop` und wird `host` als Zugang übergeben; `host` selbst bindet kein npm-Paket ein |
| Texteditor | CodeMirror 6 (`@codemirror/view` 6.44.3) | | 10.12.2026 | MIT | ok |
| Texteditor (Ergänzung vor AP8) | `@codemirror/state` 6.7.6, `@codemirror/commands` 6.11.2, `@codemirror/language` 6.13.1, `@codemirror/lang-markdown` 6.5.3 | | 22.09. bis 28.11.2026 | MIT | ok. Dazu mittelbar `@lezer/markdown`, `@lezer/highlight`, `@lezer/common`, `style-mod`, `w3c-keyname`, `crelt` (alle MIT). In der npm-Registry geprüft am 22.12.2026. Der Editor sitzt hinter dem einen Baustein für Markdown in `packages/ui`; er darf zur Laufzeit keinen `<style>`-Block anlegen (Inhaltsrichtlinie). **So gebaut in AP8:** Die Bibliothek `style-mod` (4.1.5) schreibt ihre Regeln als `<style>`-Block, außer die Seite hat kein `<head>`; dann übergibt sie ein Stylesheet-Objekt, das die Richtlinie erlaubt. `markdown-editor.tsx` verbirgt `document.head` deshalb genau für den ersten Aufruf. Das hängt an einer inneren Bedingung der Bibliothek: **Bei jedem Wechsel der Version von CodeMirror oder `style-mod` muss der Test „brings no style block along“ (`apps/desktop/e2e/inspector.test.ts`) laufen;** scheitert er, gilt der Wechsel nicht. Nur diese eine Datei legt einen Editor an (Test im Paket). Mittelbar kommen mit: `@codemirror/autocomplete`, `lang-css`, `lang-html`, `lang-javascript`, `lint`, `@lezer/lr`, `css`, `html`, `javascript`, `@marijn/find-cluster-break` (alle MIT, alle mit Lizenztext; die Parser für HTML, CSS und JavaScript landen nicht im gebauten Fenster; vom Prüf-Agenten von AP8 geprüft). Das Bündel des Fensters wächst von 1,90 auf 2,61 MB |
| Git | `dugite` | 3.3.4 | 14.12.2026 | MIT, Git selbst GPL-2.0 | ok mit Hinweis 5 |
| GitHub | `@octokit/rest` | 22.0.1 | 31.10.2025 | MIT | ok mit Hinweis 6 |
| GitHub-Anmeldung | `@octokit/auth-oauth-device` | 8.0.5 | 30.08.2026 | MIT | ok mit Hinweis 6 |
| Zugangsdaten | `safeStorage` (Teil von Electron) | | | MIT | ok |
| Dateiüberwachung | `@parcel/watcher` | 2.6.0 | 20.07.2026 | MIT | ok mit Hinweis 7 |
| Suche | `minisearch` | 7.2.0 | 16.09.2025 | MIT | ok; in v0.1a nicht benutzt und nicht eingebunden: Die Suche geht alle Objekte durch und hält die Zeitgrenze (`02-befehle.md`, Abschnitt 5). Vorgemerkt für den Fall, dass ein Index nötig wird |
| PDF-Vorschau | `pdfjs-dist` | 6.5.438 | 01.11.2026 | Apache-2.0 | ok |
| 3D-Vorschau | `three` | 0.187.0 | 30.10.2026 | MIT | ok |
| STEP-Vorschau | `occt-import-js` | 0.0.23 | 03.12.2024 | LGPL-2.1 | **Risiko**, siehe Abschnitt 4 |
| KiCad | `kicad-cli` (KiCad 10) | 10.0.x | | GPL, nur als fremdes Programm aufgerufen | ok |
| Tests | `vitest` | 5.1.2 | 25.11.2026 | MIT | ok |
| Tests | `fast-check` | 5.0.1 | 17.12.2026 | MIT | ok mit Hinweis 8 |
| Tests | `playwright` | 1.66.1 | 17.12.2026 | Apache-2.0 | ok mit Hinweis 9 |
| Tests der Oberfläche | `@testing-library/react` | 16.3.3 | 27.08.2026 | MIT | ok mit Hinweis 14 |
| Tests der Oberfläche | `@testing-library/dom` | 10.4.2 | 13.09.2026 | MIT | ok, Gegenstück zu `@testing-library/react` |
| Tests der Oberfläche | `@testing-library/user-event` | 14.6.15 | 10.12.2026 | MIT | ok mit Hinweis 14 |
| Tests der Oberfläche | `jsdom` | 31.3.0 | 13.12.2026 | MIT | ok mit Hinweis 14 |
| Pakete verwalten | `pnpm` | 12.30.1 | 17.12.2026 | MIT | ok |
| Bauen | `electron-vite` | 6.0.0 | 14.10.2026 | MIT | ok mit Hinweis 10 |
| Verteilen | `electron-builder` | 26.18.0 | 20.10.2026 | MIT | ok |
| Automatisches Update | `electron-updater` | 6.8.11 | 20.10.2026 | MIT | ok mit Hinweis 11 |
| Importgrenzen | `dependency-cruiser` | 18.9.1 | 08.12.2026 | MIT | ok |
| Werkzeuge | `eslint` | 10.17.0 | 11.12.2026 | MIT | ok |
| Werkzeuge | `typescript-eslint` | 8.76.0 | 20.12.2026 | MIT | ok mit Hinweis 1 |
| Werkzeuge | `prettier` | 3.10.3 | 14.12.2026 | MIT | ok |
| Werkzeuge | `@vitejs/plugin-react` | 6.3.1 | 02.12.2026 | MIT | ok |
| Werkzeuge (Ergänzung vor AP7a) | `eslint-plugin-react-hooks` | 7.1.1 | 17.04.2026 | MIT | ok. Von der React-Gruppe gepflegt; verträgt ESLint 10 (in der npm-Registry geprüft am 22.12.2026). Prüft die Regeln der Hooks, sobald die Oberfläche wächst |
| Kennungen (Ergänzung) | `ulid` | 3.0.2 | 30.11.2025 | MIT | ok; in v0.1a nicht eingebunden: eine eigene kleine Fassung erzeugt die Kennungen (`apps/desktop/src/service/ids.ts`), hinter demselben Port |
| Schrift (Design-Runde) | `@ibm/plex-sans` | 2.0.0 | 18.11.2026 | OFL-1.1 | ok mit Hinweis 12 |
| Schrift (Design-Runde) | `@ibm/plex-mono` | 2.5.0 | 11.06.2026 | OFL-1.1 | ok mit Hinweis 12 |
| Symbole (Design-Runde) | `@carbon/icons` | 11.94.0 | 16.12.2026 | Apache-2.0 | ok mit Hinweis 13 |

Die Pakete passen zusammen: React 19 mit React Flow, TanStack, Radix, cmdk, zustand und den Panels; Vite 8 mit `@vitejs/plugin-react` 6, electron-vite 6 und Vitest 5; Electron 45 (enthält Node 24 und Chromium 156) mit Playwright und `@parcel/watcher`.

Die Liste der Lizenzen aus dem Bau erzeugt `pnpm licenses list`; dafür ist kein weiteres Paket nötig.

## 3. Hinweise

1. **TypeScript 7** ist eine neue Hauptversion. Ob alle Werkzeuge (ESLint mit typescript-eslint, dependency-cruiser, Vitest) damit sauber laufen, ist nicht geprüft. Stand 21.12.2026 nennt `typescript-eslint` 8.76.0 als verträglich nur `typescript` ab 4.8.4 und unter 6.1.0 (Angabe `peerDependencies`). TypeScript 7 gehört nicht dazu; die neueste Version der Reihe 6 ist 6.0.3. Das erste Arbeitspaket von v0.1a probiert es trotzdem aus. Läuft es nicht, bleibt es bei der letzten verträglichen Version von TypeScript, denn die Verbote in `pnpm check` (etwa ein Versprechen ohne `await`) brauchen `typescript-eslint`. **Ergebnis aus AP1 (21.12.2026):** Mit TypeScript 7.1.2 liefen `tsc`, dependency-cruiser und Vitest, ESLint brach ab („typescript-eslint does not support TS 7.0“). Festgelegt ist deshalb TypeScript 6.0.3. Nachgezogen wird, sobald `typescript-eslint` TypeScript 7 unterstützt; das prüft die leitende Sitzung zu Beginn jeder Stufe.
2. **Electron** unterstützt nur die drei neuesten Hauptversionen und bringt etwa alle acht Wochen eine neue. Version 46 ist für den 05.01.2027 geplant. Jede Stufe beginnt deshalb mit der Frage, ob Electron nachgezogen wird.
3. **elkjs** steht unter EPL-2.0. Unverändert mitliefern ist erlaubt, wenn Lizenztext und Bezugsquelle beiliegen. Der eigene Code bleibt davon unberührt.
4. **cmdk** hatte 2026 keine Veröffentlichung. Es ist klein und stabil. Die Befehlspalette wird so gekapselt, dass eine eigene Lösung auf Basis von Radix sie ersetzen kann.
5. **dugite** liefert Git 2.56.1 und Git LFS 3.8.1 für alle Zielsysteme mit; im Versuch 2 auf Linux, macOS und Windows bestätigt. Gepackt sind das 44 bis 68 MB je System, entpackt 110 bis 158 MB. Der größte Teil davon ist ein Zusatzprogramm für Anmeldungen, das die Anwendung nicht braucht; ob es sich beim Verpacken weglassen lässt, prüft v0.1c. Git ist ein eigenständiges Programm unter GPL-2.0: Lizenztext und Hinweis auf den Quellcode gehören in die Lizenzliste der Anwendung. Erst ab v0.1c nötig.
6. **Octokit** gibt es nur als ES-Modul. Der Bau ist von Anfang an auf ES-Module ausgerichtet.
7. **`@parcel/watcher`** bringt fertige Binärdateien je System mit. Sie müssen beim Verpacken außerhalb des Archivs der Anwendung liegen. Erst ab v0.1b nötig. **Neu geprüft am 28.12.2026 für v0.1b** (npm-Registry): Version 2.6.0 vom 20.07.2026 ist die neueste, Lizenz MIT; davor drei Veröffentlichungen im Januar 2026. Die Binärdatei je System kommt als eigenes Paket (`@parcel/watcher-darwin-arm64`, `-darwin-x64`, `-win32-x64`, `-linux-x64-glibc` und weitere, alle MIT, je rund 0,3 MB). Mittelbar dazu: `detect-libc` (Apache-2.0), `is-glob`, `picomatch`, `node-addon-api` (alle MIT). Drei Dinge für den Bau (AP5): (a) Das Paket hat ein Installationsskript, das aus dem Quelltext baut, wenn keine fertige Binärdatei da ist. Es bekommt in `pnpm-workspace.yaml` den Eintrag `false`: Es läuft nie, benutzt wird nur die fertige Binärdatei; fehlt sie für ein System, scheitert der Test auf diesem System und nicht still die Anwendung. (b) Die Binärdatei (`*.node`) liegt beim Verpacken außerhalb des Archivs der Anwendung (`asarUnpack`). (c) Für den Mac werden beide Fassungen gebraucht (Apple-Chip und Intel), je nachdem, wofür gebaut wird (`docs/testversionen.md`). Die Bibliothek sitzt hinter einer eigenen Schnittstelle in `artifacts`; Ausweg, falls sie auf einem System nicht startet: Die Anwendung arbeitet ohne Überwachung weiter (`06-speicher.md`, Abschnitt 8)
8. **fast-check 5** ist erst am 16.12.2026 erschienen. Der Versuch 2 hat damit gearbeitet; es läuft. Eine Falle: `fc.assert` liefert jetzt ein Versprechen und muss abgewartet werden (siehe Teststrategie, Regel 8).
9. **Playwright** nennt die Electron-Unterstützung „experimentell“. Tests der ganzen Anwendung bleiben deshalb wenige (siehe Teststrategie).
10. **electron-vite** pflegt eine einzelne Person. Ausweg ohne Umbau: drei eigene Vite-Konfigurationen für Hauptprozess, Brücke und Fenster.
11. **Automatisches Update** auf dem Mac setzt eine signierte und notarisierte Anwendung voraus, also ein Entwicklerkonto bei Apple. Für Testversionen entfällt es (siehe `docs/testversionen.md`).
12. **IBM Plex** trägt den geschützten Namen „Plex“. Die Schriftdateien werden deshalb unverändert mitgeliefert, nicht zugeschnitten und nicht umgebaut. Einzelheiten in Abschnitt 7.
13. **Carbon Icons** bereitet die Hauptversion 12 vor; Namen von Symbolen können sich dort ändern. Die Anwendung spricht Symbole nur über die Bedeutung aus `docs/design/muster/symbole.json` an, damit ein Wechsel an einer Stelle bleibt. Einzelheiten in Abschnitt 7.
15. **`pdfjs-dist`** (PDF-Vorschau, ab v0.1b). Neu geprüft am 28.12.2026: Version 6.5.438 vom 01.11.2026 ist die neueste, Lizenz Apache-2.0, Hersteller Mozilla, rund eine Veröffentlichung im Monat. Entpackt 38 MB; ausgeliefert werden nur die Teile, die die Vorschau braucht (der Leser, sein Arbeiter, die Standardschriften und Zeichentabellen). Vier Dinge für den Bau (AP8): (a) Das freiwillige Gegenstück `@napi-rs/canvas` ist nur für Node gedacht und wird nicht installiert (`ignoredOptionalDependencies`), wie bei `jsdom`. (b) Die Inhaltsrichtlinie des Fensters bleibt, wie sie ist: Der Arbeiter liegt als eigene Datei im eigenen Code (`worker-src 'self'`), `eval` bleibt aus (`isEvalSupported: false`), und es entsteht keine Adresse der Arten `blob:` oder `data:`. Was die Bibliothek nur mit WebAssembly oder mit nachgeladenen Schriften aus Daten kann, wird abgeschaltet oder auf ihren Weg ohne das umgestellt; AP8 belegt mit einem Test an der gebauten Anwendung, dass ein gewöhnliches PDF so lesbar erscheint, und nennt im Bericht, was nicht geht. (c) Ein großes PDF wird nicht ganz geladen: Die Bibliothek fragt Stücke an, die Vorschau holt sie über `files.read`. (d) Die Bibliothek sitzt hinter einer eigenen Schnittstelle im Baustein `preview` von `ui`; nur eine Datei bindet sie ein. Ausweg, falls sie sich mit der Inhaltsrichtlinie nicht verträgt: PDF bekommt in v0.1b „No preview“ mit „Open file“, und der Nutzer erfährt es, bevor die Stufe abgenommen wird
16. **Tabellen und Bilder im gelesenen Markdown** (ab v0.1b). Kein neues Paket: Der eigene Leser in `packages/ui` (`markdown-text.tsx`) beruht schon auf `@lezer/markdown` (1.8.3 vom 30.11.2026, MIT, mittelbar über `@codemirror/lang-markdown`); dessen Erweiterung für Tabellen wird eingeschaltet. Ein Bild im Text nennt eine Datei des Projekts über ihre `id` (`01-datenschema.md`, Abschnitt 10, „Bild im Markdown-Text“); gezeigt wird es mit demselben Baustein wie die Vorschau. Eine Adresse im Netz wird nie geladen; sie erscheint als Verweis
14. **Testhilfen für Bausteine der Oberfläche** (T7 in `05-teststrategie.md`; „Testing Library“ in `04-code-aufbau.md`, Abschnitt 3): `@testing-library/react` mit `@testing-library/dom` und `@testing-library/user-event`, dazu `jsdom` als Umgebung für Vitest. Sie stehen nur in Testdateien und werden nie mit der Anwendung ausgeliefert. Das freiwillige Gegenstück `@napi-rs/canvas` von `jsdom` wird nicht installiert. Gebraucht ab AP7.
17. **`radix-ui`, Einstieg `radix-ui/internal`** (seit AP2 von v0.1b). Eine einzige Datei, `packages/ui/src/components/fading.tsx`, nimmt aus diesem Einstieg den Baustein `DismissableLayer`: Eine Fläche, die schon geschlossen ist und nur noch ausblendet, lässt damit `Esc` zur Ansicht darunter durch. Mit den öffentlichen Bausteinen geht das nicht, weil sie `Esc` immer für sich nehmen. Der Einstieg ist im Paket exportiert, aber ohne Zusage, dass er bleibt. Deshalb gilt: Die Version von `radix-ui` steht fest (kein Bereich); bei jedem Wechsel der Version laufen `apps/desktop/e2e/closing-dialog.test.ts` und `components.test.ts` (sie scheitern, wenn der Baustein fehlt oder sich anders verhält); keine zweite Datei nimmt den Einstieg. Das eigene Paket `@radix-ui/react-dismissable-layer` wäre eine neue Abhängigkeit und bräche still, sobald zwei Fassungen im Baum liegen. Geprüft vom Prüf-Agenten von AP2 (`docs/plan/v0.1b/ap02-pruefung.md`, Antwort a)

## 4. Zwei Bausteine mit Ausweg

**STEP-Vorschau (`occt-import-js`).** Letzte Veröffentlichung vor einem Jahr, Lizenz LGPL-2.1, 7,6 MB große WASM-Datei. Vorschlag: Die STEP-Vorschau kommt erst mit v0.5. Sie sitzt hinter einer eigenen Schnittstelle in einem Arbeiter, die Bibliothek bleibt als getrennte Datei im Paket (das verlangt die LGPL ohnehin). Dann lässt sie sich gegen eine gepflegte Alternative tauschen, etwa `occt-wasm` oder `replicad-opencascadejs`. Welche es wird, entscheidet v0.5 nach einer eigenen Prüfung.

**Excel (XLSX).** `exceljs` hat seit 2023 keine Veröffentlichung. Das npm-Paket `xlsx` von SheetJS ist veraltet; die gepflegte Fassung gibt es nur von der Seite des Herstellers. Vorschlag: v0.5 beginnt mit CSV (Trennzeichen wählbar, weil deutsches Excel Semikolon nutzt). XLSX gehört laut Konzept ebenfalls zu v0.5; offen ist nur die Bibliothek, die v0.5 nach einer eigenen Prüfung wählt. Findet sich keine brauchbare, wird das dem Nutzer gemeldet, bevor XLSX verschoben wird.

## 5. Weitere Festlegungen aus der Prüfung

| Punkt | Festlegung |
| --- | --- |
| Datei-Hash | SHA-256 aus Node (`node:crypto`), ohne weiteres Paket. Geschwindigkeit: siehe Versuch 3 in `docs/spikes/` |
| Kennungen | eine eigene kleine Fassung nach dem Verfahren von ULID (`apps/desktop/src/service/ids.ts`), hinter dem Port für Kennungen; das Paket `ulid` 3.x bleibt die geprüfte Alternative (berichtigt am 23.12.2026 nach AP12) |
| Übersetzbarkeit | Eigene kleine Funktion `t(key, params)` mit den Texten aus `packages/texts`. Eine Bibliothek ist für eine Sprache nicht nötig und lässt sich später ergänzen |
| Bedienelemente | Radix bleibt. Die Pflege wurde 2026 angezweifelt, das Paket hatte aber 17 Veröffentlichungen. Ausweg: Base UI (MIT) |
| Altes Paket `reactflow` | Nicht verwenden. Der aktuelle Name ist `@xyflow/react`. React Flow Pro ist ein Abo für Beispiele und Support und wird nicht gebraucht |
| Herkunftshinweis von React Flow (ergänzt am 22.12.2026 mit AP10) | Die Bibliothek zeigt von Haus aus unten rechts im Graph einen kleinen Hinweis „React Flow“. Er lässt sich mit `hideAttribution` ausblenden; die Lizenz (MIT) erlaubt das. Der Hersteller schreibt dazu (reactflow.dev, „Remove Attribution“, gelesen am 22.12.2026): „we ask you to subscribe if you want to remove the attribution“ und „Only remove this attribution, if you are subscribed to React Flow Pro.“ Ein Abo kostet Geld. **Entschieden vom Nutzer am 22.12.2026 (Entscheidung Nr. 89):** Der Hinweis bleibt ausgeblendet. Ein Abo gibt es nicht; ohne eine neue Entscheidung des Nutzers wird keines abgeschlossen |

## 6. Lizenzpflichten beim Verteilen

Solange die Anwendung privat bleibt, entstehen keine Pflichten. Für eine spätere Weitergabe:

| Lizenz | Betrifft | Pflicht |
| --- | --- | --- |
| MIT, BSD, Apache-2.0 | fast alle Pakete | Urheberhinweis und Lizenztext in einer Liste „Third-party notices“ |
| EPL-2.0 | elkjs | Lizenztext und Bezugsquelle beilegen |
| LGPL-2.1 | occt-import-js | Lizenztext, Bezugsquelle, Bibliothek austauschbar halten |
| GPL-2.0 | Git (in dugite), als eigenes Programm | Lizenztext und Hinweis auf den Quellcode |
| Chromium, Node | in Electron | Die mitgelieferte Lizenzdatei von Electron bleibt im Paket |
| SIL Open Font License 1.1 | IBM Plex Sans, IBM Plex Mono | Lizenztext und Urheberhinweis beilegen („Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"“). Die Schrift darf nicht einzeln verkauft werden. Die Dateien bleiben unverändert |
| Apache-2.0 | Carbon Icons | Lizenztext und die Zeile „Carbon Icons, Copyright IBM Corp., Apache-2.0“ in der Liste „Third-party notices“. Veränderte Symbole als verändert kennzeichnen |

Das erste Arbeitspaket von v0.1a richtet ein, dass die Liste der Lizenzen beim Bau automatisch entsteht.

## 7. Schrift und Symbole (Design-Runde)

Stand: 21.12.2026. Die Design-Runde hat die Schrift IBM Plex und den Symbolsatz Carbon Icons gewählt (`docs/design.md`, Abschnitte 4, 6 und 18). Beides wird mit der Anwendung ausgeliefert und nie aus dem Netz geladen. Geprüft hat ein Agent ohne Vorwissen an der Quelle; die Sitzung hat Version und Lizenz gegen die npm-Registry nachgeprüft.

### 7.1 Schrift: IBM Plex Sans und IBM Plex Mono

| Punkt | Ergebnis | Quelle |
| --- | --- | --- |
| Lizenz | SIL Open Font License 1.1. Erste Zeile: `Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"` | https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt |
| Mitliefern in einer Anwendung | Erlaubt, auch in einer verkauften. Beiliegen müssen Urheberhinweis und Lizenztext. Die Schrift darf nicht einzeln verkauft werden | Lizenztext; https://openfontlicense.org/ofl-faq/ (Fragen 1.3, 1.20) |
| Verändern | Wer die Dateien zuschneidet oder umbaut, darf den Namen „Plex“ nicht mehr führen. Deshalb: die Dateien von IBM unverändert mitliefern | FAQ 2.2, 2.6, 5.3 |
| Pakete | `@ibm/plex-sans` 2.0.0 (veröffentlicht 18.11.2026), `@ibm/plex-mono` 2.5.0 (11.06.2026), beide OFL-1.1. Das alte Sammelpaket `@ibm/plex` nicht nehmen | npm-Registry |
| Pflege | Repository aktiv, letzter Commit 21.12.2026, Veröffentlichungen im Februar, Mai/Juni, Juli und November 2026 | git, Seite der Veröffentlichungen |
| Welche Schnitte gebraucht werden | Sechs Dateien aus `fonts/complete/woff2/`: `IBMPlexSans-Regular.woff2`, `-Italic`, `-Medium`, `-SemiBold` (je 65 bis 70 kB); `IBMPlexMono-Regular.woff2`, `-Medium` (je rund 50 kB) | Inhalt der Pakete; `docs/design.md`, Abschnitt 4.1 |
| Ziffern | Alle Ziffern sind von Haus aus gleich breit. Ein Schalter dafür ist nicht nötig und nicht vorhanden | Tabellen der Schriftdateien |
| Sonderformen | Durchgestrichene Null: `ss03` (Sans und Mono). Gepunktete Null: `ss04` (nur Sans). Nur in den Dateien von IBM; die Pakete von Fontsource enthalten sie nicht und kommen nicht in Frage. Das Design benutzt die Sonderformen nicht | Tabellen der Schriftdateien |
| Hinweise für den Bau | Eigene `@font-face`-Regeln ohne `local()`, sonst gewinnt eine auf dem Rechner installierte Fassung. Die Pakete starten beim Installieren ein Messprogramm von IBM, laut IBM nur in automatischen Läufen; abschalten mit `IBM_TELEMETRY_DISABLED=true` | Inhalt der Pakete; README von `ibm-telemetry/telemetry-js` |
| Was beiliegen muss | Lizenztext und Urheberhinweis | Lizenztext |

### 7.2 Symbole: Carbon Icons

| Punkt | Ergebnis | Quelle |
| --- | --- | --- |
| Lizenz | Apache-2.0, „Copyright 2015 IBM Corp.“ Eine NOTICE-Datei gibt es nicht | https://raw.githubusercontent.com/carbon-design-system/carbon/main/LICENSE |
| Mitliefern | Erlaubt. Beiliegen muss der Lizenztext, dazu eine Zeile wie „Carbon Icons, Copyright IBM Corp., Apache-2.0“. Geänderte Symbole müssen als geändert gekennzeichnet sein | Lizenztext, Abschnitt 4 |
| Paket | `@carbon/icons` 11.94.0 (16.12.2026). Für React gibt es `@carbon/icons-react` in derselben Version; welches der beiden der Bau nimmt, entscheidet AP7 | npm-Registry |
| Pflege | Repository aktiv, Veröffentlichung etwa alle zwei Wochen. Version 12 ist in Vorbereitung; Namen können sich dort ändern | Seite der Veröffentlichungen, npm |
| Umfang | 2.788 Symbole. Gezeichnet auf einem Raster von 32 Bildpunkten und verkleinert. 68 häufige Symbole haben eine eigene Zeichnung für 16 | Inhalt des Pakets; https://www.ibm.com/design/language/iconography/ui-icons/design/ |
| Größen | Strichstärke 2 bei 32, 1 bei 16. Bei 20 und 24 entstehen Bruchteile von Bildpunkten. Folge: Die Anwendung zeichnet Symbole nur in 16 und 32 | https://carbondesignsystem.com/elements/icons/usage/ |
| Marken | Für die gewöhnlichen Symbole fand sich keine Einschränkung. Nicht benutzen: alle Symbole mit den Namen `logo--…`, `ibm--…` und `watson…`; das sind Marken ihrer Inhaber | https://www.ibm.com/design/language/iconography/ui-icons/usage/; Lizenz, Abschnitt 6 |
| Welche Symbole gebraucht werden | Die Zuordnung „Bedeutung → Name“ in `docs/design/muster/symbole.json` | `docs/design.md`, Abschnitt 6.2 |

### 7.3 Nicht geprüft

Die Startseite des Repositorys IBM/plex bei GitHub ließ sich nicht öffnen (der Zugang der Sitzung sperrt fremde Repositorys). Gelesen wurden die Rohdateien, die Seite der Veröffentlichungen und die Pakete selbst. Das ist keine Rechtsberatung.
