# Prüfung AP6b Dienst

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `aca99d312906c5d17`, 361.125 Tokens, 31,3 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap06b-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `663e794` (Code zuletzt `bd26b77`) im Zweig `ap/v0.1a/06b-dienst` |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `4faa3a8` |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-aca99d312906c5d17` (am Ende sauber, `git status` leer) |
| Rohdaten | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap06b/` |

## 1. Urteil

**Bestanden mit Auflagen.** Der Dienst hält die Architektur ein, alle Abnahmepunkte sind belegt, und 37 von 41 Gegenproben fielen auf. Vor dem Zusammenführen fehlen zwei kleine Dinge: ein Test, der die 250 ms wirklich festhält, und die Übereinstimmung von Regel 7 in `02-befehle.md` mit dem Code.

## 2. Abnahmepunkte

Selbst ausgeführt auf `663e794`: `pnpm check` 8 Schritte ok; `pnpm test` 94 Dateien, 3.628 Tests, 24 bestanden, „gueltig“, 52 passed; `pnpm app:build` ok; `pnpm app:self-test` `SELF-TEST-OK`; `pnpm test:app` 2 Dateien, 13 Tests. Das deckt sich mit dem Bericht.

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `service-contract.ts` › `shows it byte for byte, also after it was closed and opened again` | läuft gegen alle drei Dienste |
| 2 | erfüllt | `service-contract.ts` › `gives a copy that equals a new snapshot…` | 20 Folgen bis 25 Schritte; stark genug (M5 fiel auf) |
| 3 | erfüllt | `protocol-client.ts`, `#expectNext`, in jedem Test | auch für `session.reloaded` (M5b fiel auf) |
| 4 | erfüllt | Gruppe `the search`; `search.test.ts` | Kürzel, Titel, Beschreibung; ausgeblendete Module fehlen; 5 bis 16 ms im großen Projekt |
| 5 | erfüllt | `apps/desktop/e2e/service.test.ts`, 3 Tests | echter Kanal über die Brücke der gebauten Anwendung; hier und im Lauf 50984497376 auf allen drei Systemen grün |
| 6 | erfüllt | `pnpm check`, Schritt `imports` | Gegenprobe mit `node:os` scheitert. Siehe aber Befund 6 |
| 7 | erfüllt | `external-changes.test.ts` | M3 bis M3f fielen alle auf |
| 8 | erfüllt | `service-contract.ts` › `go back to a backup…` | die Kopie davor macht der Speicher (AP5) |
| 9 | erfüllt | `projects.test.ts`, Gruppe `a project that is removed` | M11, M11b fielen auf |
| B10 | erfüllt, mit Abweichungen | `service-contract.test.ts`: 195 Tests = 3 × 55 + 30 | Abweichungen in Befund 4 |
| B11 | erfüllt | `store-errors.test.ts`, 16 Kennungen, über `structuredClone` | 5 von 6 Gegenproben fielen auf, Befund 9 |
| B12 | erfüllt, Test lückenhaft | `saving.test.ts` | Befund 1 und 5 |
| B13 | erfüllt | `set-aside-lines.test.ts` | auch mit anderem Startwert (99) und 80 Folgen je Probe grün |
| B14 | erfüllt | `diagnostics.test.ts`, `shell.test.ts`, `log-file.test.ts`, e2e | M8 bis M8f fielen alle auf |
| B15 | erfüllt | `repeatable.test.ts` (M12 fiel auf) | Befund 6 |
| B16 | erfüllt mit der gemeldeten Ausnahme | `measure.test.ts`, nur gedruckt | Abschnitt 7 |
| Umfang 13 | erfüllt | `saving.test.ts`, `end-of-work.test.ts` | Scheitern beim Beenden nur mit nachgestellter Anwendung |

## 3. Gegenproben

41 einzelne Änderungen, jede zurückgenommen. Liste und Ausgaben: `mutate.py`, `mut-run2.log`, `mut-results-*.json`, `check-mut.log`.

| Abnahmepunkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| B11 | `problem`, `backupProblem`, `session.saveFailed` ungefiltert; `system` und Meldung der Ursache im Protokoll (M1 bis M1e) | alle 5 scheitern in `store-errors.test.ts` |
| B11 | `publicText` reicht die ganze `message` durch (M1f) | **kein Test scheitert** |
| B12 | `SAVE_AFTER_MS` von 250 auf 5000 (M2c) | **kein Test scheitert**, 310 Tests grün |
| B12 | Schritte während eines Schreibens verworfen; kein neuer Versuch; Schließen ohne Schreiben; Beenden ohne ersten Durchgang (M2, M2b, M2d, M2e) | alle scheitern in `saving.test.ts` |
| 7 | `skipped` nicht gemeldet; umgekehrte Reihenfolge; keine Prüfung beim Nach-vorn-Kommen; Undo bleibt; gescheitertes Schreiben nicht gemerkt; Undo-Schritte nicht übernommen | alle 6 scheitern |
| B13 | kein Zurücklesen; nur einmal lesen; Zeilennummern alt (M4, M4b, M4c) | alle scheitern |
| B13 mit 7 | Neuladen nach Änderung von außen ohne Zurücklesen (M4d) | **kein Test scheitert** |
| 2, 3 | Verknüpfungen fehlen in `session.changed`; Revision steigt beim Neuladen nicht | scheitern |
| Regel 8 | Absturz wird nicht beantwortet (M6) | scheitert |
| Texte | Schlüssel ohne Text; Text entfernt; Angabe `version` fehlt (M7 bis M7c) | alle scheitern |
| B14, 4, 8, 9 | 11 Änderungen an Diagnose, Protokolldatei, Suche, Zeigen, Papierkorb | alle scheitern |
| B15 | `Date.now()`, `Math.random()` und `node:os` in `journal.ts`, dann `pnpm check` | `imports` scheitert; **`lint` bleibt grün** |
| Geschützte Datei | `shippedPackages` lässt `picomatch` weg | `licences.test.ts` scheitert, der Test greift noch |

## 4. Befunde

