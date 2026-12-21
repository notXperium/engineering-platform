# Auftrag AP1 Fundament

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/01-fundament` |
| Basis | Zweig `stufe-v0.1a`. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap01-bericht.md` in deinem Zweig |
| Runde | 2 (Korrekturen nach der Prüfung, siehe die Abschnitte „Korrektur, Runde 1“ und „Korrektur, Runde 2“ am Ende) |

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

## Korrektur, Runde 1

Stand: 21.12.2026, nach dem Prüfbericht `docs/plan/v0.1a/ap01-pruefung.md` (Urteil „nicht bestanden“, fünf Befunde der Stufe „muss“) und der Stichprobe der leitenden Sitzung. Die Architektur ist eingehalten, alle zehn Abnahmepunkte sind belegt (4, 6 und 8 hat die Leitung selbst ausgelöst und gesehen: `docs/STATUS.md`, „Proben der Leitung zu AP1“). Es geht in dieser Runde um Lücken in den Schutzregeln. Sie werden jetzt geschlossen, weil alle späteren Pakete sich auf sie verlassen und weil ihre Dateien auf der Schutzliste stehen.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Dort haben sich nur Dokumente geändert: `CLAUDE.md`, Abschnitt 5; `04-code-aufbau.md`, Abschnitte 2, 3 und 9; `07-pakete.md`; dieser Auftrag; der Prüfbericht. Lies den Prüfbericht ganz und in `04-code-aufbau.md`, Abschnitt 3, den neuen Teil „Wie die Tabelle zu lesen ist“ und die neue Zeile für den Code des Fensters.

**Regeln für diese Runde:**

- Jede Behebung beginnt mit einem Test oder einem Beispiel unter `tools/checks/fixtures/`, das die Lücke zeigt und vor der Behebung scheitert (`CLAUDE.md`, Abschnitt 4).
- Je Befund die kleinste Änderung, die ihn schließt. Keine neuen Schichten, keine neuen Abhängigkeiten.
- Nichts wird gelockert. Kein bestehender Test wird geändert, außer er ist nachweislich falsch; dann steht im Bericht, warum.
- Die Nummern unten sind die Nummern der Befunde im Prüfbericht.

### Muss

| Befund | Verlangt |
| --- | --- |
| 1 (mit 9) | Das Verbot abgeschalteter Tests gilt überall, wo Tests stehen können, auch in gemeinsamen Testreihen unter `packages/testing/src/`. Dazu eine Sperre beim Ausführen, die keine Schreibweise umgehen kann: `pnpm test` und `pnpm test:app` scheitern, wenn Vitest auch nur einen Test als übersprungen oder als „todo“ meldet. Ein Wächter-Test belegt beides, auch die Schreibweisen aus Befund 9 (umbenannter Import, `it('name')` ohne Funktion) |
| 2 | Keine Quelldatei bleibt ungeprüft. Entweder ESLint liest auch `.mts` und `.cts` (und jede weitere Endung, die in einer tsconfig vorkommen kann), oder solche Dateien sind verboten und `pnpm check` scheitert an ihnen. Nimm den Weg mit weniger Code |
| 3 | Einstellungen für ESLint in einer Datei werden in jeder Schreibweise erkannt, auch über mehrere Zeilen. Erlaubt bleibt nur `eslint-disable-next-line <Regel> -- <Grund>` (und die Form für eine Zeile), wie bisher |
| 4 | Jede Testdatei, die geprüft wird, wird auch ausgeführt. Die Einstellungen von Vitest (beide) und `tsconfig/test.json` erfassen dieselben Dateien. Ein Wächter-Test belegt: Jede Datei `*.test.ts` und `*.test.tsx` im Repository, außer den absichtlich kaputten Beispielen, gehört zu genau einem der Läufe, die `pnpm test` oder `pnpm test:app` startet |
| 5 | Das Lesen der Dateiliste in `tools/dev/protected-files.ts` hat einen Test: eine geschützte Datei auf der zweiten Seite, eine umbenannte Datei mit geschütztem altem Namen. Die Gegenprobe des Prüf-Agenten (ohne `--paginate`, ohne `previous_filename`) muss danach scheitern |

### Sollte, von der Leitung entschieden: wird behoben

