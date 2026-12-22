# Bericht AP6b Dienst

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06b-dienst` |
| Geprüfter Commit | `c98cb89` (danach nur dieser Bericht). Runde 1: `3829bfa`, Runde 0: `bd26b77` |
| Basis | `stufe-v0.1a` bei `2672a86`; zusammengeführt mit AP7a samt dessen Runde 2 (`49c5886`), zuletzt in `c98cb89` |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## Runde 2

Grundlage: Nachtrag in `ap06b-pruefung.md` und `ap06b-auftrag.md`, „Korrektur, Runde 2“. Das Holen des Stufen-Zweigs ergab keinen Konflikt.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| N1 `readBack` wirft | gibt `{ ok: false, problem }` zurück. Nach einem Befehl antwortet der Dienst dann wie bisher mit `internal`, und nichts ändert sich. Beim Neuladen bleibt der Stand unberührt; `session.saveFailed` nennt den Grund, und der Dienst versucht es wieder | `packages/core/src/model/read-back.test.ts` (6 Tests, vorher alle rot) |
| N1 Tests im eigenen Paket | `snapshotOf`, `changedEvent`, `asJson` | `packages/protocol/src/model-messages.test.ts`. K5 und P1 des Prüf-Agenten scheitern jetzt in `core` und `protocol` |
| N2 Befunde nach dem Neuladen im Hintergrund | werden gleich danach geprüft | `external-changes.test.ts` › `tell that the findings are others, also if nobody asks for anything` (vorher rot, ebenso ohne die Behebung) |

Dass sich ein Projekt nicht zurücklesen lässt, kann ich im Dienst nicht hervorrufen; geprüft ist es nur in `core`.

**Geänderter Test:** `keep every step that concerns something else, …` in `external-changes.test.ts` hat jetzt 60 s statt 5 s. Unter Last (meine Prüfung lief versehentlich gleichzeitig) brauchte er 7,6 s. Er prüft dasselbe wie vorher.

## Runde 1

Grundlage: `ap06b-pruefung.md` und `ap06b-auftrag.md`, „Korrektur, Runde 1“. Die Tests standen zuerst und liefen gegen den alten Code: 42 scheiterten. Zu den Befunden 1, 2 und 8 stimmte das Verhalten schon; dort belegt die Gegenprobe unten, dass der neue Test greift.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| 1 Die 250 ms | Test mit der Zahl | `saving.test.ts` › `is written 250 ms after it was made, as 06-speicher.md, section 3, demands` |
| 2 Regel 7 | Wortlaut der Leitung in `02-befehle.md`, Abschnitt 8 | Gemeinsame Reihe › `has told all changes of the model when it answers, but not that they are saved` |
| 3 Befunde für das zweite Fenster | Wer fragt, ändert nicht mehr, was als gemeldet gilt | Gemeinsame Reihe › `tells every window that the findings are others, also if one has asked at once` |
| 4a Reihenfolge der Liste | in beiden nach `id`; Satz in `02-befehle.md` | Gemeinsame Reihe › `are in the list in the order of their ids` |
| 4b Zeilennummern | Der Ersatz-Dienst liest beschädigte Projekte nach jedem Befehl zurück, mit derselben Funktion | Gemeinsame Reihe › `names the lines where they stand after a command, …`, `is loaded again when a command brings a line back, and says why` |
| 4c Fundstellen | eine Suche für beide | Gemeinsame Reihe › `names the place in the text as it is, …` |
| 4d `constructor` und ähnliche | nur eigene Namen zählen | Gemeinsame Reihe › `are shown outside of the application, …` |
| 4, zusätzlich | | `does the same as the real one: …`: sechs Schritte in jedem der 30 Projekte; Antworten, Reihenfolge der Ereignisse, Befunde, Abzug und Liste sind in beiden gleich |
| 5 Neue Änderung nach einem Schreibfehler | wird spätestens nach 250 ms versucht; der lange Abstand gilt nur ohne neue Änderung | `saving.test.ts` › `a new change is tried within 250 ms, …` |
| 6 Uhr und Zufall in `host` | strengere Regel in `eslint.config.mjs` | Abschnitt 6, „Geschützte Dateien“ |
| 7 Fachlogik nur einmal | Suche (`searchObjects`), neues Projekt (`newProject`), Zurücklesen (`readBack`) und betroffene Dateien (`filesToWrite`) in `packages/core/src/model`; Abzug und Ereignis (`snapshotOf`, `changedEvent`) in `packages/protocol/src/model-messages.ts`. `host` und Ersatz-Dienst nutzen dieselben | Tests daneben in `core`; `readBack` belegen die Tests zu B13 |
| 8 Änderung von außen mit beiseitegelegten Zeilen | Test | `set-aside-lines.test.ts` › `shows it also after a change from outside, while the command is not saved yet` |
| 9 Kennung des Systems | nicht mehr in `message` des Speichers; `host` lässt nur `file`, `version` und `backup` durch | `store-errors.test.ts` (jede Meldung trägt dort eine fremde Angabe), `write-failures.test.ts` |
| 11 Zahlen ohne Rohdaten | Rohdaten der Zeiten in Abschnitt 3, Ausgabe der Gegenproben hier; die alte Zahl der Gegenproben ist gestrichen | – |
| 12 `02-befehle.md` | `file` bei `projects.reveal`; Revision bei `session.reloaded` | – |
| 13 Texte | vier Texte in der Form „Can’t ‹Aktion›: ‹Grund›.“ | Abschnitt 4, „Neue Texte“ |
| Zusatz 1, `reason` | Pflichtfeld in `protocol`, `host`, Ersatz-Dienst und Dokument. `damaged-lines` sendet der Ersatz-Dienst von selbst, `outside` mit `send` | `message-cases.ts`, `external-changes.test.ts`, Gemeinsame Reihe |
| Zusatz 2, B16 | unverändert, beide Fälle neu gemessen | Abschnitt 3 |
| Zusatz 3, Datenverzeichnis | Es gilt die Fassung von AP7a. `index.ts` fragt `currentDataFolder` einmal und gibt den Ordner dem Dienst und `window.json`; meine Fassung ist weg | `apps/desktop/src/main/data-folder.test.ts` (AP7a), `apps/desktop/e2e/service.test.ts` |

**Gegenproben,** je eine Änderung am neuen Code, danach zurückgenommen. „(M…)“ ist die Nummer des Prüf-Agenten. Ausgabe: Ergebnis, Änderung, Zahl der gescheiterten Tests, der erste davon.

    CAUGHT 1 (M2c) 250 -> 5000 ms 4 ['× is written 250 ms after it was made, as 06-speicher.md, section 3, demands']
    CAUGHT 2 session.changed after the answer 49 ['× is written before the project is closed']
    CAUGHT 3 asking counts as told 2 ['× tells every window that the findings are others, also if one has asked at once']
    CAUGHT 4a order of the store 2 ['× are in the list in the order of their ids']
    CAUGHT 4b stand-in without reading back 18 ['× names the lines where they stand after a command, and tells that they moved']
    CAUGHT 4c places in the small text 4 ['× names the place in the text as it is, also behind a letter that gets longer']
    CAUGHT 4d names of Object in the stand-in 1 ['× are shown outside of the application, open or not, with a file that is there']
    CAUGHT 5 new change waits for the timer 2 ['× the work goes on, and the service tries again by itself, less and less often']
    CAUGHT 8 (M4d) reload without reading back 1 ['× shows it also after a change from outside, while the command is not saved yet']
    CAUGHT 9 (M1f) all params go on 22 ['× becomes an error of the protocol in every call, and takes nothing along']
    CAUGHT 9 store gives system in the message 2 ['× names every text of the store, with the same parameters']
    CAUGHT reason always outside 3 ['× is loaded again when a command brings a line back, and says why']

## 1. Ergebnis

Fertig. Der echte Dienst beantwortet alle 19 Aufrufe und sendet alle 5 Ereignisse, ohne Fenster und in der gebauten Anwendung über den echten Kanal. Alle Abnahmepunkte haben Tests. Zu B16 gibt es eine Einschränkung: In einem großen Projekt **mit beschädigter Zeile** dauert ein Befehl 0,3 bis 0,4 s statt höchstens 10 ms (Abschnitt 3); die Leitung nimmt das für v0.1a hin.

## 2. Abnahmepunkte

„Gemeinsame Reihe“: `packages/testing/src/service-contract.ts`. Sie läuft in `packages/host/src/service-contract.test.ts` dreimal: gegen den echten Dienst mit Speicher im Arbeitsspeicher, gegen den echten Dienst auf echter Platte, gegen den Ersatz-Dienst. Alle anderen Dateien ohne Pfad liegen in `packages/host/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt über das Protokoll, schließen, öffnen, gleicher Stand | Gemeinsame Reihe › `shows it byte for byte, also after it was closed and opened again` | erfüllt |
| 2 | Kopie aus `session.changed` gleicht dem Abzug (Eigenschaftstest) | Gemeinsame Reihe › `gives a copy that equals a new snapshot, and the project opens with it` (20 Folgen von bis zu 25 Schritten) | erfüllt |
| 3 | Revision steigt je Ereignis um genau 1 | Der Test-Client (`protocol-client.ts`, `#expectNext`) prüft es bei jedem `session.changed` und `session.reloaded` in jedem Test | erfüllt |
| 4 | Suche nach Kürzel, Titel, Text | Gemeinsame Reihe › Gruppe `the search`, darin `finds every object by its title and by a part of its text`; `packages/core/src/model/search.test.ts` | erfüllt |
| 5 | Ablauf in der gebauten Anwendung über den echten Kanal | `apps/desktop/e2e/service.test.ts` › `builds the sample project, and has it unchanged after a new start`, mit zwei Neustarts, Änderung kurz vor dem Beenden und Änderung von außen | erfüllt |
| 6 | `host` ohne Electron und React | `pnpm check`, Schritt `imports` | erfüllt |
| 7 | Änderung von außen, gemerkte Schritte | `external-changes.test.ts`: 10 Tests mit dem Dienst, 4 mit der reinen Funktion; darin Undo und Redo, ausgelassene Schritte, ein Eigenschaftstest und der gescheiterte Schreibvorgang, der die Platte doch erreicht hat | erfüllt |
| 8 | `projects.restoreBackup` | Gemeinsame Reihe › `go back to a backup, after a copy of what is there now` | erfüllt |
| 9 | `projects.remove` mit und ohne `deleteFiles` | Gemeinsame Reihe › `disappear from the list, …`; `projects.test.ts` › Gruppe `a project that is removed` | erfüllt |
| B10 | Dieselbe Reihe gegen alle drei | siehe oben. Zusätzlich `the service for tests` › `shows the same as the real one: …`: Liste, Abzug, Befunde und Suche für 30 Projekte (Beispiel, Grenzfälle, alle beschädigten, ein leeres) sind in beiden gleich; seit Runde 1 auch nach Befehlen, Undo und Redo | erfüllt |
| B11 | Kein Fehler des Speichers, kein `cause`, kein Pfad in einer Nachricht | `store-errors.test.ts`: alle 16 Fehlerkennungen durch jeden Aufruf und jedes Ereignis, das sie tragen kann, über `structuredClone`; dieselbe Prüfung für die Protokolldatei. Eine Gegenprobe zeigt, dass der Kanal der Tests einen Pfad wirklich mitnähme | erfüllt |
| B12 | Schreibfehler, nichts geht verloren | `saving.test.ts` › Gruppe `if the disk refuses`, darin `nothing is lost at whatever step it happens` (Fehler ab jedem einzelnen Schritt eines Schreibvorgangs) | erfüllt |
| B13 | Beiseitegelegte Zeilen: Stand wie frisch geöffnet | `set-aside-lines.test.ts`: Eigenschaftstest für jede der 25 Proben, die sich öffnen lassen; verglichen werden Modell und Befunde samt Zeilennummern. seit Runde 1 auch nach einer Änderung von außen | erfüllt |
| B14 | Diagnosedatei | `diagnostics.test.ts` (die Liste, `host`); `apps/desktop/src/service/shell.test.ts` › `is a ZIP archive with exactly the files that were given` (packen und wieder entpacken); dazu in der gebauten Anwendung `saves the diagnostics file where the user says, and only then` | erfüllt |
| B15 | Nur über Zugänge; zweimal dieselben Bytes | `repeatable.test.ts`; `pnpm check` | erfüllt |
| B16 | Zeiten | `measure.test.ts` druckt sie auf jedem System | erfüllt, mit der Einschränkung in Abschnitt 3 |
| 13 des Umfangs | `discardUnsaved`; Beenden wartet | `saving.test.ts` › `the project stays open, until the user says that the changes may go`, Gruppe `the end of the application`; `apps/desktop/src/main/end-of-work.test.ts` | erfüllt |

