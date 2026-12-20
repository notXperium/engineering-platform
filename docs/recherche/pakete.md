# Prüfung der Stack-Bausteine: Wartung und Lizenz (Stand 19.12.2026)

Methode: `npm view <paket> version license time.modified repository.url dist-tags --json` und `npm view <paket> time` (Datum der letzten Veröffentlichung der `latest`-Version), Peer-Dependencies über `npm view <paket>@<version> peerDependencies`. Zusätzlich wurden LICENSE-Dateien und README/JSON-Dateien aus den GitHub-Repositorys (raw.githubusercontent.com) sowie Projektseiten gelesen. Rohdaten: `/home/user/work/research/pakete-npm.json`.

Wichtige Einschränkungen (ehrlich vorab):
- Die GitHub-API war für fremde Repositorys nicht freigeschaltet. Commit-Daten, Issue-Zahlen und „Archived“-Status konnten daher meist **nicht** geprüft werden. Als Wartungssignal dienen die **npm-Veröffentlichungsdaten**. Die GitHub-Seiten wurden nur über einen Zusammenfassungsdienst gelesen und zeigten keine Commit-Daten.
- „Letztes Release“ in der Tabelle = Veröffentlichungsdatum der aktuellen `latest`-Version laut npm (nicht `time.modified`).
- Was nicht geprüft wurde, ist unten ausdrücklich als „nicht geprüft“ markiert. Das ist keine Rechtsberatung.

## Übersicht

| Baustein | Paket | Version | letztes Release | Lizenz | Urteil |
| --- | --- | --- | --- | --- | --- |
| Sprache | typescript | 7.1.2 | 2026-12-17 | Apache-2.0 | ok mit Hinweis (neue Hauptversion 7, Toolchain-Kompatibilität nicht geprüft) |
| Desktop-Shell | electron | 45.8.2 | 2026-12-18 | MIT | ok mit Hinweis (Supportfenster, siehe unten) |
| Oberfläche | react / react-dom | 19.3.1 | 2026-10-14 | MIT | ok |
| Oberfläche | vite | 8.4.4 | 2026-12-15 | MIT | ok |
| Oberfläche | @vitejs/plugin-react | 6.3.1 | 2026-12-02 | MIT | ok mit Hinweis (nur Vite 8) |
| Graph-Editor | @xyflow/react | 13.1.0 | 2026-12-10 | MIT | ok |
| Auto-Layout | elkjs | 0.12.2 | 2026-11-25 | EPL-2.0 OR GPL-3.0-or-later (npm) | ok mit Hinweis (EPL-Pflichten) |
| Tabellen | @tanstack/react-table | 9.3.1 | 2026-10-12 | MIT | ok mit Hinweis (Hauptversion 9 neu) |
| Virtualisierung | @tanstack/react-virtual | 3.15.4 | 2026-12-18 | MIT | ok |
| Bedienelemente | radix-ui (Sammelpaket) | 1.9.1 | 2026-12-17 | MIT | ok |
| Befehlspalette | cmdk | 1.1.1 | 2025-03-14 | MIT | ok mit Hinweis (9 Monate ohne Release) |
| Arbeitsbereich | react-resizable-panels | 4.27.5 | 2026-12-17 | MIT | ok |
| Arbeitsbereich (später) | dockview (+ dockview-core) | 8.11.1 | 2026-12-03 | MIT | ok |
| UI-Zustand | zustand | 5.1.0 | 2026-11-06 | MIT | ok |
| Validierung | zod | 4.6.7 | 2026-10-12 | MIT | ok |
| Texteditor | codemirror (6.0.2), @codemirror/state 6.7.6, @codemirror/view 6.44.3 | s. links | view: 2026-12-10 | MIT | ok |
| Git | dugite | 3.3.4 | 2026-12-14 | MIT (Paket); Git GPLv2 separat | ok mit Hinweis (Größe, GPL-Hinweise) |
| GitHub | @octokit/rest | 22.0.1 | 2025-10-31 | MIT | ok mit Hinweis (nur ESM) |
| GitHub-Anmeldung | @octokit/auth-oauth-device | 8.0.5 | 2026-08-30 | MIT | ok mit Hinweis (nur ESM) |
| Zugangsdaten | Electron `safeStorage` (Teil von electron) | – | – | MIT | ok mit Hinweis (Linux-Backend nicht geprüft) |
| Dateiüberwachung | @parcel/watcher | 2.6.0 | 2026-07-20 | MIT | ok mit Hinweis (native Binärdatei, asar) |
| Suche | minisearch | 7.2.0 | 2025-09-16 | MIT | ok |
| PDF | pdfjs-dist | 6.5.438 | 2026-11-01 | Apache-2.0 | ok mit Hinweis (Größe, Node ≥ 22.13) |
| 3D | three | 0.187.0 | 2026-10-30 | MIT | ok |
| STEP | occt-import-js | 0.0.23 | 2024-12-03 | LGPL-2.1 | Risiko (Pflege, LGPL); Alternative occt-wasm (jung, ungeprüft) |
| KiCad | kicad-cli (KiCad 10.0.x) | 10.0.9 (RC am 04.12.) | – | GPL (nicht geprüft) | ok mit Hinweis (externes Programm) |
| Tests | vitest | 5.1.2 | 2026-11-25 | MIT | ok |
| Tests | fast-check | 5.0.1 | 2026-12-17 | MIT | ok mit Hinweis (5.0.0 erst am 16.12. erschienen) |
| Tests | playwright / @playwright/test | 1.66.1 | 2026-12-17 | Apache-2.0 | ok mit Hinweis (Electron „experimental“) |
| Build | pnpm | 12.30.1 | 2026-12-17 | MIT | ok |
| Build | electron-vite | 6.0.0 | 2026-10-14 | MIT | ok mit Hinweis (Einzelmaintainer) |
| Verteilung | electron-builder | 26.18.0 | 2026-10-20 | MIT | ok |
| Auto-Update | electron-updater | 6.8.11 | 2026-10-20 | MIT | ok mit Hinweis (macOS: Signatur nötig) |
| Architekturgrenzen | dependency-cruiser | 18.9.1 | 2026-12-08 | MIT | ok |
| Ergänzung | ulid | 3.0.2 | 2025-11-30 | MIT | ok |
| Alternative | @electron-forge/cli | 8.1.2 | 2026-12-17 | MIT | ok |
| Alternative | @base-ui/react | 1.10.0 | 2026-12-18 | MIT | ok |
| Alternative | react-aria-components | 1.23.0 | 2026-12-02 | Apache-2.0 | ok |
| Einordnung | isomorphic-git | 1.45.14 | 2026-12-17 | MIT | ok (kein Ersatz für dugite) |
| i18n | i18next | 27.2.15 | 2026-12-18 | MIT | ok |
| Hash | hash-wasm | 4.13.0 | 2026-11-07 | MIT | ok (Alternative: node:crypto SHA-256) |
| Hash | xxhash-wasm 1.1.0 (2024-11-19), @node-rs/xxhash 1.7.8 (2026-09-10), blake3 3.0.0 (2022-10-09) | s. links | s. links | MIT | blake3: Risiko (Pause seit 2022) |
| XLSX | exceljs | 4.4.0 | 2023-10-19 | MIT | Risiko (3 Jahre ohne Release) |
| XLSX | xlsx (SheetJS, npm) | 0.18.5 | 2022-03-24 | Apache-2.0 | Risiko über npm (veraltet), siehe unten |