| Befund | Verlangt |
| --- | --- |
| 6 | `host` kann `store` einbinden, ohne dass die Typprüfung scheitert. `host` selbst bleibt ohne `node:*` (Festlegung der Leitung, `04-code-aufbau.md`, Abschnitt 3); das hält ein Beispiel fest (Befund 14, erster Teil) |
| 7 | Ein relativer Import, der das eigene Paket verlässt, scheitert in `pnpm check`. Fremde Pakete werden nur über ihren Namen und ihre `exports` eingebunden |
| 8 | Regel für den Code des Fensters in `apps/desktop/src/renderer`, nach der neuen Zeile der Tabelle: erlaubt sind `ui`, `texts`, `protocol`, `core/model`, `extension-api`, die Einstiege `model` und `ui` der Module und die eigenen Dateien unter `apps/desktop/src/renderer` und `apps/desktop/src/shared`; alles andere scheitert, insbesondere `core/engine`, `host`, `store`, `vcs`, `artifacts`, die Einstiege `engine` und `host` der Module, `node:*`, Electron. Für `testing`: keine beliebigen npm-Bibliotheken mehr, nur `core`, `protocol`, `store`, `node:*`, das Testwerkzeug und das Vergleichsschema (siehe „Zusätzlich“ unten) |
| 10 | Uhr und Zufall im Kern werden auch über `globalThis` (und gleichwertige Namen) gemeldet |
| 11 | Text in einer Komponente wird auch als `{'…'}` und als Zeichenkette in Backticks gemeldet |
| 12 | „Test build“: Bricht ein neuer Lauf den laufenden ab, räumt der abgebrochene Lauf seinen eigenen Entwurf weg. Scheitert das Auflisten der Entwürfe, scheitert der Auftrag (`pipefail`). `tools/checks/workflows.test.ts` hält beides fest |
| 14 | Beispiel für „`host` ohne `node:*`“ in den Wächter-Tests. Für „`protocol` ohne Zod“ noch keines: Das entscheidet der Nutzer vor AP6a |
| 15 | Auf die Schutzliste kommen: `tools/handmodell-check/`, `apps/desktop/scripts/`, jede Datei `CLAUDE.md` (auch in Unterordnern), `.mcp.json`. Die Skripte in `apps/desktop/package.json` nicht |
| 16 | Das Programm heißt auf dem Mac `Platform.app`, mit dem Namen aus `packages/texts`. `packaged-app.ts` findet es unter genau diesem Namen. Der Ablauf „Test build“ prüft den Namen im Archiv, so dass ein falscher Name den Bau scheitern lässt. Auf Windows ändert sich nichts, außer es ist für die Behebung nötig; nenne im Bericht, wie Programm, Installationsordner und Ordner der Nutzerdaten auf Mac und Windows jetzt heißen |
| 17 | `tools/dev/ci-cost` rechnet auch bei mehr als 1.000 Läufen im Monat richtig, oder es scheitert mit einer klaren Meldung. Still zu wenig rechnen darf es nicht |
| 19 | Jede npm-Bibliothek, die in der ausgelieferten Anwendung landet, steht in der Lizenzliste, auch eine, die `apps/desktop` später selbst einbindet. Eine Prüfung verhindert die stille Lücke (zum Beispiel: Code unter `apps/desktop/src` bindet nur Pakete aus `dependencies` ein, und die Liste nimmt sie auf). Electron selbst bleibt wie bisher |

### Wird nicht behoben

| Befund | Grund |
| --- | --- |
| 13 | Die Herkunftsprüfung des Absenders ist eine zweite Sperre hinter Inhaltsrichtlinie, Navigationssperre und fehlendem zweitem Fenster, die alle getestet sind. Ein Test bräuchte eine fremde Seite im Fenster, die genau diese Sperren verhindern. Angenommen, wie es ist |
| 18 | `tools/checks/` ist von der Leitung nachträglich gebilligt und steht jetzt in `04-code-aufbau.md`, Abschnitt 2 |

### Zusätzlich, von der Leitung

