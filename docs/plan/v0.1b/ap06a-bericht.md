# Bericht AP6a Dienst und Protokoll für Dateien

| | |
| --- | --- |
| Zweig | `ap/v0.1b/06a-dienst` |
| Geprüfter Commit | `c0a5a5f` (Runde 0: `a24f92a`) |
| Basis | `stufe-v0.1b` bei `7b8a98f`, dazu `5f4ffac` (L-96) hineingeholt |
| Runde | 1 |
| Modell | Opus, hoch |

## 1. Ergebnis

Fertig: Alle sieben Abnahmepunkte sind erfüllt, auf Linux, Mac und Windows, und die Korrekturrunde 1 ist abgeschlossen. Sie hat einen Fehler im Adapter aus AP5a gefunden und behoben: Am Mac blieb das endgültige Löschen einer Datei unbemerkt, die die Anwendung selbst benannt hatte. Die Schale und die Oberfläche fehlen noch, wie geplant (AP6b, AP7, AP8). Die gebaute Anwendung verhält sich bis dahin wie vorher.

## 2. Abnahmepunkte

Kurznamen: „Testreihe“ ist `packages/testing/src/service-files-contract.ts`. Sie läuft in `packages/host/src/service-files.test.ts` mit vier Diensten: im Arbeitsspeicher wie unter Linux, im Arbeitsspeicher wie am Mac ohne Kennungen, auf der echten Platte des Rechners und mit dem Ersatz-Dienst der Oberflächen-Tests.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jede Nachricht geprüft; Tabellen gegen den Code | `protocol/src/messages.test.ts` (jeder Fall aus `message-cases.ts`, auch jeder falsche); `testing/src/protocol-document.test.ts` (Aufrufe und Ereignisse, mit den Tabellen für Dateien) | erfüllt |
| 2 | Ereignis bei Änderung außerhalb; Kopie gleich frischem Abzug; Zufallstest | Testreihe, „what happens outside of the application“ (vier Fälle, drei davon am Ende gegen einen frischen Abzug verglichen); `host/src/files-random.test.ts`, „nothing ever comes apart“ (zwei Fassungen, je 60 Folgen mit 10 bis 40 Schritten, Vergleich nach jedem Schritt) | erfüllt |
| 3 | Echte Platte, drei Systeme; 2.000 Dateien in 1 s | Testreihe „on the disk of this computer“; `host/src/files-restart.test.ts`; `apps/desktop/e2e/files-service-speed.test.ts` | erfüllt (je System in `ap06a-messwerte.md`, Abschnitt 1; umbenannt, bis das Modell es weiß: 233,8, 257,1, 274,0 ms auf Linux, Windows, Mac) |
| 4 | Papierkorb, nie endgültig | Testreihe „deletes into the trash…“, „replaces a file…“; `project-files.test.ts`, „if the system refuses the trash“ (drei Fälle); `testing/src/service-code.test.ts` (sucht im Code des Dienstes) | erfüllt |
| 5 | Kein Pfad des Rechners | `host/src/no-computer-paths.test.ts`: alle Nachrichten, das Protokoll und die Diagnosedatei eines Ablaufs mit allen Aufrufen für Dateien | erfüllt |
| 6 | Beispielprojekt mit Dateien über das Protokoll; das Prüfwerkzeug rechnet nach | Testreihe „builds the sample project with its files and web links, down to the byte“; `host/src/acceptance.test.ts`; `tools/handmodell-check` (`check.ts`, Selbsttest) | erfüllt |
| 7 | Nacheinander; Abgleich während `files.add` | `project-files.test.ts`, „no comparison sees a part of them, although a hint comes in the middle“ | erfüllt |

Weitere verlangte Tests:

| Verlangt in | Test |
| --- | --- |
| Umfang 2: `relink` und `updateFromDisk` nie mit Herkunft `user` | `files-random.test.ts` prüft es an jedem Ereignis; `internal-commands.test.ts`, „can neither run nor preview …“, „cannot say where a command comes from“ |
| Umfang 4: Antwort gilt für den gezeigten Stand | `project-files.test.ts`, „is asked again if the chosen file has changed since it was shown“ |
| Umfang 9: Verlegen | `projects-place.test.ts` (17 Tests, darunter je Grund einer); `store/src/usual-folder.test.ts` (5) |
| Umfang 10: `RETRY_AFTER_MS` | `projects-service.test.ts` nimmt beide Zahlen aus `@platform/host` und scheitert, wenn die längste Pause kürzer wird als der längste Schritt |
| Umfang 11: Nachtragung bei vollen Stapeln | `files-service-speed.test.ts`, „entering a change of a file when all 200 steps hold it“ |
| Umfang 12: ein `WorkFolder` je Projekt | `project-files.test.ts`, „opens the folder once, however many windows there are, and again only when it is free“ |
| Umfang 12: `remember` scheitert | `project-files.test.ts`, „writes into the log that nothing could be remembered, without a path, and goes on“ |
| Umfang 12: Laufwerk | `artifacts/src/node-disk.test.ts` (scheitert ohne den Vergleich) |
| Undo des Aufnehmens, Undo des Löschens | Testreihe „copies and adds them by their type…“ (danach „Not added“) und „deletes into the trash…“ (danach „Missing“, bis die Datei zurückliegt) |

**Gegenproben:** 38 Stellen einzeln aus dem Dienst genommen, bei jeder scheitert mindestens ein Test (`ap06a-messwerte.md`, Abschnitt 2). Acht davon bemerkte zuerst keiner: fünf fand ich selbst, drei der Prüf-Agent.

## 3. Prüfbefehle

### Runde 1

Ausgeführt auf Commit `c0a5a5f`, Rechner der Sitzung (Linux), 02.01.2027. Danach kamen nur dieser Bericht und die Messwerte dazu.

    $ pnpm test
     Test Files  205 passed (205)
          Tests  8012 passed (8012)
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  34 passed (34)
          Tests  426 passed (426)

