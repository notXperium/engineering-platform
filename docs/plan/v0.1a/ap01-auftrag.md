# Auftrag AP1 Fundament

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/01-fundament` |
| Basis | Zweig `stufe-v0.1a`. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap01-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Ein leeres, aber vollständiges Gerüst, auf dem alle anderen Arbeitspakete aufbauen: der Workspace mit allen Paketen als Hüllen, `pnpm check` und `pnpm test` mit den Importgrenzen und den Verboten, eine Electron-Schale, deren Fenster das Ergebnis von `app.info` über den echten Nachrichtenkanal zeigt, die automatischen Läufe bei GitHub und der Bau der Testversion für Mac und Windows. Fachlogik entsteht hier noch keine.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP1 (Inhalt und Abnahmepunkte 1 bis 10), dazu Abschnitt 4 zur Einordnung
3. `docs/architecture/04-code-aufbau.md`, ganz: Pakete, Importgrenzen (Abschnitt 3), Prozesse und Sicherheitseinstellungen des Fensters (Abschnitt 4), Regeln für den Code (Abschnitt 7), Werkzeuge (Abschnitt 9)
4. `docs/architecture/05-teststrategie.md`, Abschnitte 2, 7 und 8: Testarten, wo die Tests laufen und was sie kosten, Regeln (Regel 8 zu `await fc.assert`)
5. `docs/testversionen.md`, Teil „Für die Sitzungen, die bauen“, und `docs/spikes/04-testversion-probelauf.md`: Einstellungen, Ablauf bei GitHub, Stolpersteine
6. `docs/architecture/07-pakete.md`, Abschnitte 2, 3, 6 und 7: Versionen, Hinweise (vor allem 1, 2, 6, 10, 12), Lizenzpflichten
7. `docs/architecture/02-befehle.md`, Abschnitt 8: nur „Transport“, „Nachrichten“ und der Aufruf `app.info`
8. `docs/arbeitsweise/README.md`, Abschnitt 6 („Was bei GitHub nur die Leitung tut“), Abschnitte 7.6, 7.7 und 8.1
9. `tools/dev/git-remote.sh`, `tools/dev/guards.test.sh`, `.claude/settings.json`, `.claude/hooks/`: nur lesen

Bei Bedarf:

- `docs/architecture/03-module.md`, Abschnitte 1 bis 4: welche Einstiege ein Modul hat (`model`, `engine`, `ui`)
- `docs/design.md`, Abschnitt 2.1: kleinste Fenstergröße und Größe beim ersten Start
- `docs/spikes/code/testbuild/`: der Ablauf und die Einstellungen des Probelaufs. Das ist Versuchscode: daraus lernen, neu bauen, nicht kopieren
- `tools/handmodell-check/`: das Prüfwerkzeug für das Beispielprojekt, das du in den Workspace aufnimmst

## 3. Umfang

Enthalten: der Inhalt von AP1 im Plan, wörtlich. Dazu:

- **Nachrichtenkanal für `app.info`.** Lege in `packages/protocol` nur die Hülle der Nachrichten (Anfrage, Antwort, Ereignis, Protokollversion) und den Aufruf `app.info` an, in `packages/host` nur die Antwort darauf. Alle anderen Nachrichten und der Dienst gehören AP6.
- **Fenster.** Ein gewöhnliches Fenster mit den Sicherheitseinstellungen aus `04-code-aufbau.md`, Abschnitt 4. Kleinste Größe und Größe beim ersten Start nach `docs/design.md`, Abschnitt 2.1, an einer Stelle als benannte Konstante. Titelleiste, Menü und Aussehen gehören AP7.
- **Texte.** Auch die wenigen Texte dieses Fensters stehen in `packages/texts`. Der Name der Anwendung steht an genau einer Stelle im Code (`CLAUDE.md`, Abschnitt 6).
- **Schrift und Symbolsatz in der Lizenzliste.** Nimm `@ibm/plex-sans`, `@ibm/plex-mono` und `@carbon/icons` in den Versionen aus `07-pakete.md` als Abhängigkeiten von `packages/ui` auf, damit die Liste der Lizenzen sie enthält. Benutzt werden sie erst ab AP7. Beim Installieren gilt `IBM_TELEMETRY_DISABLED=true` (`07-pakete.md`, Abschnitt 7.1); richte das so ein, dass es auf dem Rechner der Sitzung und bei GitHub von selbst gilt.
- **Version von pnpm.** Sie steht in `packageManager`. Auf dem Rechner der Sitzung ist pnpm 10.28.0 vorinstalliert; `07-pakete.md` nennt 12.30.1. Sorge dafür, dass `pnpm install` dort und bei GitHub mit der festgelegten Version läuft, und nenne den Weg im Bericht.
- **Öffentliches Repository.** Das Repository ist zurzeit öffentlich (Entscheidung Nr. 72). Für die Abläufe heißt das: Auslöser `pull_request`, nie `pull_request_target`; je Auftrag nur die Rechte, die er braucht (`contents: write` nur im Bau der Testversion); keine eigenen Geheimnisse; Aktionen fremder Anbieter nur, wo es ohne sie nicht geht, und dann auf einen festen Commit gesetzt.
- **`tools/dev/ci-cost`.** Rechnet mit den Preisen aus `05-teststrategie.md`, Abschnitt 7, Regel 3. Ist das Repository öffentlich, nennt es die Summe „zu den Preisen eines privaten Repositorys“ und dazu, dass tatsächlich nichts berechnet wird. Es liest nur (REST-Schnittstelle über `gh api`).

Nicht enthalten, auch wenn es naheliegt:

- AP2 bis AP5: Inhalt von `core`, `store`, `extension-api` und der Module. Du legst nur die Hüllen mit ihren Einstiegen an
- AP6: die übrigen Nachrichten, Sitzungen, der Dienst
- AP7: Design-Tokens im Code, Fensteraufbau, Menü, eigene Titelleiste, Schrift und Symbole einbinden
- AP12: der Abnahme-Test der ganzen Anwendung und die Messung der Zeitgrenzen. Du baust nur, was die Abnahmepunkte 3 und 10 brauchen: Die gebaute Anwendung startet und zeigt `app.info`

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/**`, `apps/desktop/**` | `docs/**` außer deinem Bericht | `.gitignore`: nur Zeilen hinzufügen; `.claude/worktrees/` bleibt darin |
| Dateien im Wurzelordner für Workspace und Werkzeuge: `package.json`, `pnpm-workspace.yaml`, das Lockfile, `.npmrc`, die Einstellungen für TypeScript, ESLint, Prettier und dependency-cruiser | `CLAUDE.md`, `.claude/**` | `tools/handmodell-check/package.json`: nur, was die Aufnahme in den Workspace verlangt |
| `.github/workflows/**` (dieser Auftrag nennt den Ordner ausdrücklich) | `tools/dev/git-remote.sh`, `tools/dev/guards.test.sh` | |
| `tools/dev/ci-cost` samt Test, weitere kleine Skripte unter `tools/dev/` | `tools/handmodell-check/src/**` | |
| `docs/plan/v0.1a/ap01-bericht.md` | `docs/spikes/code/**`, `docs/design/**` | |