## 3. Prüfbefehle

`pnpm check` lief auf `70944f9` (danach nur Dokumente der Stufe), alles andere auf `c98cb89`:

    $ pnpm check
    ok     types (preload) (3.8 s)
    ok     imports (6.1 s)
    ok     types (pure) (11.1 s)
    ok     types (web) (15.6 s)
    ok     types (node) (17.7 s)
    ok     format (18.1 s)
    ok     types (test) (23.6 s)
    ok     lint (53.0 s)

    $ pnpm test
     Test Files  119 passed (119)
          Tests  4264 passed (4264)
       Duration  214.18s
    24 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:build && pnpm app:self-test && pnpm test:app
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"
     Test Files  4 passed (4)
          Tests  53 passed (53)

Läufe bei GitHub, auf Linux, macOS und Windows bestanden: 50995724780 (`776eac1`) und 50999270046 (`fbc6599`, mit AP7a). Der Lauf auf dem letzten Commit steht in der Abschlussmeldung.

**Zeiten,** Median in Millisekunden aus je 7 Durchgängen, Lauf 50995724780, auf der echten Platte, während die übrigen Tests liefen. Großes Projekt: 5.000 Objekte, 15.000 Verknüpfungen. Gemessen bis zu dem Augenblick, in dem die Antwort zum Fenster unterwegs ist; das Prüfen des Abzugs im Fenster kommt dazu (AP6a: rund 40 ms).