- **Vergleichsschema für AP2.** Der Plan (AP2) sieht vor: `packages/testing` reicht das Vergleichsschema aus `tools/handmodell-check/src/schema.ts` weiter; Tests binden es nur über `testing` ein, Produktcode nie. Richte die Importregeln so ein, dass genau das geht und nichts sonst: `packages/testing/src` darf `schema.ts` aus `tools/handmodell-check` einbinden; jeder andere Import aus `tools/` in `packages/` oder `apps/` scheitert. In `tools/handmodell-check/package.json` darfst du dafür ergänzen, was nötig ist (etwa `exports`); `tools/handmodell-check/src/**` änderst du nicht. Belege mit einem Beispiel, dass eine Datei in `packages/testing/src`, die `schema.ts` einbindet, `pnpm check` besteht, die Typprüfung eingeschlossen. Scheitert die Typprüfung an `schema.ts` selbst, behebe das nicht, sondern melde es mit der Ausgabe. Das Weiterreichen selbst baut AP2.
- **Bericht.** Ergänze `ap01-bericht.md`: Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund (Befund, was geändert, welcher Test oder welches Beispiel es jetzt belegt); die Zahlen in Abschnitt 3 neu; in Abschnitt 6, was die Leitung in `04-code-aufbau.md` noch nachtragen muss.
- **Läufe.** Der Pull Request trägt `regeln` und `voll`; jedes Hochladen startet Linux, Mac und Windows. Fertig bist du, wenn der volle Lauf auf deinem letzten Commit grün ist und dein Zweig `origin/stufe-v0.1a` enthält. Die Testversion baut danach die Leitung und prüft dabei die Befunde 12 und 16.
- **Wenn etwas nicht geht:** Lässt sich ein Punkt nicht mit einer kleinen Änderung schließen, baue ihn nicht groß, sondern beschreibe im Bericht, was im Weg steht. Das gilt vor allem für die Befunde 6, 8 und 19.

## Korrektur, Runde 2

Stand: 21.12.2026, nach dem Nachtrag zum Prüfbericht (`docs/plan/v0.1a/ap01-pruefung.md`, zweiter Teil). Alle Befunde der ersten Prüfung sind zu, bis auf einen. Die Befunde 12 und 16 hat die Leitung im echten Lauf gesehen (`docs/STATUS.md`, „Testversion nach der Korrektur“). Diese Runde ist klein.

**Zuerst:** `origin/stufe-v0.1a` in deinen Zweig zusammenführen (nur Dokumente). Dann den Nachtrag lesen, Abschnitt 3 („Neue Befunde“).

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| A (mit G) | muss | `tools/checks/lint.ts` prüft die Anweisung selbst, nicht den Rest der Zeile. Erlaubt ist genau: ein Kommentar, dessen Inhalt mit `eslint-disable-next-line` oder `eslint-disable-line` beginnt, danach mindestens ein Regelname, danach ` -- ` und ein Grund. Alles andere, was ESLint als Einstellung in einer Datei liest, scheitert. Die drei Proben des Prüf-Agenten stehen als Beispiele unter `tools/checks/fixtures/violations/` und scheitern. Ein gewöhnlicher Kommentar, der nur mit dem Wort „eslint“ beginnt (Befund G), ist keine Einstellung und besteht; auch dafür ein Beispiel unter `fixtures/allowed/` |
| B | sollte, wird behoben | `only-testing-uses-tools` meint nur den Ordner `tools/` im Wurzelordner. Ein Ordner `tools` innerhalb eines Pakets ist erlaubt; Beispiel dazu |
| F | sollte, wird behoben (nur der Bericht) | Der Bericht nennt keine begründete Ausnahme für `.skip` mehr. Schreibe stattdessen in Abschnitt 9, was gilt: Es gibt keine Ausnahme; ein Test, der nur auf einem System gilt, wird dort angemeldet, wo er gilt, und nirgends übersprungen. Den Weg dafür legt die Leitung mit dem Auftrag für AP5 fest |

Nicht behoben, von der Leitung entschieden:

| Befund | Grund |
| --- | --- |
| C | Die Architektur verlangt von `host` keine Reinheit wie vom Fachkern, sondern nur: kein `node:*`. Das erzwingt die Importregel. Die Liste verbotener Namen in `host` ist eine Hilfe und bleibt, wie sie ist; ob `host` Zeit, Zufall und Netz nur über Zugänge von außen nutzt, prüft der Prüf-Agent von AP6b |
| D | `--reporter` auf der Befehlszeile ist Absicht, kein Versehen. Die Läufe bei GitHub starten `pnpm test` und `pnpm test:app`; `package.json` im Wurzelordner und beide Einstellungen von Vitest stehen auf der Schutzliste, und eine Änderung am Skript in `apps/desktop/package.json` steht im Vergleich, den der Prüf-Agent liest |
| E | Reste mit abnehmendem Nutzen. Texte in Komponenten und Zufall im Kern prüft außerdem jeder Prüf-Agent am Code |

Fertig bist du wie in Runde 1: `pnpm check` und `pnpm test` sauber, voller Lauf auf deinem letzten Commit grün auf Linux, Mac und Windows, der Zweig enthält `origin/stufe-v0.1a`, der Bericht hat einen Abschnitt „Runde 2“. Ändere in dieser Runde nichts, was nicht in der Tabelle steht.
