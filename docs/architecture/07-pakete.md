# Geprüfte Bausteine: Wartung und Lizenz

Stand: 19.12.2026, ergänzt am 21.12.2026. Geprüft wurde jeder Baustein aus dem Abschnitt „Technology Stack“ des Konzepts. Am 21.12.2026 kamen die Werkzeuge für Stil und Bau dazu, die AP1 braucht (Bereich „Werkzeuge“ in Abschnitt 2), geprüft in der Paket-Registratur von npm.

**Wie geprüft wurde:** Ein Agent hat Version, Datum der letzten Veröffentlichung und Lizenz aus der npm-Registry gelesen, die Lizenzdateien in den Repositorys geöffnet und die Abhängigkeiten der Pakete untereinander verglichen. Die Sitzung hat Version und Lizenz aller Pakete danach selbst gegen die npm-Registry nachgeprüft; die Angaben stimmen überein.

**Grenze der Prüfung:** Die GitHub-Schnittstelle war für fremde Repositorys gesperrt. Zahl offener Fehler und Datum des letzten Commits fehlen deshalb meist. Als Zeichen der Pflege dient das Datum der letzten Veröffentlichung. Das ist keine Rechtsberatung.

## 1. Ergebnis in einem Satz

Alle vorgeschlagenen Bausteine sind brauchbar. Zwei brauchen einen Ausweg (STEP-Vorschau, Excel), fünf brauchen einen Hinweis im Bau. Kein Baustein muss vor v0.1a ersetzt werden.

## 2. Übersicht

| Bereich | Paket | Version | Letzte Veröffentlichung | Lizenz | Urteil |
| --- | --- | --- | --- | --- | --- |
| Sprache | `typescript` | 7.1.2 | 17.12.2026 | Apache-2.0 | ok mit Hinweis 1 |
| Desktop-Schale | `electron` | 45.8.2 | 18.12.2026 | MIT | ok mit Hinweis 2 |
| Oberfläche | `react`, `react-dom` | 19.3.1 | 14.10.2026 | MIT | ok |
| Oberfläche | `vite` | 8.4.4 | 15.12.2026 | MIT | ok |
| Graph-Editor | `@xyflow/react` | 13.1.0 | 10.12.2026 | MIT | ok |
| Automatische Anordnung | `elkjs` | 0.12.2 | 25.11.2026 | EPL-2.0 | ok mit Hinweis 3 |
| Tabellen | `@tanstack/react-table` | 9.3.1 | 12.10.2026 | MIT | ok |
| Tabellen | `@tanstack/react-virtual` | 3.15.4 | 18.12.2026 | MIT | ok |
| Bedienelemente | `radix-ui` | 1.9.1 | 17.12.2026 | MIT | ok |
| Befehlspalette | `cmdk` | 1.1.1 | 14.03.2025 | MIT | ok mit Hinweis 4 |
| Arbeitsbereich | `react-resizable-panels` | 4.27.5 | 17.12.2026 | MIT | ok |
| Arbeitsbereich, später | `dockview` | 8.11.1 | 03.12.2026 | MIT | ok |
| Zustand der Oberfläche | `zustand` | 5.1.0 | 06.11.2026 | MIT | ok |
| Validierung | `zod` | 4.6.7 | 12.10.2026 | MIT | ok |
| Texteditor | CodeMirror 6 (`@codemirror/view` 6.44.3) | | 10.12.2026 | MIT | ok |
| Git | `dugite` | 3.3.4 | 14.12.2026 | MIT, Git selbst GPL-2.0 | ok mit Hinweis 5 |
| GitHub | `@octokit/rest` | 22.0.1 | 31.10.2025 | MIT | ok mit Hinweis 6 |
| GitHub-Anmeldung | `@octokit/auth-oauth-device` | 8.0.5 | 30.08.2026 | MIT | ok mit Hinweis 6 |
| Zugangsdaten | `safeStorage` (Teil von Electron) | | | MIT | ok |
| Dateiüberwachung | `@parcel/watcher` | 2.6.0 | 20.07.2026 | MIT | ok mit Hinweis 7 |
| Suche | `minisearch` | 7.2.0 | 16.09.2025 | MIT | ok |
| PDF-Vorschau | `pdfjs-dist` | 6.5.438 | 01.11.2026 | Apache-2.0 | ok |
| 3D-Vorschau | `three` | 0.187.0 | 30.10.2026 | MIT | ok |
| STEP-Vorschau | `occt-import-js` | 0.0.23 | 03.12.2024 | LGPL-2.1 | **Risiko**, siehe Abschnitt 4 |
| KiCad | `kicad-cli` (KiCad 10) | 10.0.x | | GPL, nur als fremdes Programm aufgerufen | ok |
| Tests | `vitest` | 5.1.2 | 25.11.2026 | MIT | ok |
| Tests | `fast-check` | 5.0.1 | 17.12.2026 | MIT | ok mit Hinweis 8 |
| Tests | `playwright` | 1.66.1 | 17.12.2026 | Apache-2.0 | ok mit Hinweis 9 |
| Pakete verwalten | `pnpm` | 12.30.1 | 17.12.2026 | MIT | ok |
| Bauen | `electron-vite` | 6.0.0 | 14.10.2026 | MIT | ok mit Hinweis 10 |
| Verteilen | `electron-builder` | 26.18.0 | 20.10.2026 | MIT | ok |
| Automatisches Update | `electron-updater` | 6.8.11 | 20.10.2026 | MIT | ok mit Hinweis 11 |
| Importgrenzen | `dependency-cruiser` | 18.9.1 | 08.12.2026 | MIT | ok |
| Werkzeuge | `eslint` | 10.17.0 | 11.12.2026 | MIT | ok |
| Werkzeuge | `typescript-eslint` | 8.76.0 | 20.12.2026 | MIT | ok mit Hinweis 1 |
| Werkzeuge | `prettier` | 3.10.3 | 14.12.2026 | MIT | ok |
| Werkzeuge | `@vitejs/plugin-react` | 6.3.1 | 02.12.2026 | MIT | ok |
| Kennungen (Ergänzung) | `ulid` | 3.0.2 | 30.11.2025 | MIT | ok |