| Was | Grenze | Linux | macOS | Windows |
| --- | --- | --- | --- | --- |
| Beispielprojekt öffnen bis zum Abzug | – | 18 | 17 | 325 |
| Beispielprojekt, Befehl | – | 1 | 1 | 1 |
| Beispielprojekt, Schreiben bis `session.saved` | – | 11 | 13 | 196 |
| Großes Projekt öffnen bis zum Abzug | 1.000 | 380 | 470 | 637 |
| Großes Projekt, Befehl | 10 | 1 | 2 | 1 |
| Großes Projekt, Schreiben (eine Datei) | 100 | 31 | 48 | 55 |
| Großes Projekt, Suche, erstes Mal / danach | 50 | 14 / 5 | 9 / 4 | 16 / 3 |
| Großes Projekt mit einer beschädigten Zeile, öffnen | 1.000 | 321 | 389 | 527 |
| Großes Projekt mit einer beschädigten Zeile, Befehl | 10 | **306** | **373** | **418** |
| Großes Projekt mit einer beschädigten Zeile, Schreiben | 100 | 30 | 37 | **222** |

Die Werte für Windows schwanken in diesem Lauf stark; das kleine Beispielprojekt brauchte dort länger als sonst, weil andere Tests gleichzeitig auf dieselbe Platte schrieben. Das große Projekt ohne Schaden hält alle Grenzen. Beim Befehl im beschädigten Projekt ist fast die ganze Zeit das Zurücklesen, das `01-datenschema.md`, Abschnitt 3, verlangt. AP12 misst ohne Last daneben.

