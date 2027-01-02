# Bericht AP6a Dienst und Protokoll für Dateien

| | |
| --- | --- |
| Zweig | `ap/v0.1b/06a-dienst` |
| Geprüfter Commit | `a24f92a` |
| Basis | `stufe-v0.1b` bei `7b8a98f`, dazu `5f4ffac` (L-96) hineingeholt |
| Runde | 0 |
| Modell | Opus, hoch |

## 1. Ergebnis

Fertig: Alle sieben Abnahmepunkte sind erfüllt, auf Linux, Mac und Windows. Die Schale und die Oberfläche fehlen noch, wie geplant (AP6b, AP7, AP8). Die gebaute Anwendung verhält sich bis dahin wie vorher.

## 2. Abnahmepunkte

Kurznamen: „Testreihe“ ist `packages/testing/src/service-files-contract.ts`. Sie läuft in `packages/host/src/service-files.test.ts` viermal: im Arbeitsspeicher wie unter Linux, im Arbeitsspeicher wie am Mac ohne Kennungen, auf der echten Platte des Rechners und mit dem Ersatz-Dienst der Oberflächen-Tests.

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

**Gegenproben:** 32 Stellen einzeln aus dem Dienst genommen. Zuerst blieben fünf unbemerkt; ich habe die Tests geschärft, danach scheiterte bei allen 32 mindestens einer (Liste in `ap06a-messwerte.md`, Abschnitt 2).

## 3. Prüfbefehle

Ausgeführt auf Commit `a24f92a`, Rechner der Sitzung (Linux), 02.01.2027. Danach kamen nur dieser Bericht und die Messwerte dazu.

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
- **`artifacts`:** nur der bestellte Vergleich des Laufwerks.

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
3. `06-speicher.md`, Abschnitt 8, „Solange die Anwendung läuft“, hinter dem Satz über die verschwiegene Datei: „Ebenso verschweigt sie eine Datei, die sie im selben Bündel (50 ms Ruhe) als angelegt und als gelöscht sieht. Hat der Dienst die Datei dazwischen gelesen, etwa weil er sie gerade selbst hineinkopiert hat, gilt sie als vorhanden, bis zum nächsten Hinweis, zur nächsten Dateiaktion oder bis das Fenster nach vorn kommt; dann steht sie als fehlend da. Unter Linux fällt das nach einem neuen Ordner nicht auf, weil die Überwachung dort neu beginnt und alles liest.“
4. Der Ersatz im Arbeitsspeicher wich noch an einer sechsten Stelle ab: Eine Kopie trug die Zeit von jetzt statt der des Originals. Angeglichen, mit Test in `memory-files.test.ts`.

**Geprüft und nicht gebaut (Frage der Leitung zu Satz 3):** Der Dienst könnte rund 1 s nach jeder eigenen Dateihandlung noch einmal lesen. Aufwand: etwa 20 Zeilen und zwei Tests. Kosten bei 2.000 Dateien: ein Lesen mehr je Handlung (36 bis 114 ms, `files-speed.test.ts` bei GitHub). Nutzen: klein. Betroffen ist nur, wer eine gerade aufgenommene Datei in einem anderen Programm sofort wieder löscht, und bei der Rückkehr ins Fenster liest der Dienst ohnehin. Ich empfehle, es zu lassen.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Der echte Papierkorb, das Öffnen in Programmen, die Dialoge und gezogene Dateien: Hier antwortet ein Ersatz (AP6b).
- Die gebaute Anwendung mit Dateidienst: Sie startet ihn erst mit AP6b.
- Netzlaufwerk und Speicherstick mit dem Dienst. Nachgestellt ist nur, dass die Überwachung nicht startet und dass das Lesen scheitert.
- Die Ursache des roten Mac-Laufs am Mac selbst. Belegt ist sie so: Mit einer nachgestellten verspäteten Überwachung scheitert unter Linux genau dieser Test mit derselben Meldung und demselben Zustand (Abschnitt „Mac rot auf `3b5a586`“).
- Die Texte hat niemand außer mir gelesen (Liste unten).