Pfade unter `/home/user/engineering-platform/.claude/worktrees/agent-aca99d312906c5d17/`.

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/host/src/project-session.ts:47`; `packages/host/src/saving.test.ts:48` | Kein Test hält die 250 ms aus `06-speicher.md`, Abschnitt 3, fest. Alle Tests rechnen mit der Konstanten selbst. Abhilfe: ein Test mit der Zahl 250 | M2c: 5000 ms, alles grün |
| 2 | muss | `packages/host/src/host.ts:394-398`; `project-session.ts:189-196`, `:279`; `docs/architecture/02-befehle.md:299` | Der Code widerspricht dem Wortlaut von Regel 7: `session.findingsChanged`, das selbsttätige `session.saved` und `session.saveFailed` kommen nach der Antwort. Der Bericht nennt unter „Abweichungen“ trotzdem „Keine“ (Zeile 157). Sachlich spricht nichts dagegen (Abschnitt 7); die Leitung muss Regel 7 vor dem Zusammenführen ändern | Probe F in `probe1.log` |
| 3 | sollte | `project-session.ts:177-196` | `findings()` überschreibt den Merker „zuletzt gemeldet“. Wird `session.findings` zwischen einem Befehl und seiner Nachprüfung bearbeitet, entfällt `session.findingsChanged` ganz. Ein zweites Fenster behält alte Befunde. Abhilfe: Abfrage und Merker trennen | Probe: Fenster 1 schickt Befehl und `session.findings` zugleich, Fenster 2 hört nur `session.changed` |
| 4 | sollte | `packages/testing/src/stand-in-service.ts:192`, `:251`, `:293`; `packages/testing/src/stand-in-search.ts:35` | Ersatz-Dienst und echter Dienst weichen noch ab: (a) Reihenfolge von `projects.list`: echt nach Ordnername, Ersatz nach Anlegen. (b) Beschädigtes Projekt nach einem Befehl: echt neue Zeilennummern in den Befunden und `session.findingsChanged`, Ersatz alte Nummern, kein Ereignis (16 von 27 Proben). (c) Suche mit Buchstaben, deren Kleinform länger ist (`İ`): Fundstellen im Ersatz verschoben. (d) `projects.reveal` nimmt im Ersatz `constructor`, `toString`, `__proto__` an | `probe1.log`, Proben B, C, D, E |
| 5 | sollte | `project-session.ts:200-201`, `:284-291`; `saving.test.ts:96` | Nach einem Schreibfehler löst eine neue Änderung keinen Versuch aus; sie wartet auf den laufenden Zeitgeber, bis zu 30 s. Der Test schreibt das sogar fest | `probe2.log`: Platte repariert, neue Änderung, nach 250 ms nichts gespeichert |
| 6 | sollte, Leitung | `eslint.config.mjs:127-145` (geschützt, unverändert) | `Date`, `Math.random`, `crypto`, `performance` sind in `host` nicht verboten, nur im Kern. Es schützt allein `repeatable.test.ts`, und nur auf seinen Wegen | `check-mut.log`: `lint` ok |
| 7 | sollte | `packages/host/src/new-project.ts:21` und `packages/testing/src/stand-in-projects.ts:158`; `packages/host/src/search.ts` und `stand-in-search.ts`; `packages/host/src/messages.ts` | Fachlogik steht doppelt, in `host` und im Ersatz-Dienst: neues Projekt, Suche mit Rangfolge, Abzug und Ereignis. Die Suche ist schon auseinandergelaufen (4c). Besser je eine Funktion in `core` oder `protocol` | Vergleich der Dateien |
| 8 | sollte | `project-session.ts:329` | Kein Test für eine Änderung von außen in einem Projekt mit beiseitegelegten Zeilen. Das Verhalten stimmt | M4d überlebt; eigene Probe mit `two-parents` grün |
| 9 | sollte | `packages/host/src/problems.ts:52`; `packages/store/src/problems.ts:43`; `docs/architecture/06-speicher.md:171` | `message.params` geht ungeprüft durch. Bei `disk-failed` steht so die Kennung des Systems (`ENOSPC`) in der Nachricht, obwohl die Regel `system` ausschließt. Kein Pfad, der Text zeigt sie nicht; Regel oder Speicher angleichen | M1f überlebt |
| 10 | sollte | `packages/host/src/host.ts:249-265` | Schließt ein Fenster die Sitzung, erfährt ein zweites es durch kein Ereignis, erst durch `not-found` beim nächsten Aufruf. Mit `discardUnsaved` sind auch seine Änderungen weg. In v0.1a mit einem Fenster ohne Wirkung | `probe2.log` |
| 11 | sollte | `docs/plan/v0.1a/ap06b-bericht.md:39`, `:69` | Die Zeiten stützen sich auf das Protokoll eines Laufs, „21 Änderungen, 20 fielen auf“ auf nichts im Zweig | keine Datei gefunden |
| 12 | sollte, Leitung | `docs/architecture/02-befehle.md:259`, `:289`, `:294` | Nachzuziehen: `file` bei `projects.reveal` ist jede Datei in `.platform/` oder `data/`; `session.reloaded` erhöht die Revision um 1 | Code |
| 13 | sollte | `packages/texts/src/errors.ts:160-167` | Die vier abgeleiteten Texte folgen nicht der Form „Can’t ‹Aktion›: ‹Grund›.“ aus `docs/design.md`, 15.3; zwei sagen nicht, was der Nutzer tun kann | Vergleich mit 15.3, 17.1 Nr. 7 |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 94 Dateien, 3.628 Tests; 13 Tests an der Anwendung | ja | selbst ausgeführt |
| Tabelle der Zeiten | ja | Protokolle der drei Aufträge von Lauf 50982225955 gelesen, alle Mediane stimmen. Nicht in der Tabelle: Öffnen des großen Projekts mit beschädigter Zeile unter Windows 1.217 ms (Grenze 1.000), in Lauf 50984497376 840 ms |
| Lauf 50984497376 grün, Tests auf echter Platte auf allen drei Systemen | ja | `gh api`: drei Aufträge `success`; je 195 Tests in `service-contract.test.ts`, am Mac namentlich `the service on the disk (55)`; `service.test.ts` je 3 Tests |
| 19 Aufrufe, 5 Ereignisse, 16 Fehlerkennungen, 30 Projekte, 25 Proben | ja | gezählt |
| „Abweichungen von docs/architecture: Keine“ | nein | Befund 2 |
| Geschützte Dateien: nur der Aufbau von `licences.test.ts` | ja | `git diff` über `tools/`, `.dependency-cruiser.mjs`, `eslint.config.mjs`, `tsconfig/`, `.github/`; Erwartung unverändert |
| Keine Datei von AP7a berührt | ja | nur `src/shared/connect-message.ts` (+35 Zeilen), in `index.ts` 11 Zeilen Anschluss |
| `host` ohne `node:*`, Electron, React, npm-Paket; `fflate` 0.8.4 nur in `apps/desktop` | ja | alle Importe gelistet |
| Geänderte Tests begründet | ja | Diffs gelesen; nichts gelöscht, nichts übersprungen, kein `eslint-disable` |
| Drei Zeilen in `02-befehle.md` | ja | stimmen mit Code und Auftrag überein |

## 6. Nicht geprüft

- Mac und Windows nur über die Protokolle des Laufs.
- Papierkorb, Dateiverwalter und Dialog des Systems selbst; das Scheitern beim Beenden in der gebauten Anwendung; Herunterfahren des Rechners.
- Ein Befehl oder eine Regel, die im echten Dienst wirft: Die Module sind fest eingebaut. Belegt ist nur ein werfender Speicher (M6).
- „Schlägt die Kopie fehl, wird nichts eingespielt“: liegt im Speicher (AP5).
- Kein Bildschirmfoto je Punkt: AP6b hat keine Oberfläche. Das Bild des Selbsttests habe ich nicht angesehen.
- Der erste `pnpm test` ging verloren, weil ein anderer Agent die Datei im gemeinsamen Ordner überschrieb. Die Zahlen stammen vom zweiten Lauf.
- Meine drei Probe-Testdateien sind gelöscht; ihre Ausgaben liegen in `probe1.log` und `probe2.log`, die dritte nur in meinem Verlauf.

## 7. Antworten auf die Fragen der Leitung

**Regel 7.** Nichts spricht dagegen. `session.changed` und `session.reloaded` kommen immer vor der Antwort, auch bei gleichzeitig geschickten Aufrufen. Vorschlag für den Wortlaut: „Ereignisse, die das Modell ändern (`session.changed`, `session.reloaded`), gehen vor der Antwort hinaus. `session.findingsChanged` und das selbsttätige `session.saved` und `session.saveFailed` können danach kommen; bei `session.save` und `projects.close` kommen sie davor.“ Befund 3 sollte dabei behoben werden.

**Zweites Fenster.** Ohne `discardUnsaved` geht nichts verloren. Mit ihm ist für alle Fenster verworfen, was nicht auf der Platte liegt (Befund 10).

**Schreibfehler.** Eine eigene Probe mit 150 zufälligen Folgen (Befehle, Fehler ab einem beliebigen Schritt, weitere Befehle, Änderung von außen an fremder Datei, mit und ohne Nach-vorn-Kommen) fand keinen Verlust und kein `skipped`. Undo während des Fehlers schreibt richtig.

**B16, beschädigtes großes Projekt.** Ich habe zwei Abkürzungen eingebaut und gegen den Eigenschaftstest zu B13 laufen lassen, 80 Folgen je Probe:

- Der Vorschlag der Leitung (nur zurücklesen, wenn der Änderungssatz eine Kennung berührt, die eine beiseitegelegte Zeile nennt) ist **nicht sicher**: 16 von 25 Proben scheitern (`fastpath-A.log`). Zeilennummern verschieben sich bei jedem Schreiben der Datei, und bei einem Kreis teilt die heilende Verknüpfung keine Kennung mit der beiseitegelegten.
- Sicher im Test war die engere Regel (`fastpath-B.log`, alles grün): Zurücklesen auslassen, wenn der Änderungssatz nur bestehende Objekte oder das Projekt ändert (kein Anlegen, kein Löschen, keine Verknüpfung, gleicher Typ) **und** keine der Dateien, die geschrieben werden, eine beiseitegelegte Zeile enthält.

Der Eigenschaftstest sichert so etwas also wirklich ab. Die enge Regel hilft beim Ändern von Feldern, nicht beim Anlegen, Löschen und Verschieben. Meine Empfehlung: die Dauer für v0.1a hinnehmen, weil sie nur beschädigte große Projekte trifft, und die Ausnahme in `05-teststrategie.md` festhalten. Die enge Regel wäre ein kleines eigenes Paket; die volle Lösung braucht eine Funktion im Kern.

**`session.reloaded` nach gewöhnlichen Befehlen.** Kleinste richtige Ergänzung: ein Feld `reason` an `session.reloaded`, etwa `'outside'` oder `'damaged-lines'`. Die Oberfläche zeigt „changed outside“ nur bei `'outside'`. Der Ersatz-Dienst sollte den Fall dann auch senden können.

**Für die Nachbarn fehlt noch:**

- Die Oberfläche muss `projects.list` selbst ordnen (Befund 4a).
- `session.saveFailed` kommt bei jedem Versuch neu. Es kommt auch, wenn das Neuladen scheitert; dann trägt es einen Schlüssel `error.open-project.*`, und der Text „could not be written“ passt nicht.
- Die Zeilennummern der Befunde gelten für den Stand nach dem nächsten Schreiben.
- Die Fundstellen der Suche zählen im ursprünglichen Text.
- Schließt ein anderes Fenster die Sitzung, kommt kein Ereignis.

**Fachlogik.** Der Hauptprozess enthält keine. In `host` ist es Befund 7.

---

# Nachtrag: Nachprüfung AP6b Dienst, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: N1 und N2 behebt der Bau-Agent zusammen mit dem Holen des Stufen-Zweigs (`ap06b-auftrag.md`, „Korrektur, Runde 2“); N3 geht in den Auftrag von AP7b.

Geprüft: `fbc6599` (Code zuletzt `3829bfa`) im Zweig `ap/v0.1a/06b-dienst`, verglichen mit `663e794` und mit dem Stufen-Zweig bei `10238e6`. Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aca99d312906c5d17`, am Ende sauber. Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap06b/r1/`.

## 1. Urteil

**Bestanden.** Beide „muss“ und alle bearbeiteten „sollte“ sind geschlossen, und die vier früher grün gebliebenen Gegenproben scheitern jetzt. Drei kleine neue Punkte der Stufe „sollte“ stehen in Abschnitt 4; keiner hindert das Zusammenführen.

Selbst ausgeführt auf `fbc6599`:

- `pnpm check`: 8 Schritte ok.
- `pnpm test`: 117 Dateien, 4.186 Tests; 24 bestanden; „gueltig“; 52 passed.
- `pnpm app:build` ok, `pnpm app:self-test` ok.
- `pnpm test:app`: 4 Dateien, 52 Tests. Die Tests von AP7a und der Test über den echten Kanal laufen zusammen.

## 2. Befunde und Zusätze

| Befund | Stand | Beleg |
| --- | --- | --- |
| 1 Die 250 ms | geschlossen | `saving.test.ts` › `is written 250 ms after it was made, …`, mit der Zahl. M2c scheitert |
| 2 Regel 7 | geschlossen | `02-befehle.md`, Regel 7, hat den Wortlaut der Leitung. Gemeinsame Reihe › `has told all changes of the model when it answers, but not that they are saved`, gegen alle drei Dienste. Der Bericht nennt es jetzt unter „Abweichungen“ |
| 3 Befunde für das zweite Fenster | geschlossen | Gemeinsame Reihe › `tells every window that the findings are others, also if one has asked at once`. Gegenprobe F3 scheitert |
| 4a bis 4d Ersatz-Dienst | geschlossen | Meine Proben A bis F zeigen keinen Unterschied mehr (32 Fälle, Probe E mit längerer Befehlsfolge über alle 27 beschädigten Projekte). Eine neue Zufallsprobe fand auch keinen: 27 Projekte, je 25 Folgen bis 12 Schritte, verglichen nach jedem Schritt Abzug, Befunde, Suche, Liste und Ereignisse |
| 5 Neue Änderung nach Schreibfehler | geschlossen | `saving.test.ts` › `a new change is tried within 250 ms, …` und `the short wait before a retry does not get longer by a new change`. Zahlen dazu unter der Tabelle |
| 6 Uhr und Zufall in `host` | geschlossen | `eslint.config.mjs`: `Date`, `Temporal`, `crypto`, `performance`, `Math.random` für `packages/host/src`. Probe unten |
| 7 Fachlogik nur einmal | geschlossen | `searchObjects`, `newProject`, `readBack`, `filesToWrite` in `packages/core/src/model`; `snapshotOf`, `changedEvent`, `asJson` in `packages/protocol/src/model-messages.ts`. `host` und Ersatz-Dienst nutzen dieselben. Einzelheiten unter der Tabelle |
| 8 Änderung von außen mit beiseitegelegten Zeilen | geschlossen | `set-aside-lines.test.ts` › `shows it also after a change from outside, …`. M4d scheitert |
| 9 Kennung des Systems | geschlossen | `packages/store/src/problems.ts`: `system` nur noch als eigenes Feld. `packages/host/src/problems.ts`: nur `file`, `version`, `backup` gehen durch. M1f scheitert |
| 11 Zahlen ohne Rohdaten | geschlossen | Rohdaten der Zeiten und Ausgabe der Gegenproben stehen im Bericht |
| 12 Dokument | geschlossen | Zeilen `projects.reveal`, `projects.list`, `session.reloaded` in `02-befehle.md` |
| 13 Texte | geschlossen | vier Texte in der Form „Can’t ‹Aktion›: ‹Grund›.“, jeder sagt, was der Nutzer tun kann (`packages/texts/src/errors.ts:160-169`) |
| Zusatz `reason` | erfüllt | Pflichtfeld in `topics.ts`, `host`, Ersatz-Dienst und Dokument. Nach einem Befehl `damaged-lines`, nach Neuladen `outside`. Gegenproben R1 bis R4 scheitern alle |
| Zusatz Datenverzeichnis | erfüllt | `apps/desktop/src/main/index.ts:33` fragt `currentDataFolder` einmal und gibt den Ordner an Dienst und `window.json` |
| Geschützte Dateien | in Ordnung | AP6b hat gegenüber dem Stufen-Zweig nur die strengere Regel für `host` und (Runde 0) `licences.test.ts`. Die Regel für React und `tools/checks/fixed-values.test.ts` kommen aus AP7a. Nichts gelockert |
| `packages/ui` | in Ordnung | genau drei Stellen in `model-copy.test.ts` und `window.test.tsx`, je nur `reason: 'outside'`. Kein Produktcode |
| Entfernte oder gelockerte Tests | keine | Geändert sind `saving.test.ts` (Befund 5), `store-errors.test.ts` und `write-failures.test.ts` (Befund 9), `external-changes.test.ts` (`reason`); `search.test.ts` ist umgezogen. Alles im Bericht genannt und begründet |

**Zu Befund 5, gemessen mit eigener Probe:**

- Ohne neue Änderung versucht der Dienst es nach 250 ms, dann nach 1, 2, 5, 10, 30 s und weiter alle 30 s.
- Mit einer Änderung alle 100 ms auf verweigernder Platte: 33 Versuche in 10 s, nie mehr als ein Zeitgeber.
- Nach der Reparatur ist 250 ms nach der nächsten Änderung alles gespeichert.

**Zu Befund 7:**

- Die neuen Dateien im Kern binden nur Nachbardateien ein: keine Texte der Oberfläche, keine Uhr, kein Zufall, keine Dateien. `pnpm check`, Schritt `imports`, ist grün.
- `protocol` bindet aus `core/engine` weiter nur Typen ein (`import type` in allen fünf Dateien).
- Die bestehenden Tests von Kern und Protokoll sind unverändert. Im Protokoll kam in `message-cases.ts` nur `reason` dazu.
- Eigene Tests haben `newProject`, `filesToWrite` und `searchObjects`. Für `readBack` und die drei Funktionen im Protokoll siehe Abschnitt 4.

## 3. Gegenproben

24 Änderungen, jede zurückgenommen; alle fielen auf (`mut-run.log`).

| Was ich verändert habe | Ergebnis |
| --- | --- |
| M2c: `SAVE_AFTER_MS` 5000 | scheitert, 4 Tests in `saving.test.ts` |
| M1f: alle Angaben der Meldung gehen durch; dazu `system` in der Liste erlaubt | scheitert, je 22 Tests in `store-errors.test.ts` |
| M4d: Neuladen von außen ohne Zurücklesen | scheitert im neuen Test |
| `Date.now()`, `new Date()`, `Math.random()`, `crypto`, `performance`, `globalThis.Date` in `packages/host/src/journal.ts`, dann `eslint` | 6 Fehler |
| Grund vertauscht in `host` (beide Stellen) und im Ersatz-Dienst; `reason` freiwillig im Protokoll | alle 4 scheitern |
| `session.save` antwortet vor dem Schreiben | scheitert, 7 Tests |
| Wer fragt, gilt als benachrichtigt; Liste unsortiert (`host`, Ersatz); alte Zeilennummern im Ersatz | alle scheitern |
| Befund 5: neue Änderung wartet; jede Änderung schiebt den Versuch hinaus; Wiederholung alle 250 ms | alle 3 scheitern |
| Speicher nennt `system` wieder in der Meldung | scheitert |
| Kern: neues Projekt ohne Ansicht; Ersatz des Wurzelelements nicht geschrieben; Suche mit einfacher Kleinschreibung; Beschreibung vor Titel | scheitern in den Tests des Kerns |
| Kern: `readBack` bemerkt zurückgekehrte Zeilen nicht. Protokoll: `changedEvent` ohne Undo und Redo | scheitern, aber nur in Tests von `host` |

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | sollte | `packages/core/src/model/read-back.ts:35`; `packages/protocol/src/model-messages.ts` | `readBack` wirft, wenn sich das Projekt nicht zurücklesen lässt. Das ist das einzige `throw` im Produktcode von `core/model`; `04-code-aufbau.md`, Abschnitt 7, will Fehler als Werte. `readBack` und `snapshotOf`, `changedEvent`, `asJson` haben in ihrem eigenen Paket keinen Test | `git grep "throw "`: bei `663e794` in `core/model` keiner; Gegenproben K5 und P1 scheitern nur in `host` |
| N2 | sollte | `packages/host/src/project-session.ts`, `#saveInBackground` | Lädt der Dienst wegen eines Schreibens im Hintergrund neu, also ohne dass das Fenster nach vorn kam, prüft er die Befunde erst beim nächsten Aufruf. `session.findingsChanged` kommt bis dahin nicht. War in Runde 0 schon so | Probe: nach `session.reloaded` und `session.saved` kein Ereignis; nach dem nächsten Aufruf kommt es (`probe4.log`) |
| N3 | Hinweis für AP7b | `packages/ui` | Die Oberfläche zeigt „changed outside“ noch bei jedem `reason`. Bei verweigernder Platte und laufender Arbeit kommt `session.saveFailed` bis zu drei- oder viermal je Sekunde; das Hinweisband darf dabei nicht flackern. Nach `session.reloaded` sollte sie die Befunde neu holen (N2) | Code gelesen; Probe zu Befund 5 |