Die Pakete passen zusammen: React 19 mit React Flow, TanStack, Radix, cmdk, zustand und den Panels; Vite 8 mit `@vitejs/plugin-react` 6, electron-vite 6 und Vitest 5; Electron 45 (enthält Node 24 und Chromium 156) mit Playwright und `@parcel/watcher`.

Die Liste der Lizenzen aus dem Bau erzeugt `pnpm licenses list`; dafür ist kein weiteres Paket nötig.

## 3. Hinweise

1. **TypeScript 7** ist eine neue Hauptversion. Ob alle Werkzeuge (ESLint mit typescript-eslint, dependency-cruiser, Vitest) damit sauber laufen, ist nicht geprüft. Stand 21.12.2026 nennt `typescript-eslint` 8.76.0 als verträglich nur `typescript` ab 4.8.4 und unter 6.1.0 (Angabe `peerDependencies`). TypeScript 7 gehört nicht dazu; die neueste Version der Reihe 6 ist 6.0.3. Das erste Arbeitspaket von v0.1a probiert es trotzdem aus. Läuft es nicht, bleibt es bei der letzten verträglichen Version von TypeScript, denn die Verbote in `pnpm check` (etwa ein Versprechen ohne `await`) brauchen `typescript-eslint`.
2. **Electron** unterstützt nur die drei neuesten Hauptversionen und bringt etwa alle acht Wochen eine neue. Version 46 ist für den 05.01.2027 geplant. Jede Stufe beginnt deshalb mit der Frage, ob Electron nachgezogen wird.
3. **elkjs** steht unter EPL-2.0. Unverändert mitliefern ist erlaubt, wenn Lizenztext und Bezugsquelle beiliegen. Der eigene Code bleibt davon unberührt.
4. **cmdk** hatte 2026 keine Veröffentlichung. Es ist klein und stabil. Die Befehlspalette wird so gekapselt, dass eine eigene Lösung auf Basis von Radix sie ersetzen kann.
5. **dugite** liefert Git 2.56.1 und Git LFS 3.8.1 für alle Zielsysteme mit; im Versuch 2 auf Linux, macOS und Windows bestätigt. Gepackt sind das 44 bis 68 MB je System, entpackt 110 bis 158 MB. Der größte Teil davon ist ein Zusatzprogramm für Anmeldungen, das die Anwendung nicht braucht; ob es sich beim Verpacken weglassen lässt, prüft v0.1c. Git ist ein eigenständiges Programm unter GPL-2.0: Lizenztext und Hinweis auf den Quellcode gehören in die Lizenzliste der Anwendung. Erst ab v0.1c nötig.
6. **Octokit** gibt es nur als ES-Modul. Der Bau ist von Anfang an auf ES-Module ausgerichtet.
7. **`@parcel/watcher`** bringt fertige Binärdateien je System mit. Sie müssen beim Verpacken außerhalb des Archivs der Anwendung liegen. Erst ab v0.1b nötig.
8. **fast-check 5** ist erst am 16.12.2026 erschienen. Der Versuch 2 hat damit gearbeitet; es läuft. Eine Falle: `fc.assert` liefert jetzt ein Versprechen und muss abgewartet werden (siehe Teststrategie, Regel 8).
9. **Playwright** nennt die Electron-Unterstützung „experimentell“. Tests der ganzen Anwendung bleiben deshalb wenige (siehe Teststrategie).
10. **electron-vite** pflegt eine einzelne Person. Ausweg ohne Umbau: drei eigene Vite-Konfigurationen für Hauptprozess, Brücke und Fenster.
11. **Automatisches Update** auf dem Mac setzt eine signierte und notarisierte Anwendung voraus, also ein Entwicklerkonto bei Apple. Für Testversionen entfällt es (siehe `docs/testversionen.md`).