## 5. Was schon da ist

| Was | Was es bietet |
| --- | --- |
| `tools/dev/git-remote.sh` | Hochladen und Holen, immer nur ein Vorgang zugleich. Du nimmst es von Anfang an |
| `tools/dev/guards.test.sh` | Test der Schutzvorrichtungen. Du hängst seinen Aufruf an `pnpm test` |
| `tools/handmodell-check/` | Schema als Code, Prüfung des Beispielprojekts, Selbsttest. Die Befehle aus `CLAUDE.md`, Abschnitt 5, laufen nach der Aufnahme in den Workspace weiter |
| `docs/spikes/code/testbuild/` | Ablauf und Einstellungen des Probelaufs der Testversion |
| Bei GitHub | Die Etiketten `voll` und `regeln` sind angelegt. Der Zweig `stufe-v0.1a` ist das Ziel der Pull Requests |

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP1, Punkte 1 bis 10. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Pull Request und Etiketten.** Die Leitung legt den Pull Request an, sobald dein Zweig das erste Mal hochgeladen ist, und setzt das Etikett `regeln`, weil dein Paket Prüfregeln und `.github/` anlegt. Lade deshalb früh hoch, zuerst nur mit dem Bericht. Ab dann startet jedes weitere Hochladen den Lauf auf Linux, sobald deine Abläufe im Zweig liegen. Das Etikett `voll` setzt die Leitung, sobald sie den ersten grünen Linux-Lauf sieht; danach laufen Mac und Windows bei jedem Hochladen mit. Du musst dafür nicht anhalten.
- **Ergebnisse der Läufe** liest du selbst, nur lesend, über `gh api` (`repos/notXperium/engineering-platform/actions/runs` mit `branch=`, dazu die Aufträge und ihre Protokolle). Du startest keinen Lauf von Hand und setzt kein Etikett. Auf einen Lauf wartest du mit einem Befehl, der endet, wenn der Lauf fertig ist, nicht in einer engen Schleife.
- **Punkte 1 und 3:** Linux `ubuntu-24.04`, Mac `macos-15` (Apple-Chip), Windows `windows-2025`. Der Start der gebauten Anwendung auf Mac und Windows gehört in den vollen Lauf, mit einem Selbsttest wie in `docs/testversionen.md` beschrieben.
- **Punkte 2 und 7:** Die absichtlichen Verstöße liegen so, dass `pnpm check` selbst sauber bleibt und ein Test in `pnpm test` belegt, dass die Prüfung an ihnen scheitert. Nimm für die Verbote zuerst, was ESLint und `typescript-eslint` mitbringen, oder ein kleines eigenes Skript.
- **Punkt 4:** Die Testversion baut die Leitung, indem sie deinen Zweig in den Zweig `testversion` hochlädt. Melde, wann das sinnvoll ist. Der Lauf legt den Release-Entwurf an und räumt ältere Entwürfe auf.
- **Punkte 6 und 8:** Die Probe-Pull-Requests macht die Leitung. Beschreibe im Bericht genau, was sie dafür tun muss und woran sie das richtige Ergebnis erkennt (Name des Ablaufs und des Auftrags, erwarteter Ausgang). Für Punkt 8: Welche Pfade zur Schutzliste gehören, steht im Bericht als Liste.
- **Punkt 10:** Den Befehl nennst du im Bericht unter „Für die Nachbarn“, dazu den Pfad des Bildschirmfotos. Sieh dir das Bild selbst an.
- **TypeScript 7** (`07-pakete.md`, Hinweis 1): ausprobieren, Ergebnis mit Ausgabe in den Bericht. Läuft es nicht mit allen Werkzeugen, nimm die letzte verträgliche Version; das ist kein Grund anzuhalten.
- **Im Bericht außerdem:** die Node-Version für Entwicklung und Läufe; die Dauer von `pnpm check` und `pnpm test` auf dem Rechner der Sitzung; die Dauer je Auftrag der Läufe bei GitHub.