## Pro Baustein

### TypeScript (typescript 7.1.2)
Apache-2.0 laut npm, veröffentlicht am 17.12.2026 (Microsoft). Hauptversion 7 ist `latest`, 7.2.0-dev-Builds laufen täglich. Ob alle Werkzeuge der Kette (typescript-eslint 8.76.0 lag am 19.12. vor, dependency-cruiser, Vitest) mit TS 7 sauber laufen, wurde nicht geprüft; vor der Festlegung ein Probeprojekt aufsetzen. Quelle: npm, https://github.com/microsoft/TypeScript

### Electron (45.8.2)
MIT, Veröffentlichung 18.12.2026, Maintainer: Electron-Projekt (OpenJS Foundation). Laut https://releases.electronjs.org/releases.json: 45.8.2 enthält **Node 24.24.0, Chromium 156.0.8078.159**. 44.13.3 und 43.10.1 haben ebenfalls Node 24.24.0 (Chromium 152 bzw. 150). Nach dem Zeitplan (https://releases.electronjs.org/schedule) sind 43, 44, 45 unterstützt; die Zeitplan-Seite nennt als Enddatum für 43 den 5.1.2027 (vorläufig) – 46.0.0 stabil ist für den 5.1.2027 geplant, 46.0.0-beta.6 ist seit 17.12. auf npm. Das Supportfenster ist laut Electron-Doku „die neuesten drei stabilen Hauptversionen“ (https://www.electronjs.org/docs/latest/tutorial/electron-timelines) und etwa 8-wöchiger Takt. Konsequenz: mit 45 starten und alle ~2 Monate die Hauptversion nachziehen einplanen (wöchentliche Patch-Releases). `safeStorage` ist Teil von Electron; plattformspezifisches Verhalten unter Linux (Schlüsselbund-Backend) wurde nicht geprüft.