## 9. Für die Nachbarn

- **AP6b:** `createHost` nimmt `workFiles: createWorkFiles()` und `shell.files: FilesShell`. Fehlt eines davon, lehnt der Dienst die Dateiaufrufe ab, und alles andere läuft. `open` antwortet `shown`, wenn die Datei ein Programm ist und nur gezeigt wurde. `takeDropped` gibt je Token einmal Pfade. Jede Aufgabe bekommt den Projektordner und den Pfad, wie die Platte ihn schreibt (am Mac auch in zerlegter Form). `host.checkForChanges()` gehört an „Fenster kommt nach vorn“; es fängt auf, was die Überwachung verschweigt.
- **AP7a:** Die Liste des Fensters (`apps/desktop/src/renderer/module-models.ts`) um `resources` ergänzen und danach in `apps/desktop/e2e/showcase/open-showcase.ts` die Zeile `moduleModels = [...modelsOfWindow, resourcesModel]` wieder entfernen. Der Kommentar in `module-models.ts` („host has the same list“) stimmt seit AP4a nicht.
- **AP7b:** Die Oberfläche abonniert `app.moveProgress` über `ServiceClient.on('app.moveProgress', listener)` in `packages/ui/src/service-client.ts`. Der Weg existiert schon; AP7b muss ihn nur benutzen.
- **AP7a, AP7b, AP8:** Der Ersatz-Dienst hat nur dann Dateien, wenn das Projekt `workFiles` mitbekommt, oder für neue Projekte mit `newProjectsHaveFiles`.
- **AP8:** Mit den Dateien zeigt der Inspector am Beispielprojekt eine weitere Gruppe „Files“. `inspector.test.tsx` lädt deshalb das Beispielprojekt ohne Dateien; AP8 braucht für die Gruppe eigene Tests.
- **Tests auf echter Platte:** Was ein Test außerhalb löscht, muss vor dem Start der Überwachung dagelegen haben. Sonst hängt er daran, wie spät das System meldet.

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
| `testing/src/files-contract.ts` | – | fünf neue Fälle; `Hands.write` nimmt auch Bytes | Umfang 12 | Auftrag, Umfang 12 |
| `testing/src/memory-files.test.ts` | – | drei neue Fälle (Windows-Pfad, Großschreibung, Zeit der Kopie); Hilfen nach `memory-hands.ts` gezogen | Ersatz | Auftrag, Umfang 12 |
| `host/src/internal-commands.test.ts` | – | ein neuer Fall | Umfang 2 | Auftrag, Umfang 2 |
| `host/src/text-keys.test.ts` | Texte des Dienstes | dazu die zum Verlegen | neue Texte | Auftrag, Umfang 9 |
| `host/src/store-errors.test.ts` | – | `useUsualFolder` im nachgestellten Speicher | sonst übersetzt er nicht | folgt aus L-96 |
| `apps/desktop/e2e/acceptance.test.ts` | Vergleich mit dem Beispielprojekt | Vergleich ohne Dateien und Verweise | so im Auftrag | Auftrag, Abschnitt 3 und 4 |
| `apps/desktop/e2e/projects-service.test.ts` | 5 Fehlschläge, 30 s, 40 s als Zahlen | aus `RETRY_AFTER_MS` | Umfang 10 | Auftrag, Umfang 10 |
| `apps/desktop/e2e/graph-actions.test.ts` | 64 links | 67 links | Am Mainboard und seinen Teilen hängen drei `has-file`; der Dienst der Musterseite kennt sie seit L-99 | L-100 |
| `apps/desktop/e2e/showcase/open-showcase.ts` | Dienst mit drei Modulen | mit vier, wie der echte | siehe Abschnitt 12 | L-99 |
| Hilfen in `testing/src` ohne eigene Erwartungen | | `files-on-disk.ts`, `imaginary-disk.ts`, `memory-files.ts`, `sample-over-protocol.ts`, `sample-projects.ts`, `stand-in-projects.ts`, `stand-in-service.ts`, `text-refs.ts`, `index.ts` | Ersatz-Dienst und Beispielprojekt | Auftrag, Abschnitt 4 (`testing`) |

