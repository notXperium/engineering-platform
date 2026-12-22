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