### React 19 + Vite
react/react-dom 19.3.1 (14.10.2026), MIT, Meta/React-Foundation (Repository-URL laut npm: github.com/react/react). Vite 8.4.4 (15.12.2026), MIT. @vitejs/plugin-react 6.3.1 verlangt laut Peer-Dependencies **Vite ^8**. Quelle: npm.

### React Flow (@xyflow/react 13.1.0)
MIT (LICENSE: „Copyright (c) 2019-2025 webkid GmbH“), 13.1.0 vom 10.12.2026, 97 Versionen seit Januar 2024, Peer: React ≥ 18. Verschachtelte Knoten (sub flows) gehen über `parentId` (früher `parentNode`), Kinder sind relativ zum Elternknoten positioniert, `extent: 'parent'` hält sie im Elternknoten; ein Elternknoten kann ein `group`-Knoten oder jeder andere Typ sein; Quelle https://reactflow.dev/learn/layouting/sub-flows. Nicht geprüft: Sortierpflicht (Eltern vor Kindern im Array) und Einschränkungen bei ELK-Layout. **React Flow Pro** ist ein kostenpflichtiges Abo (Starter 169 $/Monat, Professional 289 $/Monat, Enterprise auf Anfrage) für Pro-Beispiele, bevorzugte Issues und Support – für die Nutzung der Bibliothek **nicht** nötig; die Bibliothek bleibt laut Seite MIT (https://reactflow.dev/pro). Vorsicht: Das alte Paket `reactflow` (11.11.4, Juni 2024) nicht verwenden.