## 7. Festlegungen seit dem Plan

- Electron in Version 45.8.2 (`docs/STATUS.md`, Entscheidung L-2).
- Das Repository ist öffentlich; die Läufe kosten zurzeit nichts. Zeitgrenzen und alle Regeln zum Sparen gelten trotzdem (`docs/STATUS.md`, Entscheidung L-3).

## 8. Erlaubte neue Abhängigkeiten

Aus `docs/architecture/07-pakete.md`, Abschnitt 2, in den dort genannten Versionen oder einer neueren Fehlerbehebung derselben Hauptversion: `typescript` (siehe oben), `electron`, `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `electron-vite`, `electron-builder`, `zod`, `vitest`, `fast-check`, `playwright`, `eslint`, `typescript-eslint`, `prettier`, `dependency-cruiser`, `@ibm/plex-sans`, `@ibm/plex-mono`, `@carbon/icons`. Dazu die Typ-Pakete `@types/…` zu diesen Paketen und zu Node.

Verlangt eines dieser Pakete ein weiteres als Gegenstück (peer dependency), darfst du es aufnehmen und nennst es im Bericht mit Version, Lizenz und Datum der letzten Veröffentlichung. Jedes andere Paket: zuerst als Vorschlag in den Bericht und melden, nicht aufnehmen.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine Abhängigkeit außerhalb von Abschnitt 8.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Ein Lauf bei GitHub scheitert aus einem Grund, den du im Zweig nicht beheben kannst (Rechte, Einstellungen des Repositorys, Etiketten).
- Du bräuchtest ein Geheimnis oder Zugangsdaten.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