Außerhalb der Tests geändert: `packages/artifacts/src/node-disk.ts` mit `node-disk.test.ts` (L-95), `useUsualFolder` in `core/ports` und `store` (L-96), Typen in `ui/src/state/session.ts` (L-97). L-98 (Paket AP5c) betrifft dieses Paket nicht.

`docs/handmodell/README.md`, seine Datendateien und `tools/handmodell-check/` (`build.ts`, `check.ts`, `selftest.ts`, `tangara.ts`, `README.md`, neu `files.ts`): das erweiterte Beispielprojekt, und `https://` allein ist keine Adresse mehr.

## 11. Dateien außerhalb von Abschnitt 4 des Auftrags

| Datei | Freigabe |
| --- | --- |
| `packages/ui/src/state/session.ts`: nur Typen. Der Abonnent einer Sitzung nimmt nur noch Ereignisse mit `sessionId` | L-97 |
| `packages/core/src/ports/project-store.ts`, `packages/store/src/project-store.ts`, `packages/store/src/usual-folder.test.ts` | L-96 |
| `apps/desktop/e2e/showcase/open-showcase.ts` | L-99 |
| `apps/desktop/e2e/graph-actions.test.ts` (eine Zahl) | L-100 |
| Zahlen und Ladefunktionen in `packages/core`, `packages/store`, `packages/modules`, `packages/ui` | Tabelle oben; Freigabe der Leitung |

## 12. Die roten Läufe bei GitHub und ihre Ursachen

**Windows rot auf `328eaaa`** (42 Tests „in memory“). Nur der Ersatz: Die gedachte Platte suchte den Ordner über einem Pfad am letzten „/“, und `C:\data\projects\…` hat keinen. Behoben, mit einem Test, der auf jedem System einen Windows-Pfad nimmt.

**Mac rot auf `3b5a586`** (ein Test von 7.784: „copies nothing if the very same file is there, and gives one back to who misses it“, echte Platte). Der Dienst arbeitet, wie die Architektur es sagt; der Test hing an der Zeit.

- Die Bibliothek der Überwachung sammelt Ereignisse, bis 50 ms Ruhe ist, und lässt weg, was darin angelegt und dann gelöscht wurde (`Event.hh`, `getEvents`).
- Der Test nahm eine Datei auf und löschte sie gleich danach außerhalb. Lagen Hilfsdatei, Datei und Löschen in einem Bündel, kam kein Hinweis mehr.
- Nachgestellt unter Linux mit einer Überwachung, die wie am Mac neue Ordner allein meldet und 1 s lang bündelt: Der alte Test scheitert mit derselben Meldung und demselben Zustand. Mit den geänderten Vorbereitungen bestehen alle 22 Tests auf echter Platte, auch so.
- Einfachere Nachstellungen ließen den alten Test bestehen. Ein einziger übriger Hinweis rettet ihn, und unter Linux beginnt der Adapter nach einem neuen Ordner ohnehin neu.
- Geändert ist nur die Vorbereitung: Was außerhalb gelöscht wird, liegt von Anfang an da. Keine Erwartung ist anders.
- Die Grenze selbst hält ein eigener Test fest: `project-files.test.ts`, „finds a file that came and went at once, which no watch tells, when the window comes to the front“. Er scheitert, wenn der Dienst dann nicht alles liest.

**Linux und Windows rot auf `3b5a586`** (`showcase.test.ts`, `context-menu.test.ts`). Der Ersatz-Dienst der Musterseite kannte das Modul `resources` nicht und meldete zwölf Befunde: elf Zeilen von `links.jsonl` mit fremdem Typ und die unbekannte Datei `artifacts.jsonl`. Keiner betraf eine fehlende Datei. Behoben in `open-showcase.ts`.