Rohdaten:

    linux, the sample project
    open, until the model is on its way to the window: median 18 ms; raw 37, 13, 18, 10, 11, 18, 37
    command, until the answer is on its way: median 1 ms; raw 8, 4, 1, 1, 1, 1, 1
    writing, until "session.saved": median 11 ms; raw 11, 13, 7, 4, 10, 14, 15
    search: median 0 ms; raw 1, 0, 0, 0, 0, 0, 0
    search again: median 0 ms; raw 1, 0, 0, 0, 0, 0, 0

    linux, a large project
    open, until the model is on its way to the window: median 380 ms; raw 413, 581, 353, 380, 276, 360, 467
    command, until the answer is on its way: median 1 ms; raw 1, 1, 1, 4, 1, 1, 1
    writing, until "session.saved": median 31 ms; raw 82, 31, 40, 29, 28, 28, 33
    search: median 14 ms; raw 24, 14, 10, 7, 15, 14, 10
    search again: median 5 ms; raw 22, 6, 6, 3, 4, 5, 4

    linux, a large project with a damaged line
    open, until the model is on its way to the window: median 321 ms; raw 319, 321, 327, 322, 390, 299, 233
    command, until the answer is on its way: median 306 ms; raw 298, 306, 286, 314, 371, 188, 1382
    writing, until "session.saved": median 30 ms; raw 30, 36, 33, 30, 28, 17, 224
    search: median 8 ms; raw 8, 12, 7, 8, 15, 5, 22
    search again: median 4 ms; raw 6, 3, 2, 4, 4, 2, 27

    darwin, the sample project
    open, until the model is on its way to the window: median 17 ms; raw 21, 35, 23, 14, 9, 17, 12
    command, until the answer is on its way: median 1 ms; raw 3, 1, 1, 1, 0, 1, 0
    writing, until "session.saved": median 13 ms; raw 26, 22, 14, 9, 7, 13, 10
    search: median 0 ms; raw 2, 0, 1, 0, 0, 0, 0
    search again: median 0 ms; raw 2, 0, 0, 0, 0, 0, 0

    darwin, a large project
    open, until the model is on its way to the window: median 470 ms; raw 360, 470, 408, 455, 509, 580, 508
    command, until the answer is on its way: median 2 ms; raw 2, 2, 1, 3, 2, 1, 1
    writing, until "session.saved": median 48 ms; raw 82, 34, 59, 48, 39, 148, 46
    search: median 9 ms; raw 15, 5, 13, 8, 9, 14, 8
    search again: median 4 ms; raw 4, 2, 6, 5, 3, 2, 4

    darwin, a large project with a damaged line
    open, until the model is on its way to the window: median 389 ms; raw 469, 425, 385, 389, 595, 374, 359
    command, until the answer is on its way: median 373 ms; raw 373, 324, 404, 508, 313, 305, 405
    writing, until "session.saved": median 37 ms; raw 42, 43, 30, 62, 29, 29, 37
    search: median 8 ms; raw 8, 8, 8, 8, 7, 13, 6
    search again: median 3 ms; raw 3, 2, 2, 5, 4, 3, 3

    win32, the sample project
    open, until the model is on its way to the window: median 325 ms; raw 1636, 824, 301, 24, 773, 42, 325
    command, until the answer is on its way: median 1 ms; raw 8, 1, 3, 7, 1, 1, 1
    writing, until "session.saved": median 196 ms; raw 652, 342, 23, 289, 19, 94, 196
    search: median 0 ms; raw 2, 1, 1, 0, 0, 0, 0
    search again: median 0 ms; raw 1, 0, 0, 0, 0, 0, 0

    win32, a large project
    open, until the model is on its way to the window: median 637 ms; raw 850, 716, 600, 694, 637, 574, 487
    command, until the answer is on its way: median 1 ms; raw 1, 13, 1, 1, 1, 1, 9
    writing, until "session.saved": median 55 ms; raw 107, 57, 55, 52, 51, 110, 48
    search: median 16 ms; raw 20, 12, 17, 8, 46, 16, 12
    search again: median 3 ms; raw 4, 3, 2, 3, 2, 3, 7

    win32, a large project with a damaged line
    open, until the model is on its way to the window: median 527 ms; raw 527, 455, 461, 581, 690, 524, 997
    command, until the answer is on its way: median 418 ms; raw 401, 410, 805, 511, 539, 414, 418
    writing, until "session.saved": median 222 ms; raw 86, 105, 222, 397, 184, 545, 904
    search: median 15 ms; raw 19, 15, 11, 21, 11, 11, 21
    search again: median 4 ms; raw 4, 4, 4, 4, 4, 2, 4

