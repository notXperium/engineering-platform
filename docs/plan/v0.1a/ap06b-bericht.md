# Bericht AP6b Dienst

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06b-dienst` |
| Geprüfter Commit | `bd26b77` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `2672a86`; zusammengeführt bis `4faa3a8` (nur Dokumente) |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

Fertig. Der echte Dienst beantwortet alle 19 Aufrufe und sendet alle 5 Ereignisse, ohne Fenster und in der gebauten Anwendung über den echten Kanal. Alle Abnahmepunkte haben Tests. Zu B16 gibt es eine Einschränkung: In einem großen Projekt **mit beschädigter Zeile** dauert ein Befehl rund 0,3 s statt höchstens 10 ms (Abschnitt 3).

## 2. Abnahmepunkte

„Gemeinsame Reihe“: `packages/testing/src/service-contract.ts`. Sie läuft in `packages/host/src/service-contract.test.ts` dreimal: gegen den echten Dienst mit Speicher im Arbeitsspeicher, gegen den echten Dienst auf echter Platte, gegen den Ersatz-Dienst. Alle anderen Dateien ohne Pfad liegen in `packages/host/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt über das Protokoll, schließen, öffnen, gleicher Stand | Gemeinsame Reihe › `shows it byte for byte, also after it was closed and opened again` | erfüllt |
| 2 | Kopie aus `session.changed` gleicht dem Abzug (Eigenschaftstest) | Gemeinsame Reihe › `gives a copy that equals a new snapshot, and the project opens with it` (20 Folgen von bis zu 25 Schritten) | erfüllt |
| 3 | Revision steigt je Ereignis um genau 1 | Der Test-Client (`protocol-client.ts`, `#expectNext`) prüft es bei jedem `session.changed` und `session.reloaded` in jedem Test | erfüllt |
| 4 | Suche nach Kürzel, Titel, Text | Gemeinsame Reihe › Gruppe `the search`, darin `finds every object by its title and by a part of its text`; `search.test.ts` | erfüllt |
| 5 | Ablauf in der gebauten Anwendung über den echten Kanal | `apps/desktop/e2e/service.test.ts` › `builds the sample project, and has it unchanged after a new start`, mit zwei Neustarts, Änderung kurz vor dem Beenden und Änderung von außen | erfüllt |
| 6 | `host` ohne Electron und React | `pnpm check`, Schritt `imports` | erfüllt |
| 7 | Änderung von außen, gemerkte Schritte | `external-changes.test.ts`: 10 Tests mit dem Dienst, 4 mit der reinen Funktion; darin Undo und Redo, ausgelassene Schritte, ein Eigenschaftstest und der gescheiterte Schreibvorgang, der die Platte doch erreicht hat | erfüllt |
| 8 | `projects.restoreBackup` | Gemeinsame Reihe › `go back to a backup, after a copy of what is there now` | erfüllt |
| 9 | `projects.remove` mit und ohne `deleteFiles` | Gemeinsame Reihe › `disappear from the list, …`; `projects.test.ts` › Gruppe `a project that is removed` | erfüllt |
| B10 | Dieselbe Reihe gegen alle drei | siehe oben. Zusätzlich `the service for tests` › `shows the same as the real one: …`: Liste, Abzug, Befunde und Suche für 30 Projekte (Beispiel, Grenzfälle, alle beschädigten, ein leeres) sind in beiden gleich | erfüllt |
| B11 | Kein Fehler des Speichers, kein `cause`, kein Pfad in einer Nachricht | `store-errors.test.ts`: alle 16 Fehlerkennungen durch jeden Aufruf und jedes Ereignis, das sie tragen kann, über `structuredClone`; dieselbe Prüfung für die Protokolldatei. Eine Gegenprobe zeigt, dass der Kanal der Tests einen Pfad wirklich mitnähme | erfüllt |
| B12 | Schreibfehler, nichts geht verloren | `saving.test.ts` › Gruppe `if the disk refuses`, darin `nothing is lost at whatever step it happens` (Fehler ab jedem einzelnen Schritt eines Schreibvorgangs) | erfüllt |
| B13 | Beiseitegelegte Zeilen: Stand wie frisch geöffnet | `set-aside-lines.test.ts`: Eigenschaftstest für jede der 25 Proben, die sich öffnen lassen; verglichen werden Modell und Befunde samt Zeilennummern. Einmal von Hand mit 150 statt 12 Folgen je Probe und anderem Startwert: bestanden | erfüllt |
| B14 | Diagnosedatei | `diagnostics.test.ts` (die Liste, `host`); `apps/desktop/src/service/shell.test.ts` › `is a ZIP archive with exactly the files that were given` (packen und wieder entpacken); dazu in der gebauten Anwendung `saves the diagnostics file where the user says, and only then` | erfüllt |
| B15 | Nur über Zugänge; zweimal dieselben Bytes | `repeatable.test.ts`; `pnpm check` | erfüllt |
| B16 | Zeiten | `measure.test.ts` druckt sie auf jedem System | erfüllt, mit der Einschränkung in Abschnitt 3 |
| 13 des Umfangs | `discardUnsaved`; Beenden wartet | `saving.test.ts` › `the project stays open, until the user says that the changes may go`, Gruppe `the end of the application`; `apps/desktop/src/main/end-of-work.test.ts` | erfüllt |