**Alle drei Systeme rot auf `d11befd`** (`graph-actions.test.ts`, eine Zeile): die Folge davon. Der Dialog zum Löschen zählt jetzt die drei Verknüpfungen zu Dateien mit, 67 statt 64 (L-100). Der Mac-Test bestand in diesem Lauf.

## 13. Neue Texte zum Ansehen

Zum Verlegen der Projekte (`packages/texts/src/projects-place.ts`):

| Schlüssel | Text |
| --- | --- |
| `error.conflict.projects-moving` | The projects are being moved. Try again when this is done. |
| `error.move-projects.project-open` | A project is open. Close it first. |
| `error.move-projects.projects-folder-missing` | The projects folder is not there. Connect its drive, or use the usual folder again. |
| `error.move-projects.folder-not-empty` | The folder is not empty. Choose an empty folder or a new one. |
| `error.move-projects.folder-overlaps` | The folder overlaps with the present one or belongs to Platform. Choose another one. |
| `error.move-projects.folder-not-usable` | Nothing can be written to this folder. Choose another one. |
| `error.move-projects.projects-changed` | Another program changed the project files in the meantime. Nothing was moved. Close that program and try again. |
| `error.move-projects.copy-incomplete` | The copy was not complete. Nothing was moved. Try again. |
| `error.move-projects.cancelled` | Moving the projects was stopped. They stay where they were. |
| `error.move-projects.disk-failed` | The project files could not be copied. Nothing was moved. Check that both disks are connected and not full. |
| `error.move-projects.unexpected` | Platform ran into an unexpected error. Nothing was moved. |
| `move-projects.old-folders-kept.not-safe-yet` | The projects were moved. The old folders are still there, because the system could not confirm that the copies are safe. Check the new folder, then delete the old ones yourself. |
| `move-projects.old-folders-kept.trash-failed` | The projects were moved. Some of the old folders could not go to the trash. Delete them yourself. |

Zu den Dateien (`packages/texts/src/errors.ts`):

| Schlüssel | Text |
| --- | --- |
| `error.internal.files-unavailable` | The files of the project are not available. Start Platform again. |
| `error.internal.files-not-readable` | The files of the project could not be read. Check that their drive is connected. |
| `error.internal.files-failed` | The file could not be read or written. Nothing was changed. |
| `error.internal.disk-full` | The disk is full. Nothing was changed. Free some space and try again. |
| `error.internal.not-permitted` | The system did not allow the change. Check who may write to the file and its folder. |
| `error.internal.file-trash-failed` | Can’t move “<Name>” to the trash. It stays where it is. Check that no other program uses it. |
| `error.internal.open-failed` | Can’t open the file: the system found no way to open it. Show it in its folder instead. |
| `error.internal.file-reveal-failed` | Can’t show the file: the system did not open the folder. Try again. |
| `error.internal.copy-path-failed` | Can’t copy the path: the system did not take it. Try again. |
| `error.internal.choose-failed` | The system did not hand over what was chosen. Try again. |
| `error.not-found.project-file` | “<Name>” is no longer in the files of the project. |
| `error.not-found.source-file` | “<Name>” is no longer there. Nothing was added. Choose the files again. |
| `error.not-found.selection` | These files are no longer selected. Choose them again. |
| `error.constraint.name-taken` | The name “<Name>” is already used there. Choose another name or folder. |
| `error.constraint.twin-names` | Two files have the name “<Name>”. Rename one of them outside Platform. |
| `error.constraint.folder-into-itself` | Can’t move “<Name>” into itself. Choose another folder. |
| `error.constraint.name-not-possible` | The name “<Name>” is not possible here. Choose another one. |
| `error.constraint.source-not-readable` | “<Name>” can’t be read. Nothing was added. Check that no other program uses it. |
| `error.conflict.file-in-use` | Another program is using the file. Nothing was changed. Close it there and try again. |
| `error.conflict.file-unfinished` | “<Name>” is still being written. Try again in a moment. |
| `error.conflict.adding-cancelled` | Adding the files was stopped. Nothing was added. |
| `error.conflict.file-changed` | The files were changed in the meantime. Check them and choose again. |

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