## 4. Was gebaut wurde

**`packages/host`**

| Datei | Was |
| --- | --- |
| `host.ts` | `createHost(options)` mit `serve(channel)`, `checkForChanges()` (Fenster kommt nach vorn) und `closeProjects()` (Ende der Anwendung; `false`, wenn etwas nicht geschrieben werden konnte, dann bleibt alles offen). Je Projekt eine Warteschlange; Aufrufe zu verschiedenen Projekten halten einander nicht auf |
| `surroundings.ts` | `HostOptions` und die Zugänge: `openStore`, `clock`, `ids`, `timer`, `shell` (Papierkorb, Zeigen, Dateien des Projekts, Diagnosedatei), `log` |
| `project-session.ts` | Modell, Undo und Redo, Befunde, Schreiben spätestens 250 ms nach der ersten ungespeicherten Änderung, neue Versuche nach 1, 2, 5, 10 und dann je 30 s, neu Laden |
| `unsaved-steps.ts` | gemerkte Schritte auf den neuen Stand anwenden |
| `problems.ts` | Fehler des Speichers in Fehler des Protokolls, Feld für Feld |
| `diagnostics.ts`, `journal.ts` | Liste für die Diagnosedatei; Zeilen der Protokolldatei |

**`packages/core/src/model`,** neu (Runde 1): `searchObjects`, `newProject`, `readBack`, `filesToWrite`, `withFiles`. **`packages/protocol`:** dazu `snapshotOf`, `changedEvent`, `asJson`.