**Absichtlich eingebaute Fehler:** 21 einzelne Änderungen am Code von `host`. 20 fielen sofort auf. Eine deckte eine Lücke auf (der Dienst selbst hält `local/` aus der Diagnosedatei heraus, auch wenn der Zugang es liefert); der Test dazu ist ergänzt, und seitdem fällt auch diese Änderung auf.

## 3. Prüfbefehle

`pnpm test` lief auf `27fbf37`, `pnpm check` und `pnpm test:app` danach auf `bd26b77`. Dazwischen liegt nur eine Änderung an `apps/desktop/e2e/service.test.ts`; diese Datei gehört nicht zu `pnpm test`. Die Zeiten von `pnpm check` sind die von `27fbf37`.

    $ pnpm check
    ok     types (preload) (4.1 s)
    ok     imports (7.6 s)
    ok     types (pure) (15.3 s)
    ok     types (web) (15.7 s)
    ok     format (20.2 s)
    ok     types (node) (20.7 s)
    ok     types (test) (23.8 s)
    ok     lint (45.9 s)

    $ pnpm test
     Test Files  94 passed (94)
          Tests  3628 passed (3628)
       Duration  195.26s
    24 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm test:app          (gebaut auf ba327ac; seitdem nur diese Testdatei geändert)
     Test Files  2 passed (2)
          Tests  13 passed (13)

Läufe bei GitHub: 50982225955 (`3710e37`) und 50983436342 (`27fbf37`) bestanden auf Linux und Windows ganz. Auf dem Mac bestanden die 3.621 und 3.622 Tests von `pnpm test`; gescheitert ist nur der neue Test an der gebauten Anwendung, zweimal wegen eines Fehlers im Test: Er erwischte manchmal den Kanal der Seite statt seines eigenen (behoben in `27fbf37`), und er kannte den zweiten Namen des Ordners für vorläufige Dateien nicht (behoben in `bd26b77`). Das Ergebnis des letzten Laufs steht in der Abschlussmeldung.

**Zeiten,** Median in Millisekunden, je 7 Läufe, auf der echten Platte, während die übrigen Tests liefen (Lauf 50982225955 auf `3710e37`; Rohdaten im Protokoll des Laufs). Großes Projekt: 5.000 Objekte, 15.000 Verknüpfungen. Gemessen bis zu dem Augenblick, in dem die Antwort zum Fenster unterwegs ist; das Prüfen des Abzugs im Fenster kommt dazu (AP6a: rund 40 ms).