## 4. Zwei Bausteine mit Ausweg

**STEP-Vorschau (`occt-import-js`).** Letzte Veröffentlichung vor einem Jahr, Lizenz LGPL-2.1, 7,6 MB große WASM-Datei. Vorschlag: Die STEP-Vorschau kommt erst mit v0.5. Sie sitzt hinter einer eigenen Schnittstelle in einem Arbeiter, die Bibliothek bleibt als getrennte Datei im Paket (das verlangt die LGPL ohnehin). Dann lässt sie sich gegen eine gepflegte Alternative tauschen, etwa `occt-wasm` oder `replicad-opencascadejs`. Welche es wird, entscheidet v0.5 nach einer eigenen Prüfung.

**Excel (XLSX).** `exceljs` hat seit 2023 keine Veröffentlichung. Das npm-Paket `xlsx` von SheetJS ist veraltet; die gepflegte Fassung gibt es nur von der Seite des Herstellers. Vorschlag: v0.5 beginnt mit CSV (Trennzeichen wählbar, weil deutsches Excel Semikolon nutzt). XLSX gehört laut Konzept ebenfalls zu v0.5; offen ist nur die Bibliothek, die v0.5 nach einer eigenen Prüfung wählt. Findet sich keine brauchbare, wird das dem Nutzer gemeldet, bevor XLSX verschoben wird.

## 5. Weitere Festlegungen aus der Prüfung

| Punkt | Festlegung |
| --- | --- |
| Datei-Hash | SHA-256 aus Node (`node:crypto`), ohne weiteres Paket. Geschwindigkeit: siehe Versuch 3 in `docs/spikes/` |
| Kennungen | `ulid` 3.x, hinter dem Port für Kennungen |
| Übersetzbarkeit | Eigene kleine Funktion `t(key, params)` mit den Texten aus `packages/texts`. Eine Bibliothek ist für eine Sprache nicht nötig und lässt sich später ergänzen |
| Bedienelemente | Radix bleibt. Die Pflege wurde 2026 angezweifelt, das Paket hatte aber 17 Veröffentlichungen. Ausweg: Base UI (MIT) |
| Altes Paket `reactflow` | Nicht verwenden. Der aktuelle Name ist `@xyflow/react`. React Flow Pro ist ein Abo für Beispiele und Support und wird nicht gebraucht |

## 6. Lizenzpflichten beim Verteilen

Solange die Anwendung privat bleibt, entstehen keine Pflichten. Für eine spätere Weitergabe:

| Lizenz | Betrifft | Pflicht |
| --- | --- | --- |
| MIT, BSD, Apache-2.0 | fast alle Pakete | Urheberhinweis und Lizenztext in einer Liste „Third-party notices“ |
| EPL-2.0 | elkjs | Lizenztext und Bezugsquelle beilegen |
| LGPL-2.1 | occt-import-js | Lizenztext, Bezugsquelle, Bibliothek austauschbar halten |
| GPL-2.0 | Git (in dugite), als eigenes Programm | Lizenztext und Hinweis auf den Quellcode |
| Chromium, Node | in Electron | Die mitgelieferte Lizenzdatei von Electron bleibt im Paket |

Das erste Arbeitspaket von v0.1a richtet ein, dass die Liste der Lizenzen beim Bau automatisch entsteht.