**`apps/desktop`:** der Dienst mit seinen Zugängen (`src/service/`: `ids.ts`, `log-file.ts`, `pack.ts`, `shell.ts`, `main-process.ts`); im Hauptprozess `system-tasks.ts` (Papierkorb, Dateiverwalter, Dialog), `end-of-work.ts` (Beenden erst nach dem Schreiben). In `index.ts` nur der Anschluss. Die Projekte liegen im Ordner aus `06-speicher.md`, Abschnitt 1; bei `--user-data-dir` und beim Selbsttest im Ordner des Tests (`data-folder.ts` von AP7a).

**`packages/protocol`:** `session.save`; `app.saveDiagnostics` ohne Pfad, mit `{ saved }`; `projects.close` mit `discardUnsaved`; `file` in `projects.reveal` ist jeder Dateiname ohne Steuerzeichen. `session.reloaded` mit `reason`. Dazu die Zeilen in `02-befehle.md`, Abschnitt 8.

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
| Beschädigte Zeilen nach einem Befehl | alte Zeilennummern, keine wieder geltende Zeile | wie der echte Dienst, mit `session.reloaded` und `damaged-lines` |
| Reihenfolge der Liste | nach dem Anlegen | nach `id`, in beiden |
| Öffnen und Schließen | schrieb die Dateien neu, unbekannte Dateien gingen verloren | ändert nichts; unbekannte Dateien bleiben |

**Nicht nachgebildet,** weil der Ersatz-Dienst keine Platte hat: ungespeicherte Änderungen und Änderungen von außen. Er sendet `session.saveFailed` und `session.reloaded` mit `outside` nur, wenn ein Test es mit `send` verlangt; Ablehnungen kommen mit `failNext`.