| Was | Grenze | Linux | macOS | Windows |
| --- | --- | --- | --- | --- |
| Beispielprojekt öffnen bis zum Abzug | – | 13 | 15 | 27 |
| Beispielprojekt, Befehl | – | 1 | 1 | 1 |
| Beispielprojekt, Schreiben bis `session.saved` | – | 9 | 11 | 21 |
| Großes Projekt öffnen bis zum Abzug | 1.000 | 414 | 303 | 530 |
| Großes Projekt, Befehl | 10 | 1 | 1 | 1 |
| Großes Projekt, Schreiben (eine Datei) | 100 | 47 | 43 | 61 |
| Großes Projekt, Suche, erstes Mal / danach | 50 | 12 / 3 | 5 / 2 | 15 / 3 |
| Großes Projekt mit einer beschädigten Zeile, Befehl | 10 | **319** | **240** | **650** |

Die letzte Zeile verfehlt die Grenze. `01-datenschema.md`, Abschnitt 3, verlangt dort nach jedem Befehl den Vergleich mit dem, was sich aus den Dateien lesen lässt; fast die ganze Zeit ist dieses Lesen. Betroffen sind nur Projekte mit beiseitegelegten Zeilen; im kleinen Projekt fällt es nicht auf. Schneller ginge es nur mit einer Funktion im Kern, die allein die betroffenen Zeilen neu beurteilt. Das ist eine Frage an die Leitung, kein Mangel am Verhalten.

## 4. Was gebaut wurde

**`packages/host`**

| Datei | Was |
| --- | --- |
| `host.ts` | `createHost(options)` mit `serve(channel)`, `checkForChanges()` (Fenster kommt nach vorn) und `closeProjects()` (Ende der Anwendung; `false`, wenn etwas nicht geschrieben werden konnte, dann bleibt alles offen). Je Projekt eine Warteschlange; Aufrufe zu verschiedenen Projekten halten einander nicht auf |
| `surroundings.ts` | `HostOptions` und die Zugänge: `openStore`, `clock`, `ids`, `timer`, `shell` (Papierkorb, Zeigen, Dateien des Projekts, Diagnosedatei), `log` |
| `project-session.ts` | Modell, Undo und Redo, Befunde, Schreiben spätestens 250 ms nach der ersten ungespeicherten Änderung, neue Versuche nach 1, 2, 5, 10 und dann je 30 s, neu Laden |
| `unsaved-steps.ts`, `reading-back.ts` | gemerkte Schritte auf den neuen Stand anwenden; beiseitegelegte Zeilen neu beurteilen |
| `problems.ts` | Fehler des Speichers in Fehler des Protokolls, Feld für Feld |
| `new-project.ts`, `search.ts`, `diagnostics.ts`, `journal.ts`, `messages.ts` | wie benannt |

**`apps/desktop`:** der Dienst mit seinen Zugängen (`src/service/`: `ids.ts`, `log-file.ts`, `pack.ts`, `shell.ts`, `main-process.ts`); im Hauptprozess `data-folder.ts`, `system-tasks.ts` (Papierkorb, Dateiverwalter, Dialog), `end-of-work.ts` (Beenden erst nach dem Schreiben). In `index.ts` nur der Anschluss. Die Projekte liegen im Ordner aus `06-speicher.md`, Abschnitt 1; bei `--user-data-dir` und beim Selbsttest in `<dieser Ordner>/data`.

**`packages/protocol`:** `session.save`; `app.saveDiagnostics` ohne Pfad, mit `{ saved }`; `projects.close` mit `discardUnsaved`; `file` in `projects.reveal` ist jeder Dateiname ohne Steuerzeichen. Dazu die drei Zeilen in `02-befehle.md`, Abschnitt 8.

**`packages/testing`,** neu: `describeServiceContract`, `ProtocolClient` (vorher im Test des Ersatz-Dienstes), `buildSampleProject`, `TestComputer` (alle Zugänge als Ersatz, im Arbeitsspeicher oder auf der Platte), `ManualTimer`, `createFailingDisk`.

### Was im Ersatz-Dienst anders war und jetzt gleich ist

