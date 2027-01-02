# Auftrag AP5c Der Speicher folgt keiner Verknüpfung

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/05c-speicher-verknuepfungen` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap05c-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Neu am 02.01.2027 (Entscheidung L-98 der leitenden Sitzung), aus der Prüfung `docs/plan/v0.1b/store-verknuepfungen.md`. Abgeglichen mit AP6a am 02.01.2027 (zusammengeführt als `e5d473d`).

## 1. Ziel

Der Speicher der Anwendung (`packages/store`) liest, schreibt, legt an und löscht nie durch eine symbolische Verknüpfung oder einen Verbindungspunkt (Windows) in einem Projektordner hindurch. Ein Projektordner aus fremder Hand, der solche Verknüpfungen mitbringt, kann die Anwendung damit nicht mehr außerhalb des Projekts lesen oder schreiben lassen. Für Projekte ohne Verknüpfungen ändert sich nichts.

## 2. Was geprüft ist

Ein Prüf-Agent hat am 02.01.2027 jede Stelle des Speichers auf der echten Platte (Linux) nachgestellt (`store-verknuepfungen.md`, Tabelle „Stellen“; lies die Datei ganz). Kurz:

- **Schreiben folgt:** Ist `<name>.next` eine Verknüpfung nach außen, schreibt der Speicher den neuen Inhalt in die fremde Datei oder legt sie neu an (`atomic-write.ts`, `disk.ts`).
- **Ordner folgen:** Ist `.platform`, `.platform/local` oder `.platform/data` eine Verknüpfung auf einen Ordner außerhalb, liest, schreibt und löscht der Speicher dort (Sperre, `state.json`, Einstellungen, Datendateien); fremde Dateien wandern in die Sicherung und in die Diagnosedatei; ein Projekt kann so die Daten eines anderen Projekts des Nutzers überschreiben.
- **Feste Lesepfade folgen:** `local/lock`, `pending.json`, `local/state.json`, `local/<Name>.json`: Der Inhalt einer fremden Datei wird gelesen und kann ins Fenster gelangen; eine Sperre als Verknüpfung ins Leere macht das Projekt dauerhaft „in Benutzung“.
- **Schon sicher:** einzelne Datendateien und `project.json` als Verknüpfung (das Auflisten lässt Verknüpfungen aus; Schreiben ersetzt sie), der Projektordner selbst in der Liste, das Verlegen, das Aufräumen und Entfernen.

Unter Windows gelten die Ordner-Fälle ohne Sonderrecht (Verbindungspunkte); das ist nur am Code gelesen, nicht belegt. Vorbild für die Lösung ist `packages/artifacts/src/node-disk.ts` (AP5a, AP6a): geöffnet wird die Datei selbst, unter Windows mit dem Vergleich von Nummer und Laufwerk.

## 3. Umfang

Enthalten:

1. **Ein Tor in `packages/store/src/node-disk.ts`:** Lesen, Schreiben und Anlegen öffnen nur die Datei selbst, nie das Ziel einer Verknüpfung, auf Linux, macOS und Windows. Eine Datei `<name>.next` wird nie durch eine Verknüpfung geschrieben.
2. **Die Ordner auf dem Weg:** `.platform`, `local`, `data`, der Ordner der Sicherungen und jeder Ordner, in den der Speicher hineingeht, ist ein echter Ordner (kein Verweis, kein Verbindungspunkt). Sonst geschieht dort nichts: kein Lesen, kein Schreiben, kein Löschen.
3. **Was der Nutzer dann sieht:** Ein Projekt, dessen Ordner so nicht in Ordnung sind, lässt sich nicht öffnen und steht in der Liste als eines, das nicht geöffnet werden kann, mit einem benannten Grund. Dafür braucht es voraussichtlich einen neuen Wert in `StoreProblem` (`packages/core/src/ports/project-store.ts`), seinen Weg durch `packages/host` und `packages/protocol` und einen Satz in `packages/texts` nach `docs/design.md`, 15.3 und 17.1. **Bevor du das baust, meldest du der Leitung deinen Vorschlag** (Name des Werts, welche bestehende Anzeige in der Liste er benutzt, der Satz); sie entscheidet und trägt es im Design nach. Gibt es schon einen passenden Grund mit passender Anzeige, nimmst du den und sagst es.
4. **Die Sperre:** Eine Sperre, die eine Verknüpfung ist, gilt nicht als Sperre eines anderen; das Projekt bleibt nicht dauerhaft „in Benutzung“. Die Anwendung folgt ihr nicht und löscht nie ihr Ziel.
5. **Diagnosedatei und Sicherungen:** Was in die Diagnosedatei und in eine Sicherung kommt, stammt nur aus echten Ordnern und gewöhnlichen Dateien des Projekts (`modelFiles` in `apps/desktop/src/service/shell.ts`, `packages/host/src/diagnostics.ts`, `packages/store/src/backups.ts`).
6. **Tests zuerst:** Jede Zeile der Tabelle „Stellen“ der Prüfung, in der „folgt“ steht, wird ein fester Test, der heute scheitert; die Zeilen mit „kein Folgen“ werden Tests, die heute schon bestehen und es festhalten. Sie laufen auf Linux, macOS und Windows; unter Windows mit Verbindungspunkten für Ordner (ohne Sonderrecht) und mit Verknüpfungen auf Dateien (das Recht hat der Rechner bei GitHub). Kein Test entfällt auf einem System still. Die Skripte des Prüf-Agenten liegen unter `/tmp/claude-0/s/217207265439/scratchpad/store-links/notes/`.
7. **Der Satz für die Architektur** (`docs/architecture/06-speicher.md`, Abschnitt 7, „Was der Speicher dem Kern zusagt“): im Bericht, so wie der Code ist. Die Leitung trägt ihn ein.

Nicht enthalten:

- Das Paket `artifacts` (seit AP5a sicher) und die Schale.
- Ein Projekt „reparieren“: Die Anwendung entfernt keine fremde Verknüpfung und fasst ihr Ziel nie an.
- Alles, was ein laufendes Programm im selben Augenblick tauscht, geht über das hinaus, was `artifacts` kann; nenne, was übrig bleibt.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/store/**` | `packages/artifacts/**` (Vorbild), `packages/modules/**`, `packages/ui/**` | `packages/core/src/ports/project-store.ts`: nur der eine neue Wert aus Punkt 3, nach der Freigabe der Leitung |
| `docs/plan/v0.1b/ap05c-bericht.md`, `ap05c-messwerte.md` | `docs/architecture/**`, `docs/design.md`, `tools/**`, `.github/**` | `packages/host/**`, `packages/protocol/**`, `packages/texts/**`, `apps/desktop/src/service/shell.ts`: nur, was die Punkte 3 und 5 verlangen |
| | | `packages/testing/**`: nur Hilfen für Verknüpfungen und Verbindungspunkte im Test; nichts an bestehenden Erwartungen |