### Neue Texte, nach `docs/design.md`, 17.1, abgeleitet

| Schlüssel | Text |
| --- | --- |
| `error.conflict.unsaved-changes` | Can’t close the project: the last changes could not be written. Check that the disk is not full and that no other program uses the project files. |
| `error.not-found.file` | Can’t show the file: it is no longer in the project folder. Show the folder instead. |
| `error.internal.reveal-failed` | Can’t show the project files: the system did not open the folder. Try again. |
| `error.internal.diagnostics-failed` | Can’t save the diagnostics file: it could not be written there. Choose another place. |

Wörtlich aus 15.3: `error.internal.trash-failed`. `error.store.migration-failed` beginnt wörtlich wie 15.3; abgeleitet ist der dritte Satz: „The files from before are in the backup “2026-12-22T08-00-00Z-migration”.“ Der Dialog für die Diagnosedatei schlägt den Namen `Platform-diagnostics-2026-12-22.zip` vor.

### Geänderte Tests

| Test | Was und warum |
| --- | --- |
| `stand-in-service.test.ts` | Reihenfolge von `session.saved` und `session.findingsChanged`, Tageskopie in der Liste, `app.saveDiagnostics` ohne Pfad: Die alten Erwartungen widersprachen dem echten Dienst oder der neuen Form. Der Client und der Aufbau des Beispielprojekts sind in eigene Dateien gezogen |
| `texts.test.ts` | `does not show … the name of a backup` verlangte das Gegenteil von Punkt 11 des Auftrags. Für `ENOSPC` gilt er weiter |
| `migration.test.ts` | erwartet zusätzlich `version` |
| `write-failures.test.ts` (Runde 1) | erwartet die Kennung des Systems nur noch im eigenen Feld, nicht in `message` (Befund 9) |
| `saving.test.ts` (Runde 1), `the work goes on, and the service tries again by itself, …` | Der Test schrieb fest, dass eine neue Änderung auf den nächsten selbsttätigen Versuch wartet (Befund 5). Jetzt prüft er die Abstände ohne neue Änderung |
| `packages/ui`: `window.test.tsx`, `model-copy.test.ts` (Runde 1) | drei Stellen, die `session.reloaded` senden, tragen jetzt das neue Pflichtfeld `reason`; sonst übersetzen sie nicht. Am Produktcode von `ui` ist nichts geändert |
| `search.test.ts` (Runde 1) | nach `packages/core/src/model` gezogen, Erwartungen unverändert |
| `message-cases.ts` | die Formen aus den Punkten 6, 7, 9 und 13 |
| `host.test.ts` | gibt `createHost` die neuen Zugänge |

## 5. Entscheidungen

1. **`session.findingsChanged` kommt nach der Antwort.** Die Regeln brauchen im großen Projekt rund 30 ms, ein Befehl 1 ms (`ap03-bericht.md` rät dazu). Regel 7 ist in Runde 1 entsprechend gefasst.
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

Eine, in Runde 1 geklärt: **Regel 7** in `02-befehle.md`, Abschnitt 8, verlangte in Runde 0 alle Ereignisse vor der Antwort; der Dienst sendete `session.findingsChanged` und das selbsttätige `session.saved` und `session.saveFailed` danach. Der Bericht nannte das nur als Vorschlag und hier fälschlich „Keine“. Die Leitung hat die Regel genauer gefasst; Code und Dokument stimmen jetzt überein.

`06-speicher.md`, Abschnitt 7, verlangt schon, dass `system` nie in eine Nachricht kommt; seit Runde 1 hält der Speicher das auch in den Angaben der Meldung ein. Dateien außerhalb der Tabelle des Auftrags, beide ungeschützt und für die Tests nötig: `packages/testing/package.json` (Einstieg `./service-contract`) und in der `package.json` von `apps/desktop` zusätzlich `@platform/store` und `@platform/testing` unter `devDependencies`.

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