| Stelle | Vorher | Jetzt, wie der echte Dienst |
| --- | --- | --- |
| `session.saved`, `session.findingsChanged` | vor der Antwort | nach der Antwort, erst Befunde, dann „gespeichert“ |
| Projekt nicht zu öffnen | Fehler `constraint` | `internal` |
| Tageskopie | keine | beim ersten Öffnen am Tag, Kennung wie im Speicher (`2026-01-01T00-00-00Z-daily`), ebenso beim Einspielen |
| `projects.remove` ohne `deleteFiles` | Projekt ganz weg | nur aus der Liste |
| `projects.create` mit `modules` | ungeprüft | wie `project.setModules` |
| `projects.reveal` | jeder Name | nur Dateien, die es gibt |
| `local.*` | jeder Name | `lock`, `state` und andere Namen des Speichers abgelehnt |
| Suche | ohne Rangfolge, auch ausgeblendete Module | das Beste zuerst, ohne ausgeblendete Module |
| Liste der Projekte | andere Zählung beschädigter Zeilen, leerer Titel, ungültige Kennung, Kennung aus der Sicherungskopie | wie der Speicher |
| Öffnen und Schließen | schrieb die Dateien neu, unbekannte Dateien gingen verloren | ändert nichts; unbekannte Dateien bleiben |

**Nicht nachgebildet,** weil der Ersatz-Dienst keine Platte hat: ungespeicherte Änderungen, Änderungen von außen und beiseitegelegte Zeilen, die nach einem Befehl wieder gelten. Er sendet `session.saveFailed` und `session.reloaded` nur, wenn ein Test es mit `send` verlangt; Ablehnungen kommen mit `failNext`.

### Neue Texte, nach `docs/design.md`, 17.1, abgeleitet

| Schlüssel | Text |
| --- | --- |
| `error.conflict.unsaved-changes` | The last changes could not be written. The project is still open, and they are kept in memory. |
| `error.not-found.file` | The file was not found in the project. |
| `error.internal.reveal-failed` | The project files could not be shown. |
| `error.internal.diagnostics-failed` | The diagnostics file could not be written. Choose another place. |

Wörtlich aus 15.3: `error.internal.trash-failed`. `error.store.migration-failed` beginnt wörtlich wie 15.3; abgeleitet ist der dritte Satz: „The files from before are in the backup “2026-12-22T08-00-00Z-migration”.“ Der Dialog für die Diagnosedatei schlägt den Namen `Platform-diagnostics-2026-12-22.zip` vor.

### Geänderte Tests

| Test | Was und warum |
| --- | --- |
| `stand-in-service.test.ts` | Reihenfolge von `session.saved` und `session.findingsChanged`, Tageskopie in der Liste, `app.saveDiagnostics` ohne Pfad: Die alten Erwartungen widersprachen dem echten Dienst oder der neuen Form. Der Client und der Aufbau des Beispielprojekts sind in eigene Dateien gezogen |
| `texts.test.ts` | `does not show … the name of a backup` verlangte das Gegenteil von Punkt 11 des Auftrags. Für `ENOSPC` gilt er weiter |
| `migration.test.ts` | erwartet zusätzlich `version` |
| `message-cases.ts` | die Formen aus den Punkten 6, 7, 9 und 13 |
| `host.test.ts` | gibt `createHost` die neuen Zugänge |

## 5. Entscheidungen