Verlangt etwas eine geschützte Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie änderst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/store/src/node-disk.ts`, `disk.ts`, `atomic-write.ts`, `lock.ts`, `project-store.ts`, `projects.ts`, `session.ts`, `backups.ts`, `move.ts` | Der Speicher: atomares Schreiben über `.next` und `pending.json`, die Sperre, die Liste der Projekte, Sicherungen, das Verlegen; seit AP6a `useUsualFolder` (der übliche Ordner gilt wieder). Der Speicher vergibt nirgends einen zweiten Namen für eine Datei | v0.1a, AP5b, AP6a |
| `packages/artifacts/src/node-disk.ts`, `files-index.ts`, `folder-watch.ts`, `moving.ts` und ihre Tests | Wie das Paket für Arbeitsdateien Verknüpfungen ablehnt: an der geöffneten Datei selbst geprüft, unter Windows mit Nummer und Laufwerk; Tests, die ohne den Schutz scheitern. Seit AP6a prüft es am Mac unmittelbar vor einem Umbenennen, dass am Platz noch die eigene Datei liegt (gewöhnliche Datei, Dateinummer und Laufwerk), und lehnt sonst ab, auch bei einem Ordner oder einer Verknüpfung | AP5a, AP6a |
| `packages/texts/src/errors.ts`, `projects-place.ts`, `refusals.test.ts`; `docs/design.md`, 15.3, 17.1 und 17.6 | Die Form der Sätze: eine Ablehnung heißt „Can’t ‹Aktion›: ‹Grund›.“, dann, was der Nutzer tun kann; höchstens zwei Sätze; „disk“, nie „drive“. In der Liste der Projekte steht „Can’t open“ und der Grund als eigener Satz (15.3, Zeile „Projekt nicht zu öffnen“). Der Test hält die Form fest | v0.1a, AP6a |
| `packages/testing/src/temporary-folder.ts`, `files-on-disk.ts`, `systems.ts` | Echte Ordner im Test, je System | v0.1a, AP5a |
| `apps/desktop/e2e/store-speed.test.ts` und die Messtests des Speichers | Die Zeitgrenzen für das Schreiben (`05-teststrategie.md`, Abschnitt 6) | v0.1a, AP1 |

Aus den Paketen davor (Stand 02.01.2027):

- **Drei Systeme.** Du hast nur Linux. Melde der Leitung deinen ersten hochgeladenen Zwischenstand, sobald die Tests auf Linux stehen; sie legt den Pull Request an, und jeder weitere Upload läuft auf Linux, Mac und Windows (rund 35 Minuten). Windows verhält sich hier anders als Linux: Das Öffnen verweigert dort keine Verknüpfung, Ordner lassen sich über Verbindungspunkte ohne Sonderrecht umleiten, eine offene Datei lässt sich nicht umbenennen. Was AP5a dazu gelernt hat, steht in `docs/plan/v0.1b/ap05a-leitung.md` und `ap05a-pruefung.md`.
- **Erst messen, dann beheben.** Verhält sich ein System bei GitHub anders als Linux, schreibst du zuerst einen kleinen Messtest, der nichts behauptet und nur ins Protokoll schreibt, was dort geschieht (eine Zeile je Fall), und liest die Zeilen, bevor du etwas änderst. So hat AP6a in zwei Läufen einen Fehler am Mac gefunden, dessen erste Erklärung falsch war. Eine Ursache nennst du erst, wenn du sie nachgestellt hast; sonst schreibst du „vermutet“. Ein Messtest kommt am Ende aus dem Zweig, sein Skript und seine Zeilen in einen Ordner `docs/plan/v0.1b/ap05c-messwerte/` (Dateien auf `.txt`, weil `.gitignore` `*.log` auslässt).
- **Spätestens alle 45 Minuten hochladen,** auch wenn der Bericht noch nicht fertig ist: dann den Code zuerst, den Bericht als eigenen Upload danach.
- **Vor jedem Upload `pnpm check`.** Läuft bei GitHub gerade ein Lauf, dessen Ergebnis du brauchst, wartest du sein Ende ab: Ein neuer Upload bricht ihn ab. Ergebnisse liest du selbst mit `gh api` (nur lesen).
- **Nichts wird langsamer als erlaubt:** Der zusätzliche Blick auf jede Datei kostet Zeit. Die Messtests des Speichers halten ihre Grenzen; nenne die Werte vorher und nachher je System aus den Läufen bei GitHub. Keine Grenze wird geändert.
- **Bestehende Tests des Speichers bestehen unverändert.** Musst du einen ändern, hältst du an und meldest es.
- Volle Läufe (`pnpm test`, `pnpm test:app`) im Hintergrund und mit genug Zeit. Bei langen eigenen Läufen höchstens zwei Prozesse zugleich. Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap05c/`. Alles, worauf sich eine Zahl des Berichts stützt, liegt am Ende als Datei im Zweig. Jede Uhrzeit aus `date -u`.