Runde 1, mit Erlaubnis der Leitung: In `eslint.config.mjs` verbietet die Regel für `packages/host/src` jetzt auch `Date`, `Temporal`, `crypto`, `performance` und `Math.random`, wie im Kern. Probe mit einer Datei, die alle vier benutzt (danach gelöscht):

    vorher:  keine Meldung

    nachher:
      2:3  error  Unexpected use of 'Date'. …                       no-restricted-globals
      3:3  error  'Math.random' is restricted from being used. …   no-restricted-properties
      4:3  error  Unexpected use of 'crypto'. …                     no-restricted-globals
      5:3  error  Unexpected use of 'performance'. …                no-restricted-globals

Am Produktcode von `host` war dafür nichts zu ändern.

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
  - Nach `session.reloaded` ist `rev` um 1 höher, Undo und Redo sind leer. Das kommt auch nach einem gewöhnlichen Befehl vor, wenn das Projekt beschädigte Zeilen hat; dann ist `reason` `damaged-lines`. „This project was changed outside Platform“ gilt nur bei `outside`.
  - `session.saveFailed` kommt bei jedem Versuch neu. Es kommt auch, wenn das Neuladen nach einer Änderung von außen scheitert; dann trägt es einen Schlüssel `error.open-project.…`, und „could not be written“ passt nicht.
  - Die Zeilennummern der Befunde gelten für den Stand nach dem nächsten Schreiben, höchstens 250 ms später.
  - Schließt ein anderes Fenster die Sitzung, kommt kein Ereignis; der nächste Aufruf antwortet mit `not-found` (Befund 10, nicht in dieser Stufe).
  - `apps/desktop/e2e/service.test.ts` geht davon aus, dass die Seite beim Laden genau einen Kanal anfordert.
- **AP7b**
  - `packages/ui/src/state/session.ts` wertet `reason` noch nicht aus: Bis dahin erscheint „changed outside“ auch bei `damaged-lines`.
  - Die Reihenfolge von `projects.list` trägt keine Bedeutung; die Oberfläche ordnet selbst.
  - **„Trotzdem beenden“:** Scheitert das Schreiben beim Beenden, bleibt die Anwendung offen, und `endOnlyWhenSaved` (`apps/desktop/src/main/end-of-work.ts`) ruft `onStay`. Dort dem Fenster Bescheid geben. Sagt der Nutzer Ja: `projects.close` mit `discardUnsaved: true`, danach noch einmal beenden. Mehr braucht es nicht.
  - Vor dem Beenden fragen, nicht danach: Hat der Dienst alles geschlossen, sind die Sitzungen zu Ende.
  - Scheitert `projects.close`, steht der Grund als weiterer Text in `issues`.
  - Der Text zum Papierkorb sagt „trash“; unter Windows verlangt das Design „Recycle Bin“. Der Schlüssel allein sagt nicht, auf welchem System er steht.
  - Beim Löschen eines Projekts bleiben seine Sicherungskopien liegen. Ein aus der Liste genommenes Projekt lässt sich mit keinem Aufruf zurückholen.
- **AP11:** Durchsucht werden Kürzel, Titel und Beschreibung (`docs/design.md`, 15.2). Reihenfolge: ganzes Kürzel, ganzer Titel, Anfang des Kürzels, Anfang des Titels, Wortanfang im Titel, sonst im Titel oder Kürzel, Beschreibung. Die Fundstellen zählen im Text, wie er dasteht.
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
- 06:39 Runde 1 begonnen, Stufen-Zweig geholt (`7681059`), Tests zu allen Befunden zuerst
- 06:49 `776eac1` alle Befunde und Zusätze fertig; Lauf 50995724780 auf Linux, macOS und Windows bestanden
- 07:14 `3829bfa` Stufen-Zweig mit AP7a geholt (`10238e6`), alle Prüfungen darauf sauber
- 09:30 `e2be008` Runde 2 begonnen, Stufen-Zweig mit Runde 2 von AP7a geholt
- 09:42 `c98cb89` N1 und N2 behoben, alle Prüfungen sauber