| Befehl | Beginn (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 06:28:06 | 83 s | sauber |
| `pnpm test` | 06:29:29 | 302 s, davor 1.126 s an der Sperre | bestanden |
| `pnpm app:build` | 06:53:17 | 7 s | gebaut |
| `pnpm app:self-test` | 06:53:24 | 1 s | bestanden |
| `pnpm test:app` | 06:53:25 | 1.213 s | bestanden |

Dieselben fünf Läufe auf `81435bb` ab 05:44 bestanden ebenfalls (8.008 und 426 Tests).

**GitHub, Lauf 53260196180 auf `c0a5a5f`:** bestanden auf Linux, Windows und Mac.

| | Linux | Windows | Mac |
| --- | --- | --- | --- |
| `pnpm test` | 8.012 | 7.982 | 8.001 |
| `pnpm test:app` | 426 | 426 | 432 |

| Median in ms | Linux | Windows | Mac | Grenze |
| --- | --- | --- | --- | --- |
| Öffnen, mit Dateidienst | 448,6 | 382,7 | 356,2 | 1.000 |
| Öffnen, ohne Dateidienst | 467,6 | 393,2 | 364,1 | 1.000 |
| Vom Öffnen, bis der Dateizustand da ist | 554,8 | 478,8 | 429,9 | 1.000 |
| Außerhalb umbenannt, bis das Modell den neuen Pfad hat | 241,2 | 241,8 | 345,2 | 1.000 |
| Verschoben, 200 volle Schritte | 5,5 | 4,2 | 4,1 | 10 |
| Geändert, 200 volle Schritte | 5,3 | 4,0 | 3,7 | 10 |

Die Zeilen dazu stehen in `ap06a-messwerte/dienst-runde-1.log.txt`.

### Runde 0

Ausgeführt auf Commit `a24f92a`, Rechner der Sitzung (Linux), 02.01.2027.

    $ pnpm check
    ok     types (test) (37.6 s)
    ok     lint (72.5 s)

    $ pnpm test
     Test Files  203 passed (203)
          Tests  7799 passed (7799)
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  34 passed (34)
          Tests  426 passed (426)

| Befehl | Beginn (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 03:35:25 | 73 s | sauber |
| `pnpm test` | 03:36:38 | 295 s | bestanden |
| `pnpm app:build` | 03:41:33 | 7 s | gebaut |
| `pnpm app:self-test` | 03:41:40 | 1 s | bestanden |
| `pnpm test:app` | 03:41:41 | 1.269 s | bestanden |
| `pnpm test:app` | 04:02:50 | 1.262 s | bestanden |

**GitHub, Lauf 53243522847 auf `a24f92a`:** bestanden auf Linux, Windows und Mac.

| | Linux | Windows | Mac |
| --- | --- | --- | --- |
| `pnpm test` | 7.799 | 7.769 | 7.788 |
| `pnpm test:app` | 426 | 426 | 432 |

**Messwerte je System** (Median in ms, Lauf 53243522847 auf `a24f92a`):

| Median in ms | Linux | Windows | Mac | Grenze |
| --- | --- | --- | --- | --- |
| Öffnen, mit Dateidienst | 361,7 | 544,4 | 467,6 | 1.000 |
| Öffnen, ohne Dateidienst | 364,7 | 543,8 | 458,4 | 1.000 |
| Vom Öffnen, bis der Dateizustand da ist | 437,3 | 719,9 | 562,8 | 1.000 |
| Außerhalb umbenannt, bis das Modell den neuen Pfad hat | 233,8 | 257,1 | 274,0 | 1.000 |
| Verschoben, 200 volle Schritte | 4,1 | 6,1 | 3,7 | 10 |
| Geändert, 200 volle Schritte | 4,0 | 6,1 | 4,0 | 10 |

Frühere Läufe auf diesem Zweig waren rot; die Ursachen stehen in Abschnitt 12.

## 4. Was gebaut wurde

- **`protocol`:** 17 Aufrufe `files.*` und vier `app.*` für den Ort der Projekte, die Ereignisse `files.changed`, `files.progress` und `app.moveProgress` (`files.ts`, `methods.ts`, `topics.ts`). Ein Pfad in einer Nachricht muss mit `files/` beginnen; ein Pfad des Rechners kommt so in keiner Richtung durch. Ausnahme, wie festgelegt: das Ergebnis von `app.projectsFolder`.
- **`host`:** `ProjectFiles` (die Reihe je Projekt und der Lauf), `FileActions` (aufnehmen, anlegen, umbenennen, verschieben, löschen, Rückfrage beantworten), `file-adding.ts` (Dateien von außen), `ProjectsPlace` (Ort der Projekte). Öffentlich neu: `FilesShell`, `RETRY_AFTER_MS`; `workFiles` und `Shell.files` sind freiwillige Angaben.
- **`testing`:** der Ersatz-Dienst kann alle neuen Aufrufe (`StandInProject.workFiles`, `filesOf`, `choose`, `drop`, `system`); `FilesComputer` und `openFilesPlace` für Tests des Dienstes mit Dateien; `loadSampleFiles()`, `loadSampleWithoutFiles()`; `placeNames` für Tests ohne Node.
- **`store`, `core/ports`:** nur `useUsualFolder` (L-96).
- **`artifacts`:** der bestellte Vergleich des Laufwerks; in Runde 1 der andere Weg zu einem Namen am Mac (L-104).

## 5. Entscheidungen

| Was | Warum | Anders ginge es so |
| --- | --- | --- |
| `replaced` in der Antwort von `files.add` nennt auch Artefakte, die ihre fehlende Datei zurückbekommen | Auch dort bleibt das Artefakt, und nur seine Datei ist neu | eigenes Feld |
| Liegt genau diese Datei schon da, wird nichts kopiert, und `skipped` nennt `already-there` | Sonst entstünde eine zweite gleiche Datei | – |
| Zwei gleiche Namen in einer Auswahl: Der zweite bekommt eine Zahl | Keine von beiden geht verloren | nachfragen |
| Ein Ordner oder ein Zwilling am Ziel lässt sich nicht ersetzen (`name-taken`) | Der Nutzer meint eine Datei, keinen Ordner | – |
| Scheitert der Papierkorb bei der zweiten von mehreren Ersetzungen, ist die erste ganz ersetzt und der Rest unverändert | Zurücknehmen hieße, aus dem Papierkorb zu holen; das kann die Anwendung nicht | – |
| `app.moveProjects` antwortet nach `app.cancelMove` mit `conflict` | wie `files.add` nach `files.cancel` | – |
| `files.cancel` einer unbekannten Auswahl antwortet ohne Fehler | Sie ist weg, und das wollte der Aufruf | – |
| Vor dem Verlegen wartet der Dienst, bis die Ordner geschlossener Projekte frei sind | Windows gibt nichts in den Papierkorb, was noch überwacht wird | – |

## 6. Abweichungen von docs/architecture/

Keine im Verhalten. **Sätze zum Nachtragen:**

1. `06-speicher.md`, Abschnitt 8, `FileStatus`: `problem?: { code: string; message: TextRef }` statt `message: string`. Wie bei jeder Meldung geht ein Verweis auf einen Text durch das Protokoll, nicht der Text.
2. `02-befehle.md`, Abschnitt 8, Regel zu den Reihen: „`files.cancel` läuft neben der Reihe; sonst käme ein Abbruch erst nach dem Kopieren an.“
3. `06-speicher.md`, Abschnitt 8, „Solange die Anwendung läuft“. Den Satz schreibt die Leitung. Zwei Grenzen gehören hinein:
   - Die Bibliothek fasst Ereignisse zusammen und lässt weg, was sie zusammen als angelegt und als gelöscht sieht. Hat der Dienst die Datei dazwischen gelesen, gilt sie als vorhanden, bis zum nächsten Hinweis, zur nächsten Dateiaktion oder bis das Fenster nach vorn kommt. Das folgt aus dem Quelltext der Bibliothek und einem Versuch unter Linux mit künstlich verspäteter Überwachung; auf einem echten System beobachtet hat es niemand.
   - Am Mac: „Hat oder hatte eine Datei einen zweiten Namen (harte Verknüpfung), meldet das System ihr endgültiges Löschen nicht; der Dienst bemerkt es erst beim nächsten Lesen. Umbenennen, Verschieben (auch in den Papierkorb), Ändern und Speichern meldet es.“ Nach der Behebung betrifft das nur Dateien, denen jemand anderes einen zweiten Namen gegeben hat. Gemessen ist „hatte“; „hat“ ist daraus geschlossen.
4. Der Ersatz im Arbeitsspeicher wich noch an einer sechsten Stelle ab: Eine Kopie trug die Zeit von jetzt statt der des Originals. Angeglichen; der Fall „is as old as its original“ in `files-contract.ts` läuft gegen Ersatz und Adapter.
5. `02-befehle.md`, Abschnitt 8, `files.add`: `replaced` nennt auch Artefakte, die ihre fehlende Datei zurückbekommen haben. `skipped` kennt den Grund `already-there`: Genau diese Datei liegt schon da und hat ein Artefakt.
6. `02-befehle.md`, Abschnitt 8, `app.moveProjects`: Nach `app.cancelMove` antwortet der Aufruf mit `conflict`.
7. `02-befehle.md`, Abschnitt 8, `files.register`: Wird eine der Dateien noch geschrieben, antwortet der Aufruf mit `conflict`.
8. `02-befehle.md`, Abschnitt 8, `files.add`: Verletzt `placement.folder` die Regeln für `path`, lehnt der Aufruf ab, bevor etwas kopiert ist, mit denselben Worten wie `files.move` (K8).
9. `02-befehle.md`, Abschnitt 8, `files.progress` und `app.moveProgress`: „höchstens zehnmal je Sekunde, dazu immer der letzte Stand, auch wenn er früher kommt“ (K7).
10. `06-speicher.md`, Abschnitt 8, „Umbenennen, ohne je zu ersetzen“, Fassung nach dem Code: „Node hat dafür keinen Aufruf. **Linux und Windows:** Eine Datei bekommt zuerst einen zweiten Namen (das scheitert, wenn dort etwas liegt) und verliert dann den alten; dabei kann nichts ersetzt werden. **Mac:** Eine Datei, die einmal einen zweiten Namen hatte, meldet dort ihr Löschen nicht mehr. Deshalb hält eine leere Datei den Platz, und die fertige Datei wird darüber umbenannt. Die leere Datei ist der zweite Name ihrer Markierung (`*.place.platform-part`). Unmittelbar vor dem Umbenennen prüft die Anwendung, dass am Platz noch diese Datei liegt: leer, mit derselben Dateinummer und demselben Laufwerk. Sonst lehnt sie ab und lässt liegen, was dort liegt. Es bleibt ein Fenster zwischen dieser Prüfung und dem Umbenennen, zwei Aufrufe hintereinander: Was jemand genau dann unter diesem neuen Namen ablegt oder in die leere Datei schreibt, geht verloren. **Denselben Weg** gehen Ordner unter Windows und, auf jedem System, Dateien, wo das Dateisystem keinen zweiten Namen kennt (etwa exFAT); dort prüft die Anwendung nur, ob die Datei noch leer ist.“

**Geprüft und nicht gebaut (Frage der Leitung zu Satz 3):** Der Dienst könnte rund 1 s nach jeder eigenen Dateihandlung noch einmal lesen. Aufwand: etwa 20 Zeilen und zwei Tests. Kosten bei 2.000 Dateien: ein Lesen mehr je Handlung (36 bis 114 ms, `files-speed.test.ts` bei GitHub). Nutzen: klein. Am Mac hätte es nicht geholfen, denn dort blieb das Löschen auch nach 3 s aus. Die Leitung ist dem Rat gefolgt, es zu lassen.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Der echte Papierkorb, das Öffnen in Programmen, die Dialoge und gezogene Dateien: Hier antwortet ein Ersatz (AP6b).
- Die gebaute Anwendung mit Dateidienst: Sie startet ihn erst mit AP6b.
- Netzlaufwerk und Speicherstick mit dem Dienst. Nachgestellt ist nur, dass die Überwachung nicht startet und dass das Lesen scheitert.
- Warum am Mac nichts kommt, wenn eine Datei mit früherem zweitem Namen gelöscht wird: ob das System schweigt oder die Bibliothek aussortiert.
- Was der Mac bei einer Datei meldet, die gerade zwei Namen hat. Gemessen sind nur solche, die einen hatten.
- Das Fenster am Mac zwischen Prüfung und Umbenennen. Es ist beschrieben, nicht gemessen, und kein Test kann es schließen.
- Drei Stellen prüfte bis zur Runde 1 kein Test, gefunden hat sie erst der Prüf-Agent: das Gedächtnis nach einem abgelehnten Lauf, das Lesen nur der betroffenen Ordner, die fehlende Protokollzeile bei `files.read`. Jetzt gibt es je einen (K2, K3, K5).
- Die neuen Texte hat der Nutzer nicht gesehen (Liste unten).

## 9. Für die Nachbarn

- **AP6b:** `createHost` nimmt `workFiles: createWorkFiles()` und `shell.files: FilesShell`. Fehlt eines davon, lehnt der Dienst die Dateiaufrufe ab, und alles andere läuft. `open` antwortet `shown`, wenn die Datei ein Programm ist und nur gezeigt wurde. `takeDropped` gibt je Token einmal Pfade. Jede Aufgabe bekommt den Projektordner und den Pfad, wie die Platte ihn schreibt (am Mac auch in zerlegter Form). `host.checkForChanges()` gehört an „Fenster kommt nach vorn“; es fängt auf, was die Überwachung verschweigt.
- **AP7a:** Die Liste des Fensters (`apps/desktop/src/renderer/module-models.ts`) um `resources` ergänzen und danach in `apps/desktop/e2e/showcase/open-showcase.ts` die Zeile `moduleModels = [...modelsOfWindow, resourcesModel]` wieder entfernen. Der Kommentar in `module-models.ts` („host has the same list“) stimmt seit AP4a nicht.
- **AP7a, die Rückfrage im Ersatz-Dienst:** `service.filesOf(projectId).ask(artifact, 'missing' | 'replaced', paths)`, und zwar bevor der Test die Dateien ändert; gezeigt werden nur Kandidatinnen, die es gibt. Zwillinge erkennt der Ersatz selbst. Eine veraltete Antwort entsteht mit `saveUnnoticed(path, content)`: Der Dienst weiß dann noch nichts davon und lehnt ab. Von selbst fragt der Ersatz sonst nie; was außerhalb umbenannt wird, erkennt er immer.
- **AP7a und AP7b, drei zu allgemeine Sätze:** Ein Schlüssel dient mehreren Aufrufen, deshalb nennt der Satz die Aktion nur ungefähr. „Can’t use “…”: … Choose another one.“ (`project-file`) kommt auch beim Löschen einer Datei, die schon weg ist. „Can’t continue: …“ (`file-changed`) kommt bei der Rückfrage und beim Ersetzen. „Can’t change the projects: …“ (`projects-moving`) kommt auch beim Öffnen eines Projekts. Wer den Bildschirm baut, entscheidet, ob der Aufruf dort einen eigenen Satz braucht.
- **AP7b, Fortschritt:** Der letzte Stand kommt immer, vor der Antwort. Bricht das Kopieren oder Verlegen ab, kommt keiner mehr.
- **AP7b:** Die Oberfläche abonniert `app.moveProgress` über `ServiceClient.on('app.moveProgress', listener)` in `packages/ui/src/service-client.ts`. Der Weg existiert schon; AP7b muss ihn nur benutzen.
- **AP7a, AP7b, AP8:** Der Ersatz-Dienst hat nur dann Dateien, wenn das Projekt `workFiles` mitbekommt, oder für neue Projekte mit `newProjectsHaveFiles`.
- **AP8:** Mit den Dateien zeigt der Inspector am Beispielprojekt eine weitere Gruppe „Files“. `inspector.test.tsx` lädt deshalb das Beispielprojekt ohne Dateien; AP8 braucht für die Gruppe eigene Tests.
- **Tests auf echter Platte:** Löscht ein Test außerhalb eine Datei, die er eben erst über den Dienst aufgenommen hat, wartet er vorher wie K4 eine Sekunde. Sonst kann die Bibliothek beides zusammenfassen und nichts melden. Liegt die Datei von Anfang an da, entfällt das.

## 10. Geänderte bestehende Dateien (Tests und ihre Hilfen)

| Datei | Vorher | Nachher | Warum | Freigabe |
| --- | --- | --- | --- | --- |
| `core/src/model/sample-projects.test.ts` | 60 Objekte, 110 Verknüpfungen, 10 Dateien | 70, 121, 11 | Beispielprojekt | Auftrag, Abschnitt 5; L-96 |
| `store/src/files-on-disk.test.ts`; `testing/src/store-contract.ts` (dreimal); `testing/src/service-contract.ts` (dreimal); `ui/src/projects/projects.test.tsx` (dreimal) | 60 | 70 | ebenso | Auftrag, Abschnitt 5; L-96; `projects.test.tsx` auch Nachricht der Leitung (3a) |
| `host/src/sample-project.test.ts` | 60, 110; ohne Artefakte | 70, 121; Artefakte werden aufgenommen | ebenso | Auftrag, Abschnitt 5 |
| `host/src/acceptance.test.ts` | 60; ohne Dateien | 70; baut auch die Dateien und vergleicht Größe und Hash | Abnahmepunkt 6 | Auftrag, Abschnitt 5 |
| `modules/architecture/src/engine/element-commands.test.ts` | 64 Verknüpfungen (zweimal), 4 | 67 (zweimal), 5 | Verknüpfungen `has-file` | Leitung, Nachricht (3a) |
| `modules/resources/src/engine/artifact-commands.test.ts` | `loadSampleProject()` | `loadSampleWithoutFiles()` | legt selbst Artefakte an | Leitung, Nachricht (3b) |
| `ui/src/inspector/inspector.test.tsx` | `loadSampleProject()` | `loadSampleWithoutFiles()`, Erwartungen gleich | Gruppe „Files“, siehe AP8 | Leitung, Antwort zu `3b5a586` |
| `ui/src/inspector/link-choices.test.ts` | `fixedId(950)` | `fixedId(950_000)` | Die Kennung stieß mit dem Zähler des Ersatz-Dienstes zusammen | Leitung, Nachricht (3a) |
| `core/src/engine/undo-bytes.test.ts` | ändert Titel und Beschreibung an 60 Objekten | ändert die Beschreibung an 70, den Titel nur, wo er nicht verwaltet ist | Den Titel eines Artefakts setzt `object.update` nicht. Kein Objekt fällt heraus | Leitung, Nachricht (3b) |
| `testing/src/stand-in-service.test.ts` | baut das Beispielprojekt ohne Artefakte | baut ohne Dateien, zählt Objekte am ganzen Projekt | Der Nachbau in diesem Test läuft ohne Dateien | Auftrag, Abschnitt 4 (`testing`) |
| `testing/src/protocol-document.test.ts` | Tabellen von v0.1a | dazu die zwei Tabellen für Dateien | Abnahmepunkt 1 | Auftrag, Umfang 3 |
| `testing/src/files-contract.ts` | – | fünf neue Fälle aus Umfang 12, dazu „is as old as its original“ (K11) und acht zum Melden nach einer eigenen Dateihandlung (L-104); `Hands.write` nimmt auch Bytes, neu `Hands.setModified` und `FilesPlace.pass` | Umfang 12, K11, L-104 | Auftrag, Umfang 12; L-102; L-104 |
| `testing/src/memory-files.test.ts` | – | drei neue Fälle (Windows-Pfad, Großschreibung, Zeit der Kopie); Hilfen nach `memory-hands.ts` gezogen | Ersatz | Auftrag, Umfang 12 |
| `protocol/src/message-cases.ts` | Fälle der Aufrufe von v0.1a | dazu 227 Zeilen für die neuen Aufrufe und Ereignisse, keine geändert | Abnahmepunkt 1 | Auftrag, Abschnitt 4 (`protocol`) |
| `testing/package.json` | – | zwei Einstiege (`./files-place`, `./service-files-contract`) | für Tests in `host` | Auftrag, Abschnitt 4 |
| `artifacts/src/interruption.test.ts` | ein Weg zu einem Namen | „copying“, „moving“ und „a file that comes to the place“ laufen mit beiden Wegen; neun neue Fälle; mit dem Weg des Mac kommt der Schritt `rename` dazu | Behebung am Mac | L-104 |
| `artifacts/src/work-files.test.ts` | Testreihe des Ports einmal | dazu einmal mit dem Weg des Mac | ebenso | L-104 |
| `artifacts/src/identifier.test.ts` | nachgestellter Status ohne Laufwerk | `drive: 1n` | neues Feld in `Status` | L-104 |
| `host/src/internal-commands.test.ts` | – | ein neuer Fall | Umfang 2 | Auftrag, Umfang 2 |
| `host/src/text-keys.test.ts` | Texte des Dienstes | dazu die zum Verlegen | neue Texte | Auftrag, Umfang 9 |
| `host/src/store-errors.test.ts` | – | `useUsualFolder` im nachgestellten Speicher | sonst übersetzt er nicht | folgt aus L-96 |
| `apps/desktop/e2e/acceptance.test.ts` | Vergleich mit dem Beispielprojekt | Vergleich ohne Dateien und Verweise | so im Auftrag | Auftrag, Abschnitt 3 und 4 |
| `apps/desktop/e2e/projects-service.test.ts` | 5 Fehlschläge, 30 s, 40 s als Zahlen | aus `RETRY_AFTER_MS` | Umfang 10 | Auftrag, Umfang 10 |
| `apps/desktop/e2e/graph-actions.test.ts` | 64 links | 67 links | Am Mainboard und seinen Teilen hängen drei `has-file`; der Dienst der Musterseite kennt sie seit L-99 | L-100 |
| `apps/desktop/e2e/showcase/open-showcase.ts` | Dienst mit drei Modulen | mit vier, wie der echte | siehe Abschnitt 12 | L-99 |
| Hilfen in `testing/src` ohne eigene Erwartungen | | `files-on-disk.ts`, `imaginary-disk.ts`, `memory-files.ts`, `sample-over-protocol.ts`, `sample-projects.ts`, `stand-in-projects.ts`, `stand-in-service.ts`, `text-refs.ts`, `index.ts` | Ersatz-Dienst und Beispielprojekt | Auftrag, Abschnitt 4 (`testing`) |

Außerhalb der Tests geändert: `packages/artifacts/src/node-disk.ts` mit `node-disk.test.ts` (L-95), `moving.ts`, `disk.ts` und `node-disk.ts` (L-104), `useUsualFolder` in `core/ports` und `store` (L-96), Typen in `ui/src/state/session.ts` (L-97). L-98 (Paket AP5c) betrifft dieses Paket nicht.

`docs/handmodell/README.md`, seine Datendateien und `tools/handmodell-check/` (`build.ts`, `check.ts`, `selftest.ts`, `tangara.ts`, `README.md`, neu `files.ts`): das erweiterte Beispielprojekt, und `https://` allein ist keine Adresse mehr.

## 11. Dateien außerhalb von Abschnitt 4 des Auftrags

| Datei | Freigabe |
| --- | --- |
| `packages/ui/src/state/session.ts`: nur Typen. Der Abonnent einer Sitzung nimmt nur noch Ereignisse mit `sessionId` | L-97 |
| `packages/core/src/ports/project-store.ts`, `packages/store/src/project-store.ts`, `packages/store/src/usual-folder.test.ts` | L-96 |
| `apps/desktop/e2e/showcase/open-showcase.ts` | L-99 |
| `apps/desktop/e2e/graph-actions.test.ts` (eine Zahl) | L-100 |
| `packages/artifacts/src/moving.ts`, `disk.ts`, `node-disk.ts`, `interruption.test.ts`, `work-files.test.ts`, `identifier.test.ts` | L-104 |
| `packages/core/src/ports/work-files.ts` (ein Kommentar) | Nachtrag der Leitung zu L-104 |
| Zahlen und Ladefunktionen in `packages/core`, `packages/store`, `packages/modules`, `packages/ui` | Tabelle oben; Freigabe der Leitung |

## 12. Die roten Läufe bei GitHub und ihre Ursachen

**Windows rot auf `328eaaa`** (42 Tests „in memory“). Nur der Ersatz: Die gedachte Platte suchte den Ordner über einem Pfad am letzten „/“, und `C:\data\projects\…` hat keinen. Behoben, mit einem Test, der auf jedem System einen Windows-Pfad nimmt.

**Mac rot auf `3b5a586` und auf `7dfdc2d`** (je ein Test auf echter Platte: eine aufgenommene Datei wird außerhalb gelöscht, und der Dienst erfährt es nie). Das war ein Fehler im Adapter aus AP5a; gefunden hat ihn K4.

- Der Adapter gab einer Datei ihren Namen als zweiten Namen und nahm den ersten weg (`link`, `unlink`), damit nie eine fremde Datei ersetzt wird.
- Am Mac meldet die Überwachung das endgültige Löschen einer solchen Datei nie mehr, auch nicht nach einem neuen Start. Verschieben (so geht der Papierkorb), Umbenennen, Ändern und Speichern meldet sie. Betroffen waren also `rm`, Programme, die selbst löschen, und vermutlich Git.
- Belegt am Mac mit zwei Messungen und 66 Fällen (`ap06a-messwerte.md`, Abschnitt 4). Unter Linux und Windows kam in allen Fällen eine Meldung.
- Meine erste Erklärung für `3b5a586`, das Bündeln der Bibliothek, ist durch nichts belegt. Der zweite Name allein erklärt den Lauf: Auch dort wurde eine gerade aufgenommene Datei endgültig gelöscht.
- Behoben in `81435bb` (L-104): Am Mac hält eine leere Datei mit Markierung den Platz, und die fertige Datei wird darüber umbenannt. Welches Fenster bleibt, steht in Abschnitt 6, Nr. 10.
- Nach der Behebung besteht K4 am Mac, dazu alle neuen Vertragsfälle (Läufe 53255656027 und 53260196180).

In `d11befd` hatte ich wegen der falschen Erklärung drei Tests umgestellt: Was sie außerhalb löschen, liegt seitdem von Anfang an da. Ich habe das so gelassen. K4 und die Vertragsfälle prüfen jetzt genau den Fall, den diese drei nicht mehr prüfen.

**Linux und Windows rot auf `3b5a586`** (`showcase.test.ts`, `context-menu.test.ts`). Der Ersatz-Dienst der Musterseite kannte das Modul `resources` nicht und meldete zwölf Befunde: elf Zeilen von `links.jsonl` mit fremdem Typ und die unbekannte Datei `artifacts.jsonl`. Keiner betraf eine fehlende Datei. Behoben in `open-showcase.ts`.

**Alle drei Systeme rot auf `d11befd`** (`graph-actions.test.ts`, eine Zeile): die Folge davon. Der Dialog zum Löschen zählt jetzt die drei Verknüpfungen zu Dateien mit, 67 statt 64 (L-100). Der Mac-Test bestand in diesem Lauf.

## 13. Neue Texte, alt und neu

36 Sätze aus `packages/texts/src/projects-place.ts` und `errors.ts`, angeglichen an `docs/design.md`, 15.3 und 17.1 (K12). `refusals.test.ts` hält die Form fest: „Can’t ‹Aktion›: ‹Grund›.“, höchstens zwei Sätze, kein „drive“.

| Schlüssel | Alt | Neu |
| --- | --- | --- |
| `error.conflict.projects-moving` | The projects are being moved. Try again when this is done. | Can’t change the projects: they are being moved. Try again when this is done. |
| `error.move-projects.project-open` | A project is open. Close it first. | Can’t change the projects folder: a project is open. Close it first. |
| `error.move-projects.projects-folder-missing` | The projects folder is not there. Connect its drive, or use the usual folder again. | Can’t find the projects folder: its disk may not be connected. Connect it, or use the usual folder again. |
| `error.move-projects.folder-not-empty` | The folder is not empty. Choose an empty folder or a new one. | Can’t move the projects: the folder is not empty. Choose an empty folder or a new one. |
| `error.move-projects.folder-overlaps` | The folder overlaps with the present one or belongs to Platform. Choose another one. | Can’t move the projects: the folder overlaps with the present one or belongs to Platform. Choose another one. |
| `error.move-projects.folder-not-usable` | Nothing can be written to this folder. Choose another one. | Can’t move the projects: nothing can be written to this folder. Choose another one. |
| `error.move-projects.projects-changed` | Another program changed the project files in the meantime. Nothing was moved. Close that program and try again. | Can’t move the projects: another program changed their files in the meantime. Close that program and try again. |
| `error.move-projects.copy-incomplete` | The copy was not complete. Nothing was moved. Try again. | Can’t move the projects: the copy was not complete. Try again. |
| `error.move-projects.cancelled` | Moving the projects was stopped. They stay where they were. | unverändert |
| `error.move-projects.disk-failed` | The project files could not be copied. Nothing was moved. Check that both disks are connected and not full. | Can’t move the projects: their files could not be copied. Check that both disks are connected and not full. |
| `error.move-projects.unexpected` | Platform ran into an unexpected error. Nothing was moved. | Can’t move the projects: Platform ran into an unexpected error. Try again. |
| `move-projects.old-folders-kept.not-safe-yet` | The projects were moved. The old folders are still there, because the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself. | The projects were moved, but the old folders are still there: the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself. |
| `move-projects.old-folders-kept.trash-failed` | The projects were moved. Some of the old folders could not go to the trash. Delete them yourself. | The projects were moved, but some of the old folders could not go to the trash. Delete them yourself. |
| `error.internal.files-unavailable` | The files of the project are not available. Start Platform again. | Can’t use the files of the project: they are not available. Start Platform again. |
| `error.internal.files-not-readable` | The files of the project could not be read. Check that their drive is connected. | Can’t read the files of the project: their folder does not answer. Check that its disk is connected. |
| `error.internal.files-failed` | The file could not be read or written. Nothing was changed. | Can’t use the file: it could not be read or written. Check that its disk is connected. |
| `error.internal.disk-full` | The disk is full. Nothing was changed. Free some space and try again. | Can’t save the files: the disk is full. Free some space and try again. |
| `error.internal.not-permitted` | The system did not allow the change. Check who may write to the file and its folder. | Can’t change the files: the system does not allow it. Check who may write to the file and its folder. |
| `error.internal.file-trash-failed` | Can’t move “<Name>” to the trash. It stays where it is. Check that no other program uses it. | Can’t move “<Name>” to the trash: the system did not take it. Check that no other program uses it. |
| `error.internal.open-failed` | Can’t open the file: the system found no way to open it. Show it in its folder instead. | unverändert |
| `error.internal.file-reveal-failed` | Can’t show the file: the system did not open the folder. Try again. | unverändert |
| `error.internal.copy-path-failed` | Can’t copy the path: the system did not take it. Try again. | unverändert |
| `error.internal.choose-failed` | The system did not hand over what was chosen. Try again. | Can’t use what was chosen: the system did not hand it over. Try again. |
| `error.not-found.project-file` | “<Name>” is no longer in the files of the project. | Can’t use “<Name>”: it is no longer in the files of the project. Choose another one. |
| `error.not-found.source-file` | “<Name>” is no longer there. Nothing was added. Choose the files again. | Can’t add “<Name>”: it is no longer there. Choose the files again. |
| `error.not-found.selection` | These files are no longer selected. Choose them again. | Can’t add the files: they are no longer selected. Choose them again. |
| `error.constraint.name-taken` | The name “<Name>” is already used there. Choose another name or folder. | Can’t use the name “<Name>”: it is already taken there. Choose another name or folder. |
| `error.constraint.twin-names` | Two files have the name “<Name>”. Rename one of them outside Platform. | Can’t use “<Name>”: two files have this name. Rename one of them outside Platform. |
| `error.constraint.folder-into-itself` | Can’t move “<Name>” into itself. Choose another folder. | unverändert |
| `error.constraint.name-not-possible` | The name “<Name>” is not possible here. Choose another one. | Can’t use the name “<Name>”: Platform leaves out files and folders with such names. Choose another one. |
| `error.constraint.file-name-not-allowed` | gab es nicht; es galt `name-not-possible` | Can’t add “<Name>”: some systems don’t allow this name. Rename the file first. |
| `error.constraint.source-not-readable` | “<Name>” can’t be read. Nothing was added. Check that no other program uses it. | Can’t add “<Name>”: it can’t be read. Check that no other program uses it. |
| `error.conflict.file-in-use` | Another program is using the file. Nothing was changed. Close it there and try again. | Can’t change the file: another program is using it. Close it there and try again. |
| `error.conflict.file-unfinished` | “<Name>” is still being written. Try again in a moment. | Can’t add “<Name>”: it is still being written. Try again in a moment. |
| `error.conflict.adding-cancelled` | Adding the files was stopped. Nothing was added. | unverändert |
| `error.conflict.file-changed` | The files were changed in the meantime. Check them and choose again. | Can’t continue: the files were changed in the meantime. Check them and choose again. |

**Wo die Form nicht passt, mit Vorschlag:**

| Satz | Warum nicht | Vorschlag |
| --- | --- | --- |
| `adding-cancelled`, `move-projects.cancelled` | Der Nutzer hat selbst abgebrochen; es wurde nichts abgelehnt | so lassen; AP7b zeigt sie als Hinweis oder gar nicht, nicht als Ablehnung |
| die zwei Sätze `old-folders-kept` | Das Verlegen ist gelungen, nur die alten Ordner liegen noch da | ein Satz, der beides sagt, dann was zu tun ist |
| `folder-into-itself` | Der Grund steckt schon in der Aktion | ohne Doppelpunkt, wie das Beispiel in 15.3 („Can’t move “Mainboard” into one of its own child elements.“) |

`project-open` sagt „Can’t change the projects folder“ statt „Can’t move the projects“, weil derselbe Satz auch `app.useUsualFolder` ablehnt. Sätze wie `disk-full` und `file-changed` gelten für mehrere Aktionen; sie nennen deshalb eine allgemeine („save the files“, „continue“).

## Korrektur, Runde 1

| Nr. | Test | Commit | Was sich am Code geändert hat |
| --- | --- | --- | --- |
| K1 | Testreihe: „asks which file it is…“, „"none of these"…“, „the file in its place can be the one…“, „an answer counts for what was shown…“, „two files with one name…“ | `42b2e67` | nur der Ersatz-Dienst; der echte bestand alle fünf sofort |
| K2 | `project-files.test.ts`, „counts for nothing: nothing is remembered, and the next run finds the same“ | `50a8cce` | nichts |
| K3 | „after a hint only the folders are read in which something has changed“ | `1dca72a` | nichts |
| K4 | Testreihe: „a file that was added here and is removed a second later is missing by itself“ | `7d0a4ee` | fand den Fehler am Mac (Abschnitt 12) |
| K5 | „the pieces of a preview are no lines of the log, but a piece that fails is“ | `ea814e9` | nichts |
| K6 | „writes into the log as well that nothing could be remembered when the project is closed“ | `11f7c5b` | `project-files.ts`: beim Schließen wie in jedem Lauf |
| K7 | `throttle.test.ts`; „tells how far it is at most ten times a second“; `projects-place.test.ts`, „goes where the user says…“ | `e72ab4c` | `throttle.ts` gibt am Ende den letzten Stand weiter |
| K8 | „looks at the folder before it copies anything“; Testreihe: „goes into no folder that cannot be one, and says which“ | `7dfdc2d` | `file-calls.ts` prüft zuerst. Dazu behoben: Ein Ordner mit Umlaut in zerlegter Schreibweise wurde abgelehnt. Ein Ordner aus der Ausnahmeliste wird wie bei `files.move` erst vom Adapter abgelehnt, mit dem Namen der Datei |
| K9 | `no-computer-paths.test.ts` ohne Bedingung je System | `da83993` | nichts; die Bedingung war Vorsicht ohne Beleg, unter Windows besteht der Teil |
| K10 | – | dieser Commit | Rohdaten in `ap06a-messwerte/` |
| K11 | `files-contract.ts`, „is as old as its original“ | `97c1cc0`, dieser Commit | nichts; der Bericht ist ergänzt |
| K12 | `packages/texts/src/refusals.test.ts` | `7c6fb87` | 29 von 35 Sätzen neu, dazu einer mit R1 |
| R1 | `project-files.test.ts`, „a name that the format does not take is said with its reason…“; `refusals.test.ts` | `a0a0959` | eigener Schlüssel `file-name-not-allowed`. Der Satz sagt „Rename the file first“, weil das auch in der Anwendung geht |
| R4, Port | – | `c0a5a5f` | nur Kommentare: `service-files-contract.ts` und `core/src/ports/work-files.ts` |
| R5 | `interruption.test.ts`, „is not replaced by a move: somebody puts … there“ (Ordner, Verknüpfung auf eine andere Datei, auf die Markierung) | `bfc958d` | nichts; ohne die letzte Prüfung scheitern alle drei |
| L-104 | `files-contract.ts`, „tells of a file that was … here that it is … outside“ (acht Fälle); Testreihe: „…is saved a second later has its new content by itself“; `interruption.test.ts`, „a file that comes to the place while an empty one keeps it“ (sechs Fälle, mit R5 neun) | `c80e91a`, `81435bb` | `moving.ts`, `disk.ts`, `node-disk.ts` |

Die acht Vertragsfälle und das Ändern im Dienst bestanden unter Linux schon vor der Behebung. Am Mac liefen sie erst mit ihr. Dass sie dort vorher gescheitert wären, ist für das Löschen nach Aufnehmen, Umbenennen und Verschieben durch K4 und die Messung belegt; das Ändern und alles nach dem Anlegen meldete der Mac nach der Messung schon immer.

## 14. Stand

- 00:59 UTC, `25785fe`, `b946e34`: Punkt 12 (Ersatz an fünf Stellen, Laufwerksvergleich).
- 01:08 UTC, `86cba2f`: `useUsualFolder` im Speicher (L-96).
- 01:22 UTC, `318e5dd`, `d0ee329`: Protokoll, Dienst, Ersatz-Dienst, Texte; eine Typzeile in `packages/ui` (L-97).
- 01:26 UTC, `6e55cfa`: gemeinsame Testreihe für `files.*`.
- 02:00 UTC, `ac5777b`, `ca14ae5`, `3b5a586`: Beispielprojekt mit Dateien; Zufallstest, Neustart, keine Pfade, Verlegen; Messungen, Punkt 10.
- 02:16 und 02:27 UTC, `c076fa7`, `f164e2e`: Gegenproben, Tests geschärft.
- 02:59 UTC, `3389407`, `d11befd`: Ursachen der roten Läufe behoben (Musterseite, Zeit in den Tests).
- 03:01 UTC, `d11befd`: hochgeladen; bei GitHub eine Zeile rot.
- 03:41 UTC, `a24f92a`: diese Zeile angepasst (L-100), hochgeladen; Schlussläufe begonnen.
- 04:24 UTC, `a24f92a`: alle Schlussläufe bestanden, lokal und bei GitHub. Bericht und Messwerte abgeschlossen.
- 04:25 UTC, `b21956c`: Bericht der Runde 0 hochgeladen. Runde 1 begonnen.
- 04:38 UTC, `7dfdc2d`: K1 bis K9 hochgeladen; K4 am Mac rot.
- 05:05 und 05:22 UTC, `f60c559`, `cd7e680`: zwei Messungen am Adapter.
- 05:42 UTC, `81435bb`: Behebung für den Mac (L-104), hochgeladen; bei GitHub auf allen drei Systemen bestanden (Lauf 53255656027).
- 06:28 UTC, `c0a5a5f`: R1, R4, R5 und der Kommentar am Port, hochgeladen.
- 07:14 UTC, `c0a5a5f`: fünf Läufe lokal und der Lauf bei GitHub bestanden. Bericht, Messwerte und Rohdaten abgeschlossen.