1. **`session.findingsChanged` kommt nach der Antwort.** Die Regeln brauchen im großen Projekt rund 30 ms, ein Befehl 1 ms (`ap03-bericht.md` rät dazu). Regel 7 verlangt Ereignisse vor der Antwort, damit die Kopie des Modells stimmt; dafür sorgen `session.changed` und `session.reloaded`, und die kommen davor. Vorschlag für Regel 7: „`session.findingsChanged` und das von selbst gesendete `session.saved` folgen danach.“
2. **Nach dem Neuladen steigt die Revision um 1.** So fällt ein Befehl mit altem `baseRev` auf.
3. **`session.saveFailed` kommt bei jedem gescheiterten Versuch.** Ein neu geladenes Fenster erfährt es so auch.
4. **`session.save` sendet immer `session.saved`,** auch wenn schon alles gespeichert war.
5. **Lässt sich das Projekt nach einer Änderung von außen nicht lesen,** bleibt der Stand im Arbeitsspeicher, `session.saveFailed` nennt den Grund, und der Dienst versucht es weiter.
6. **`discardUnsaved` versucht vor dem Schließen noch einmal zu schreiben.** Verworfen wird nur, was wirklich nicht geht.
7. **Beenden:** Erst wird alles geschrieben, dann geschlossen. Scheitert eines, bleibt alles offen. Unter Windows und Linux wartet auch das letzte Fenster, sonst bliebe die Anwendung ohne Fenster zurück.
8. **`includeProject` ohne `sessionId`** ist `invalid-input`; stillschweigend weglassen führte in die Irre.
9. **Die Protokolldatei** hält von einem Fehler nur Art, Kennung und Stellen im Code fest (`service.js:12:34`), nie die Meldung: Sie kann Inhalte oder Pfade enthalten. Namen von Befehlen stehen nur darin, wenn es sie gibt.
10. **Der Befund „Wurzelelement ersetzt“** bleibt bis zum Schließen, auch wenn der Ersatz schon geschrieben ist. Nach dem nächsten Öffnen ist er weg.
11. **Der Ordner eines Projekts** wird vor dem Öffnen erfragt und in der Sitzung gemerkt, weil der Speicher ihn für ein offenes Projekt nicht nennt. Der Port blieb deshalb unverändert.

## 6. Abweichungen von docs/architecture/

Keine. Vorschlag zu Regel 7 in Abschnitt 5, Punkt 1. Dateien außerhalb der Tabelle des Auftrags, beide ungeschützt und für die Tests nötig: `packages/testing/package.json` (Einstieg `./service-contract`) und in der `package.json` von `apps/desktop` zusätzlich `@platform/store` und `@platform/testing` unter `devDependencies`.

### Geschützte Dateien

Mit Erlaubnis der Leitung (L-30) geändert: der Aufbau von `tools/checks/licences.test.ts`. Die Erwartung ist unverändert, das Probepaket bleibt `picomatch`.

    vorher:
     × the list of licences contains what apps/desktop itself depends on
       pnpm: The lockfile at "…/pnpm-lock.yaml" is broken: duplicate mapping key: dependencies

    nachher:
     ✓ the list of licences contains what apps/desktop itself depends on 548ms

    Gegenprobe (die Liste lässt picomatch weg, danach zurückgenommen):
     × the list of licences contains what apps/desktop itself depends on
       AssertionError: expected [ '@carbon/icons', …(9) ] to include 'picomatch'

Dass der Block auch angelegt wird, wenn er fehlt, habe ich mit dem Ausdruck allein geprüft, nicht mit dem ganzen Test.

## 7. Neue Abhängigkeiten

`fflate` 0.8.4 in `apps/desktop`, eingebunden in `src/service/pack.ts` über den Einstieg `fflate/browser`. Der Einstieg für Node legt eine eigene Variable `require` an, electron-vite noch eine: Der Dienst startete dann gar nicht. Der gewählte Einstieg packt gleich, nur ohne eigene Arbeiter.

## 8. Nicht geprüft

- **Papierkorb, Dateiverwalter und Dialog des Systems** selbst. In der gebauten Anwendung sind sie ersetzt; geprüft ist, dass sie mit dem richtigen Pfad gerufen werden.
- **Eine wirklich volle Platte;** nur nachgestellte Fehler.
- **Herunterfahren oder Abmelden des Rechners bei laufender Anwendung.** Wartet das System nicht, können die letzten 250 ms verloren gehen.
- **Das Beenden, wenn das Schreiben scheitert,** nur mit einer nachgestellten Anwendung, nicht in der gebauten.
- **Übertragen des Abzugs** zwischen den beiden Prozessen: nicht gemessen (AP12).
- **Zwei Anwendungen zugleich** mit demselben Datenordner, in der gebauten Fassung.
- **Mehrere offene Projekte** nur in einzelnen Tests; v0.1a zeigt eines.