## 6. Abnahmepunkte

1. Jede Stelle aus der Prüfung, an der der Speicher einer Verknüpfung folgte, folgt ihr nicht mehr; je Stelle ein Test, der vorher scheiterte, auf Linux, macOS und Windows.
2. Ein Projekt mit einem umgeleiteten Ordner (`.platform`, `local`, `data`) wird nicht geöffnet, nichts außerhalb wird gelesen, geschrieben oder gelöscht, und der Nutzer erfährt den Grund.
3. In die Diagnosedatei und in eine Sicherung gelangt nichts von außerhalb des Projekts.
4. Für Projekte ohne Verknüpfungen ist alles wie vorher: die bestehenden Tests bestehen unverändert, die Zeitgrenzen des Speichers sind gehalten.
5. `pnpm check` und `pnpm test` sind sauber; der Test der ganzen Anwendung besteht auf drei Systemen.

Am Ende fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht. Gegenproben: Nimm jede neue Schutzstelle einzeln weg und zeige, dass ein Test scheitert.

## 7. Erlaubte neue Abhängigkeiten

Keine.

## 8. Wann du anhältst und meldest

- Vor Punkt 3 (der neue Grund und sein Satz): immer, mit Vorschlag.
- Ein bestehender Test des Speichers müsste sich ändern, oder eine Zeitgrenze wird gerissen.
- Der Schutz lässt sich auf einem der drei Systeme nicht bauen, ohne dass ein Projekt ohne Verknüpfungen etwas davon merkt.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine geschützte Datei.

## 9. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