## 5. Nicht geprüft

- Der Lauf 50999270046 bei GitHub; das fragt die Leitung ab. Mac und Windows habe ich in dieser Runde nicht angesehen.
- Der Code von AP7a selbst (`packages/ui`, Fenster, Menü), nur die drei Stellen von AP6b darin.
- Die neu gemessenen Zeiten im Bericht gegen ein Protokoll.
- Papierkorb, Dateiverwalter und Dialog des Systems; das Scheitern beim Beenden in der gebauten Anwendung. Wie in Runde 0.
- Meine Probe-Testdateien sind gelöscht; ihre Ausgaben liegen in `probe1.txt`, `probe2.log`, `probe2b.log`, `probe3.txt`, `probe4.log`.

---

# Nachtrag: Nachprüfung AP6b Dienst, Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 495.126 Tokens). Entscheidung der Leitung: zusammenführen. R2-1 (Befunde nach `projects.list`) baut AP7b mit ein (eine Zeile in `packages/host/src/host.ts` mit Test), R2-2 bleibt als Hinweis stehen, R2-3 steht im Auftrag von AP7b.

Geprüft: `676973e` (Code und Tests zuletzt `c98cb89`), nur was seit `fbc6599` dazukam. Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis am Ende sauber. Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap06b/r2/`.

**Urteil: bestanden.** N1 und N2 sind geschlossen, die Zusammenführung hat nichts von AP7a verändert, kein Test ist gelockert. Ein kleiner Rest zu N2 und zwei Hinweise stehen unten; keiner hindert das Zusammenführen.

Ausgeführt habe ich sieben Testdateien (345 Tests, grün) und 10 Gegenproben. Die vollen Läufe habe ich nicht wiederholt.

| Punkt | Stand | Beleg |
| --- | --- | --- |
| 1 N1, `readBack` wirft nicht mehr | geschlossen | `packages/core/src/model/read-back.ts` gibt das Scheitern als Wert zurück (`ok: false` mit `problem`). Kein `throw` mehr im Produktcode von `core/model`. Test `read-back.test.ts` › `says why if it cannot be read, and throws nothing`; die Gegenprobe „wirft wieder“ scheitert dort |
| 1 N1, Verhalten in `host` | richtig | Eigene Probe mit künstlich scheiterndem Zurücklesen: `session.execute` und `session.undo` antworten mit `internal` und `error.internal`; kein Ereignis; Abzug unverändert; im Protokoll steht `crash` mit Art und Kennung (`unreadable-file`), sonst nichts; kein Pfad und kein `cause` in einer Nachricht; danach geht die Arbeit weiter. Beim Neuladen von außen: `session.saveFailed`, Stand unverändert, der nächste Versuch lädt |
| 1 N1, Ersatz-Dienst | richtig | gleiche Antwort, kein Ereignis, Stand unverändert. Die Ursache geht nur an `onCrash` des Tests |
| 1 Tests im eigenen Paket | geschlossen | `read-back.test.ts` (6 Tests), `packages/protocol/src/model-messages.test.ts` (4 Tests). K5 und P1 scheitern jetzt dort, dazu sechs weitere Änderungen an `readBack`, `snapshotOf`, `changedEvent`, `asJson` |
| 2 N2, Befunde nach Neuladen im Hintergrund | geschlossen, mit Rest | `external-changes.test.ts` › `tell that the findings are others, also if nobody asks for anything`: `session.reloaded`, `session.saved`, `session.findingsChanged`. Das passt zu Regel 7, weil kein Aufruf beteiligt ist. Gegenprobe (Zeile entfernt) scheitert |
| 2 N2 im Ersatz-Dienst | entfällt | Der Ersatz-Dienst lädt nie von selbst neu; `outside` sendet nur ein Test mit `send`. Der neue Test steht deshalb in `host`, nicht in der gemeinsamen Reihe |
| 3 Test mit 60 s | nur Spielraum | `external-changes.test.ts` › `keep every step that concerns something else, …`: gleicher Startwert, 25 Läufe, dieselben Erwartungen Zeile für Zeile; neu ist nur `{ timeout: 60_000 }`. Bei mir brauchte er 1,0 s |
| 3 Andere Tests | nichts geändert, nichts entfernt | Die eigenen Commits berühren genau drei Testdateien: zwei neue und `external-changes.test.ts` (ein neuer Test, die Zeitgrenze). Gegen den Stufen-Zweig kommen nur die zwei neuen Testdateien dazu |
| 4 Zusammenführung | sauber | Der Zweig enthält den Stufen-Zweig bis `1b101c5`, also über `49c5886` hinaus. Gegen den Stufen-Zweig weichen dieselben Dateien ab wie in Runde 1, plus die zwei neuen Tests. In `packages/ui` nur die drei Stellen mit `reason`; in `apps/desktop/src/main` nur die eigenen Dateien und der Anschluss in `index.ts` |
| 4 Geschützte Dateien | in Ordnung | gegen den Stufen-Zweig nur die strengere Regel für `host` in `eslint.config.mjs` (8 Zeilen) und der Aufbau von `tools/checks/licences.test.ts` |

## Neu

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| R2-1 | sollte | `packages/host/src/host.ts`, Aufruf `projects.list` | Rest von N2: Auch `projects.list` schreibt offene Projekte vorher und kann dabei neu laden. Danach prüft niemand die Befunde; `session.findingsChanged` kommt erst beim nächsten Aufruf an die Sitzung. Abhilfe: nach dem Schreiben dort `reviewFindings()` rufen, wie im Hintergrund | Probe: Änderung von außen, dann `projects.list`: gehört wird `session.reloaded`, `session.saved`, kein `session.findingsChanged`, obwohl ein Befund dazukam (`probe5.log`) |
| R2-2 | Hinweis | `packages/host/src/project-session.ts`, `#advance` | Der Zweig „Zurücklesen scheitert“ hat in `host` keinen Test. Er kann nur durch einen Programmfehler eintreten und lässt sich über echte Dateien nicht auslösen; mein Beleg ist die Probe oben | Gegenprobe (Scheitern wird ignoriert): alle Tests von `host` bleiben grün |
| R2-3 | Hinweis für AP7b | – | Scheitert das Zurücklesen beim Neuladen, kommt `session.saveFailed` mit einem Schlüssel `error.open-project.*`. Der Text „could not be written“ passt dann nicht | Probe |

## Nicht geprüft

- `pnpm check`, der volle `pnpm test`, Bau und Tests an der gebauten Anwendung, der Lauf 51026063989: laut Auftrag bei der Leitung.
- Der Inhalt der zweiten Runde von AP7a selbst.
- Die Probe-Testdatei ist gelöscht; ihre Ausgabe liegt in `probe5.log`.