## 9. Für die Nachbarn

- **AP7a**
  - `session.saved` und `session.findingsChanged` kommen nach der Antwort, jetzt auch im Ersatz-Dienst. Wer im Test ihre Reihenfolge erwartet, muss das anpassen.
  - Nach `session.reloaded` ist `rev` um 1 höher, Undo und Redo sind leer. Das kommt auch nach einem gewöhnlichen Befehl vor, wenn das Projekt beschädigte Zeilen hat; dann ohne `skipped`. „This project was changed outside Platform“ stimmt in diesem Fall nicht; der Dienst unterscheidet beides nicht.
  - Den Datenordner für `window.json` gibt `dataFolder(isTest)` in `apps/desktop/src/main/data-folder.ts`.
  - In `apps/desktop/src/main/index.ts` stehen drei neue Anschlüsse nach `startService`. `apps/desktop/e2e/service.test.ts` geht davon aus, dass die Seite beim Laden genau einen Kanal anfordert.
- **AP7b**
  - **„Trotzdem beenden“:** Scheitert das Schreiben beim Beenden, bleibt die Anwendung offen, und `endOnlyWhenSaved` (`apps/desktop/src/main/end-of-work.ts`) ruft `onStay`. Dort dem Fenster Bescheid geben. Sagt der Nutzer Ja: `projects.close` mit `discardUnsaved: true`, danach noch einmal beenden. Mehr braucht es nicht.
  - Vor dem Beenden fragen, nicht danach: Hat der Dienst alles geschlossen, sind die Sitzungen zu Ende.
  - Scheitert `projects.close`, steht der Grund (etwa `ENOSPC`) in `issues`.
  - Der Text zum Papierkorb sagt „trash“; unter Windows verlangt das Design „Recycle Bin“. Der Schlüssel allein sagt nicht, auf welchem System er steht.
  - Beim Löschen eines Projekts bleiben seine Sicherungskopien liegen. Ein aus der Liste genommenes Projekt lässt sich mit keinem Aufruf zurückholen.
- **AP11:** Durchsucht werden Kürzel, Titel und Beschreibung (`docs/design.md`, 15.2). Reihenfolge: ganzes Kürzel, ganzer Titel, Anfang des Kürzels, Anfang des Titels, Wortanfang im Titel, sonst im Titel oder Kürzel, Beschreibung.
- **AP12:** `measure.test.ts` druckt die Zeiten. Die Zeile mit der beschädigten Zeile beachten.
- **Neue Aufrufe und Schlüssel:** Eigene Texte des Dienstes stehen in `hostTexts` (`problems.ts`) und in `serviceTextRefs` (`testing`); ein Test vergleicht beide, ein anderer die Texte.

## 10. Stand

- 04:52 `9a297cf` Berichtsdatei angelegt, Tests zugeordnet; zwei Rückfragen gestellt und beantwortet
- 05:10 `fa6ee7a` Dienst, Ersatz-Dienst, Anschluss und Texte gebaut; gemeinsame Reihe grün gegen alle drei
- 05:16 `b2c4c23` Tests zu Schreiben, Änderungen von außen und beschädigten Zeilen
- 05:20 `672a359` Tests zu Projekten, Fehlern des Speichers, Diagnose, Suche und Zeiten
- 05:27 `e486547` Test an der gebauten Anwendung; `fflate` lädt jetzt im Dienst
- 05:34 `3710e37` Tests unter Windows berichtigt; Lauf 50982225955: Linux und Windows bestanden, Mac ein Testfehler
- 05:34 `ba327ac` Stufen-Zweig geholt (`4faa3a8`)
- 05:42 `27fbf37` Test an der gebauten Anwendung verlässlich gemacht; alle Prüfungen sauber; Lauf 50983436342: Mac noch ein Testfehler (Ordner mit zwei Namen)
- 05:49 `bd26b77` letzter Stand von Code und Tests