### elkjs (0.12.2)
npm: `EPL-2.0 OR GPL-3.0-or-later`; die LICENSE.md im Repository enthält den EPL-2.0-Text (https://github.com/kieler/elkjs). Veröffentlicht am 25.11.2026, Entwicklung bei der Kieler Gruppe (kieler-Organisation); die Datei elk-worker.js wird per GWT aus dem Java-Code von ELK erzeugt. Laut README: Web-Worker „out of the box“, unter Node braucht man das Paket `web-worker`. Für eine verteilte App: EPL-2.0 ist „schwaches Copyleft“ auf Dateiebene – elkjs unverändert mitzuliefern ist möglich, wenn der Lizenztext und der Hinweis auf die Quelle beiliegen; Änderungen an elkjs selbst müssten unter EPL offengelegt werden, der Rest der App (auch geschlossen) bleibt davon unberührt. Details siehe Abschnitt Lizenzpflichten. Nicht geprüft: Veröffentlichungsfrequenz der Quelle im ELK-Repository (GitHub-API gesperrt).

### TanStack Table / Virtual
@tanstack/react-table 9.3.1 (12.10.2026, MIT; 9.0.0 erschien als Alpha/Beta-Reihe mit 80+ Betas, Peer React ≥ 18, Abhängigkeit `@tanstack/react-store`). Hinweis: v9 ist eine neue Hauptversion; viele Beispiele im Netz beziehen sich auf v8 – bewusst v9 wählen. @tanstack/react-virtual 3.15.4 (18.12.2026, MIT), Peer React 16.8–19. Maintainer: Tanner Linsley / TanStack. Quelle: npm.

### Radix (radix-ui 1.9.1)
MIT, Copyright WorkOS (https://github.com/radix-ui/primitives LICENSE). Das Sammelpaket `radix-ui` 1.9.1 erschien am 17.12.2026 (1.9.0 am 16.12.), 2026 gab es laut npm 17 stabile Veröffentlichungen; Peer React ^19 ist abgedeckt. @radix-ui/react-dialog 1.3.6 (17.12.2026). Die GitHub-Seite nennt „Maintained by @workos“ und keinen Archivierungshinweis; die Diskussion über nachlassende Pflege (3rd-party-Artikel https://dev.to/mashuktamim/is-your-shadcn-ui-project-at-risk-a-deep-dive-into-radixs-future-45ei – Meinungsbeitrag, nicht offizielle Aussage) wird durch die aktuelle Release-Frequenz nicht bestätigt; ob die Pflege nachhaltig ist, ist mit den vorliegenden Daten nicht beurteilbar. Fallback: Base UI (1.10.0, 18.12.2026, MIT, MUI) ist stabil und aktiv; React Aria Components 1.23.0 (Adobe, Apache-2.0).

### cmdk (1.1.1)
MIT (Paco Coursey), letzte Veröffentlichung **14.03.2025** – 2026 keine. Peer React ^18 oder ^19, hängt von `@radix-ui/react-dialog` ^1.1.6 ab. Die GitHub-Seite zeigt 57 Issues / 36 Pull-Requests und keinen Hinweis auf Einstellung (https://github.com/pacocoursey/cmdk); Commit-Datum nicht geprüft. Es ist klein und funktional stabil; als Rückfall ist eine eigene Palette mit Radix Dialog + eigener Filterlogik leicht möglich. Urteil „ok mit Hinweis“.

### react-resizable-panels (4.27.5) und Dockview (8.11.1)
Beide MIT und aktiv: react-resizable-panels 4.27.5 (17.12.2026, Autor Brian Vaughn, Peer React 18/19), dockview 8.11.1 (3.12.2026; `dockview-core` ist Abhängigkeit, ohne eigene Abhängigkeiten). Dockview hat 2026 viele Minor-Releases (8.9.1–8.11.1 innerhalb von drei Wochen) – häufige Versionssprünge bedeuten Versionsbindung per Lockfile.

### zustand (5.1.0)
MIT, pmndrs, 6.11.2026 (zuvor 5.0.16 am 22.10.). Peer React ≥ 18. Alles in Ordnung.

### Zod (4.6.7)
MIT, 12.10.2026 veröffentlicht, Hauptversion 4. `z.toJSONSchema(schema)` erzeugt JSON Schema (Standard Draft 2020-12; Optionen für Draft-07, Draft-04, OpenAPI 3.0). Nicht darstellbar sind u. a. `bigint`, `date`, `map`, `set`, `transform`, `custom` (löst standardmäßig einen Fehler aus; mit `unrepresentable` umgehbar). Die Gegenrichtung `z.fromJSONSchema()` ist laut Doku experimentell (https://zod.dev/json-schema).

### CodeMirror 6
MIT (Marijn Haverbeke u. a.). @codemirror/view 6.44.3 (10.12.2026) und @codemirror/state 6.7.6 (22.9.2026); Meta-Paket `codemirror` 6.0.2 (19.6.2025) ist nur das Basis-Setup. Die Repositories liegen laut npm jetzt bei code.haverbeke.berlin (nicht GitHub) – Quelle in Bericht nur über npm verifiziert.

### dugite (3.3.4)
MIT (Copyright 2016 GitHub and contributors), veröffentlicht 14.12.2026 von GitHub Desktop, monatliche Releases. Das Paket selbst ist nur 69 KB; ein `postinstall` (`node ./script/download-git.js`) lädt das native Git aus dem Repository `desktop/dugite-native` herunter. Laut `script/embedded-git.json` (Tag v3.3.4): **Git 2.56.1** (Windows: MinGit von Git for Windows), **Git LFS 3.8.1**, plus Git Credential Manager; Plattformen: `win32-x64`, `win32-ia32`, `win32-arm64`, `darwin-x64`, `darwin-arm64`, `linux-x64`, `linux-ia32`, `linux-arm`, `linux-arm64`. Archivgrößen (komprimiert): darwin-arm64 63,5 MB, darwin-x64 67,5 MB, win32-x64 47,0 MB, win32-arm64 44,4 MB, linux-x64 67,5 MB. Git selbst steht unter GPL-2.0 und wird als eigenständiges Programm gestartet (kein Linken) – der GPL-Text und ein Angebot/Hinweis auf den Quellcode gehören in die Lizenzliste der App. Quellen: https://github.com/desktop/dugite, https://github.com/desktop/dugite-native, npm. Fallstrick: Beim Bauen für zwei Architekturen (Apple-Chip/Intel) muss die jeweils passende Variante heruntergeladen werden (nicht geprüft, wie dugite das bei Cross-Builds handhabt). Das README von dugite nennt veraltete Plattformangaben (Windows 7, macOS 10.9), die aktuelle `embedded-git.json` ist maßgeblich.

### Octokit
@octokit/rest 22.0.1 (31.10.2025, MIT) und @octokit/auth-oauth-device 8.0.5 (30.8.2026, MIT). Beide sind **reines ESM** (`"type": "module"`, Node ≥ 20) – im Electron-Hauptprozess mit ESM-Build oder per dynamischem Import nutzen. @octokit/rest hat seit 14 Monaten kein Release – für eine stabile API-Hülle normal, aber beobachten. Gerätecode-Anmeldung erfordert eine GitHub-OAuth-App mit aktiviertem Device Flow (Voraussetzung auf der GitHub-Seite, nicht geprüft).

### @parcel/watcher (2.6.0)
MIT, Parcel-Projekt, 20.7.2026. Native Prebuild-Pakete (alle 2.6.0, als optionale Abhängigkeiten): darwin-x64, darwin-arm64, win32-x64, win32-arm64, linux-x64/arm64/arm (glibc und musl), android-arm64, freebsd-x64 – also alle Zielplattformen abgedeckt, Node-API (`node-addon-api`), daher unabhängig von der Electron-Version und ohne `electron-rebuild`. Die Prebuilds müssen beim Packen aus der asar-Datei ausgenommen werden (`asarUnpack`) und für beide Mac-Architekturen im Paket sein (nicht getestet). Nutzer laut README: Parcel 2, VS Code, Nx, Nuxt. Backends: FSEvents, inotify, ReadDirectoryChangesW (https://github.com/parcel-bundler/watcher).

### MiniSearch (7.2.0)
MIT, Luca Ongaro (Einzelperson), 16.9.2025. Ausgereift; keine Abhängigkeiten geprüft. Nach 15 Monaten ohne Release ok für eine stabile Bibliothek.

### pdfjs-dist (6.5.438), three (0.187.0)
pdfjs-dist: Apache-2.0 (Mozilla), 1.11.2026, fast monatliche Releases, **Node ≥ 22.13 oder ≥ 24** (passt zu Electron 45 mit Node 24), unpackedSize 37,6 MB (Worker/Schriften). three: MIT (LICENSE „2010-2026 three.js authors“), 30.10.2026, monatliche Releases (0.x-Versionierung, API ändert sich ohne Hauptversionssprung – Version pinnen). STL und 3MF: Lader liegen in `three/examples/jsm`; nicht einzeln geprüft.

### occt-import-js (0.0.23) und Alternativen
LGPL-2.1 (npm und LICENSE-Datei), Autor kovacsv, letzte Veröffentlichung **3.12.2024** (12 Monate), GitHub: 29 offene Issues, 135 Commits, keine GitHub-Releases (https://github.com/kovacsv/occt-import-js). Die WASM-Datei `dist/occt-import-js.wasm` ist **7.604.031 Bytes (≈ 7,6 MB)**, dazu `occt-import-js.js` (97 KB) und beigelegte Lizenztexte (`license.occt.txt`). Liest BREP, STEP, IGES. LGPL für eine WASM-Bibliothek: Lizenztext und Quellenangabe mitliefern; dem Nutzer den Austausch der Bibliothek ermöglichen (Datei bleibt separat im Paket, nicht in den Bundler-Output verschmolzen). Alternativen: `opencascade.js` 1.1.1 (LGPL-2.1, 2020/2023, nicht gepflegt), `replicad-opencascadejs` 1.2.1 (LGPL-2.1, 6.11.2026), `occt-wasm` 5.28.0 (12.2026, Lizenz `(MIT OR Apache-2.0) AND LGPL-2.1-only WITH OCCT-exception-1.0`, 22,3 MB unpacked, erstellt am 27.3.2026, Einzelmaintainer, Repo andymai/occt-wasm – **nicht** inhaltlich geprüft). Empfehlung: occt-import-js nur hinter einer eigenen Schnittstelle einsetzen (Worker), damit ein Austausch möglich bleibt; das Paket funktioniert, aber die Pflegesicht ist dünn.

### KiCad / kicad-cli
Laut KiCad-Blog ist KiCad 10.0.0 am 20.3.2026 erschienen (https://www.kicad.org/blog/2026/03/Version-10.0.0-Released/), 10.0.9 hatte am 4.12.2026 einen Release-Kandidaten (https://www.kicad.org/blog/2026/12/KiCad-10.0.9-Release/). KiCad 9.x wird laut Release-Seite nicht mehr aktiv gepflegt; KiCad 11 ist in Entwicklung. Lizenz von KiCad (GPL-3.0-or-later) wurde **nicht geprüft**. `kicad-cli` wird als externes Programm aufgerufen (Prozess, kein Linken) – die App soll nicht mitliefern, sondern einen Pfad konfigurieren oder KiCad erkennen. Nicht geprüft: Konsolenparameter für SVG/PDF-Export in Version 10, macOS-Pfad (`/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli`) und Apple-Chip-Fähigkeit.

### Tests
- vitest 5.1.2 (25.11.2026, MIT; 5.2.0-Betas laufen). Peer Vite ^6.4 / ^7 / ^8, Node-Typen ^22 oder ≥ 24.
- fast-check 5.0.1 (17.12.2026, MIT; 5.0.0 erschien 16.12.2026, die 4.x-Linie wurde am 17.12. mit 4.11.1 weitergepflegt – mit 5.0.x ist ein Hauptversionssprung gerade erst passiert; Kompatibilität mit Vitest 5 nicht geprüft).
- Playwright 1.66.1 (17.12.2026, Apache-2.0, Microsoft). Die Doku sagt wörtlich: „Playwright has experimental support for Electron automation“, unterstützt Electron v32 und neuer; wenn das Starten in Zeitüberschreitung läuft, prüfen, ob die Fuse `EnableNodeCliInspectArguments` (`nodeCliInspect`) auf `false` gesetzt ist (https://playwright.dev/docs/api/class-electron). Das ist bei gehärteten Builds relevant: für Tests eine Variante mit aktivierter Fuse bauen.

### Build und Verteilung
- pnpm 12.30.1 (MIT, 17.12.2026) – Hauptversion 12 aktuell, 13.0.0-alpha liegt vor.
- electron-vite 6.0.0 (14.10.2026, MIT, Autor Alex Wei, laut LICENSE Einzelperson): Peer `vite ^6 || ^7 || ^8`, Node ^20.19 oder ≥ 22.12, nutzt intern Rolldown; Beta-Phase von 6.0.0 dauerte nur wenige Tage. Warnzeichen: Einzelmaintainer. Rückfall: Vite-Konfiguration direkt (3 Konfigurationen für main/preload/renderer) oder Electron Forge mit Vite-Plugin (nicht geprüft).
- electron-builder 26.18.0 (20.10.2026, MIT, electron-userland), `26.18.1` unter Tag `v26`, 27.0.0-alpha.18 am 18.12.2026 – sehr aktiv. electron-updater 6.8.11 (gleiches Repository, 20.10.2026). Auto-Update unter macOS braucht eine **signierte** App; Notarisierung ist für außerhalb des App Stores verteilte Apps unter macOS 10.15+ zusätzlich nötig, sonst blockiert Gatekeeper (Quelle: https://www.electron.build/docs/features/code-signing/, laut Suchergebnis; die Seite https://www.electron.build/auto-update.html lieferte 404, die Aussage „signing nötig für Auto-Update“ stammt aus einer Drittspiegelung (mintlify.com) und ist daher nur bedingt belegt). Das Abo „Apple Developer Program“ (kostenpflichtig) ist also Voraussetzung für Auto-Update auf dem Mac; Windows-Unsigned-Updates: nicht geprüft.
- Electron Forge (@electron-forge/cli 8.1.2, 17.12.2026, MIT, Electron-Projekt, Node ≥ 22.13): „kombiniert bestehende First-Party-Werkzeuge“ (https://www.electronforge.io/core-concepts/why-electron-forge). Auto-Update-Weg und Vite-Plugin-Status wurden nicht geprüft. Zur Orientierung nur: electron-builder + electron-updater bleiben der etablierte Weg für Auto-Update; Forge ist die offizielle Alternative.
- @electron/rebuild 4.2.1, @electron/fuses 2.1.3, @electron/notarize 3.1.2, @electron/osx-sign 2.7.2: alle MIT/BSD-2-Clause und gepflegt (Daten siehe pakete-npm.json).

### dependency-cruiser (18.9.1)
MIT, Sander Verweij, 8.12.2026, 598 Versionen seit 2016 – langjährig gepflegt. Nicht geprüft: Zusammenspiel mit TS 7.

### Ergänzungen und Alternativen
- **ULID**: `ulid` 3.0.2 (30.11.2025, MIT, offizielle ulid-Organisation, 2025 drei Releases) ist ausreichend; `ulidx` 2.4.1 (25.8.2024, MIT) ist gepflegte Alternative, aber älter. Empfehlung: `ulid` 3.x.
- **Base UI / React Aria**: @base-ui/react 1.10.0 (MUI, MIT, 18.12.2026, 14 Versionen seit 12/2025; das frühere Paket `@base-ui-components/react` stand bei 1.0.0-rc.0 und ist ersetzt). react-aria-components 1.23.0 (Adobe, Apache-2.0, 2.12.2026). Beide sind brauchbare Ausweichlösungen zu Radix.
- **isomorphic-git** 1.45.14 (MIT, 17.12.2026): sehr aktiv, aber reines JS ohne volles Git-Verhalten (u. a. kein vollständiges LFS) – als Ersatz für dugite nicht geeignet; nur zur Einordnung. (LFS-Fähigkeit nicht geprüft.)
- **i18n**: i18next 27.2.15 (MIT, 18.12.2026, über 650 Versionen) ist gut gepflegt; für eine kleine App reicht auch eine eigene Funktion `t(key, params)` mit JSON-Wörterbüchern. Nicht geprüft: Größe, React-Bindung (react-i18next).
- **Hash**: SHA-256 aus `node:crypto` braucht keine Abhängigkeit und läuft im Hauptprozess schnell. hash-wasm 4.13.0 (MIT, 7.11.2026, enthält xxHash/BLAKE3) ist die gepflegtere Zusatzoption; xxhash-wasm 1.1.0 (11/2024), blake3 3.0.0 (10/2022, mit nativen Teilen `@c4312/blake3-native` + WASM-Fallback) sind ruhig bis veraltet; `@node-rs/xxhash` 1.7.8 (9/2026, native Binaries für darwin-arm64/x64, win32-x64 usw.). Empfehlung: zuerst SHA-256, bei Bedarf hash-wasm.
- **XLSX**: exceljs 4.4.0 (MIT, letzte stabile Version 19.10.2023, `4.4.1-prerelease.0` im Dezember 2024) – lange Pause. SheetJS: die npm-Version `xlsx` 0.18.5 (März 2022) ist laut SheetJS „out of date“, die offizielle Installation erfolgt über das CDN-Tarball `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` (Version 0.20.3, laut https://docs.sheetjs.com/docs/getting-started/installation/nodejs). npm meldet für `xlsx` Apache-2.0; die Lizenz der CDN-Version 0.20.3 wurde nicht geprüft. Empfehlung für die spätere Stufe: SheetJS vom CDN (mit eingechecktem Tarball) oder exceljs für reines Schreiben; Entscheidung erst bei Bedarf.

## Lizenzpflichten beim Verteilen

(Kurzfassung, keine Rechtsberatung; für die Veröffentlichung einmal juristisch prüfen lassen.)

- **MIT / BSD / Apache-2.0** (fast alle Pakete: React, Vite, @xyflow/react, TanStack, Radix, zustand, Zod, CodeMirror, Octokit, @parcel/watcher, MiniSearch, three, Electron, electron-updater usw.): Copyright-Hinweis und Lizenztext müssen im Produkt auftauchen (Datei „Third-party notices“ / „Über“-Dialog). Apache-2.0 (pdfjs-dist, Playwright nur Testwerkzeug, TypeScript nur Entwicklungswerkzeug, react-aria-components, ggf. SheetJS) verlangt zusätzlich: Lizenztext mitliefern, Änderungen kennzeichnen, vorhandene NOTICE-Dateien weitergeben. Chromium und Node in Electron bringen eigene Lizenzen mit (`LICENSES.chromium.html` liegt im Electron-Paket bei und muss mit ausgeliefert bleiben; Pfad nicht geprüft).
- **EPL-2.0 (elkjs)**: Schwaches Copyleft. Beim Verteilen in Binärform: Lizenztext beilegen und angeben, wo der Quellcode von elkjs erhältlich ist. Eigene Änderungen an elkjs müssten unter EPL-2.0 bereitgestellt werden; die eigene Anwendung, die elkjs nur benutzt oder bündelt, kann unter anderer (auch geschlossener) Lizenz bleiben. npm nennt zusätzlich „OR GPL-3.0-or-later“ als Wahlmöglichkeit; für uns ist EPL-2.0 die passende Wahl.
- **LGPL-2.1 (occt-import-js, enthält OpenCascade, LGPL-2.1 mit OCCT-Ausnahme)**: Lizenztexte mitliefern (liegen in `dist/` bei), Quellcode der Bibliothek auf Anfrage/Link bereitstellen und den Austausch der Bibliothek ermöglichen. Praktisch: WASM-Datei separat im Paket belassen, nicht in einen minimierten Gesamtbundle verschmelzen; keine Klauseln in den Nutzungsbedingungen, die das Reverse-Engineering zur Fehlersuche verbieten. Bei geschlossener Veröffentlichung ist die Beachtung dieser Punkte der Prüfpunkt.
- **GPL-2.0 (Git in dugite) und KiCad (GPL, nicht geprüft)**: als **eigenständige Programme** gestartet (Prozessaufruf), nicht gelinkt. Dann gilt Copyleft nur für das jeweilige Programm: GPL-Text mitliefern und ein Angebot/Link auf den Quellcode (dugite-native liefert Git, MinGit und Git LFS; Git LFS ist MIT-lizenziert, Git Credential Manager MIT – beides nicht eigens geprüft). KiCad nicht mitliefern, nur aufrufen.
- **React Flow Pro**: kein Lizenzbestandteil der freien Bibliothek; die MIT-Bibliothek ist für kommerzielle und geschlossene Nutzung erlaubt. Pro-Beispielcode unterliegt eigenen Bedingungen (nicht geprüft); nicht ungeprüft kopieren.
- **Apple/Microsoft-Signatur**: keine Lizenz, aber Voraussetzung für Auto-Update unter macOS (siehe oben).

## Zusammenpassung der Kombination

Geprüft über Peer-Dependencies aus `npm view`:
- React 19.3.1 ↔ @xyflow/react 13.1.0 (Peer `react >=18`) ✔, @tanstack/react-table 9.3.1 (`>=18`) ✔, react-virtual (`^19` enthalten) ✔, radix-ui 1.9.1 (`^19`) ✔, cmdk 1.1.1 (`^19`) ✔, react-resizable-panels 4.27.5 (`^19`) ✔, zustand 5.1.0 (`>=18`) ✔, Base UI (`^19`) ✔.
- Vite 8.4.4 ↔ @vitejs/plugin-react 6.3.1 (`vite ^8`) ✔, electron-vite 6.0.0 (`^6 || ^7 || ^8`) ✔, vitest 5.1.2 (`^6.4 || ^7 || ^8`) ✔. Node-Anforderung von Vite-Werkzeugen: `^20.19 || >= 22.12`; Entwicklungsrechner mit Node 22.12+ nötig (pdfjs-dist ≥ 22.13).
- Electron 45.8.2 (Node 24.24.0) ↔ Playwright 1.66.1 (Electron ≥ 32, „experimental“) ✔ laut Doku; ↔ @parcel/watcher (Node-API, kein Rebuild nötig) ✔; ↔ electron-builder 26.x/electron-updater 6.x: Verträglichkeit mit Electron 45 nicht gesondert nachgewiesen (beide aktiv, 27.0.0-alpha verfügbar), erster Build entscheidet.
- Nicht geprüft: TypeScript 7 ↔ typescript-eslint/Vitest/dependency-cruiser; fast-check 5 ↔ Vitest 5; Build von dugite für beide Mac-Architekturen; elkjs in Vite-Workern.

## Empfohlene Änderungen am Stack

1. **Electron-Update-Plan**: Mit Electron 45 starten, aber Version 46 (stabil geplant 5.1.2027) einplanen; Electron 43 endet planmäßig am 5.1.2027. Dazu „Electron-Versionssprung alle ~8 Wochen“ in den Wartungsplan aufnehmen.
2. **STEP-Vorschau isolieren**: occt-import-js (LGPL, 12 Monate ohne Release) hinter eine eigene Schnittstelle in einem Worker legen, damit `occt-wasm` oder ein `replicad-opencascadejs`-Build später austauschbar ist. Die Alternativen wurden nur auf Registry-Ebene betrachtet; vor dem Wechsel inhaltlich prüfen.
3. **Hash**: `node:crypto` SHA-256 als Standard; `blake3` (Pause seit 2022) nicht einplanen; bei Bedarf hash-wasm.
4. **XLSX (später)**: SheetJS nicht über npm (`xlsx` 0.18.5 ist veraltet), sondern vom CDN-Tarball oder exceljs; Entscheidung vertagen.
5. **Octokit (nur ESM)** und **@vitejs/plugin-react 6 (nur Vite 8)**: Build von Anfang an auf ESM und Vite 8 ausrichten.
6. **cmdk**: weiter verwenden, aber Palette so kapseln, dass sie durch eine eigene Radix-Dialog-Lösung ersetzbar ist.
7. **Playwright-Electron**: Tests gegen einen Build mit aktiver `nodeCliInspect`-Fuse fahren; Hinweis „experimentell“ ins Testkonzept aufnehmen.
8. **Apple-Developer-Konto** einplanen, falls Auto-Update auf dem Mac gewünscht wird (Signatur und Notarisierung).
9. **TypeScript 7**: Probeprojekt mit dem vollen Werkzeugsatz aufsetzen, bevor es festgeschrieben wird; sonst bei der zuletzt kompatiblen Version bleiben.
