# Bericht AP5b Speicherort und Schreiben

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05b-speicherort` |
| Geprüfter Commit | `0cca90b` (danach nur noch dieser Bericht und die Messwerte) |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Gebaut und auf Linux geprüft: Der Ort der Projekte ist eine Einstellung, und der Speicher kann alle Projekte verlegen, ohne dass bei einem Fehler, einem Abbruch oder einem Stromausfall etwas verloren geht. Die neuen Dateien eines Schreibvorgangs werden zugleich auf die Platte gezwungen; auf Linux bringt das rund eine Millisekunde. Offen ist, ob Windows damit 100 ms hält: Dafür braucht es den Lauf bei GitHub, ebenso für alle Tests auf Mac und Windows.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Verlegen: alles kopiert, geprüft, umgestellt; alte Ordner genannt; Zeiten bleiben | `packages/store/src/move.test.ts`: „takes along the files of the user, with the times of their last changes“ (echte Platte; Umlaut, zwölf Ordner tief, versteckte, leere und 3 MB große Datei, leerer Ordner; Zeiten auf die Nanosekunde), „takes along a link as a link“; Vertrag (`packages/testing/src/store-contract.ts`, beide Speicher): „moves with everything in it, and nothing is removed“, „moves back to the data folder, and to a folder that is there already“, „can be chosen before there are any projects“ | erfüllt auf Linux; Mac und Windows nicht gesehen |
| 2 | Scheitern, Abbruch, Stromausfall | `move.test.ts`: „leaves everything as it was, and the begun copies are named“ (jeder Schritt scheitert einmal, auch jedes Lesen), „loses nothing if the disk does not come back“ (ab jedem Schritt scheitert alles), „leaves everything as it was, at every question“ (Abbruch bei jeder Rückfrage), „leaves one place that counts, with everything in it“, „does so as well if the power fails at any step“ (6.390 verschiedene Zustände), „is safe from a power failure once the old folders are for the trash“; Vertrag: „stays when the caller stops it, and the begun copies are named“ | erfüllt |
| 3 | Ablehnen, je Grund ein Test | Vertrag: „does not move to a folder that …“ (neun Fälle: nicht leer, anderer Ordner darin, der alte selbst, derselbe anders geschrieben, im alten, umschließt ihn, gehört der Anwendung, ist eine Datei, kein voller Pfad), „does not move while a project is open, here or in another application“; `move.test.ts`: „is refused if a link leads to the present folder“, „is refused if it cannot be written to“ (drei Fälle), Groß- und Kleinschreibung: „is recognised“ (nachgestellt, läuft überall) und „is no other folder“ (echte Platte, nur Mac und Windows) | erfüllt auf Linux; der Test „is no other folder“ läuft nur auf Mac und Windows und ist dort noch nicht gelaufen |
| 4 | Schreiben gleichzeitig, kein Schritt entfällt | `packages/store/src/forcing-together.test.ts` (elf Tests); `interruption.test.ts` und `pending-write.test.ts` unverändert und grün; Messung: `measure.test.ts`, „writes three files with their forcing at the same time and in turn“, und `ap05b-messwerte.md` | gebaut; ob Windows 100 ms hält, ist **offen**, bis der Lauf bei GitHub da ist |
| – | Ordner, den es nicht gibt | Vertrag: „has a problem of its own if it is not there, and is not made“ | erfüllt |

Zu Punkt 4: Der Plan verlangt „hält 100 ms, oder 200 ms bleibt mit Begründung“. Für beides fehlen die Werte von Windows. Ich habe keine Grenze geändert.

**Gegenprobe:** Ich habe zwölf Stellen einzeln aus dem Code genommen (unter anderem: Einstellung und Ordner auf die Platte zwingen, Inhalt vergleichen, Sperren setzen, auf alle Dateien warten, Zeiten genau setzen). Jedes Mal scheiterte mindestens ein Test.

## 3. Prüfbefehle

Ausgeführt auf Commit `0cca90b`, Rechner der Sitzung (Linux, 4 Kerne, Node 22.24.0; `.node-version` nennt 22.23.5), 01.01.2027:

    $ pnpm check
    ok     types (test) (24.0 s)
    ok     lint (55.4 s)

    $ pnpm test
    Test Files  162 passed (162)
         Tests  5334 passed (5334)
      Duration  198.32s
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
    Test Files  30 passed (30)
         Tests  413 passed (413)
      Duration  1141.42s

Alle Läufe, Uhrzeiten in UTC:

| Befehl | Commit | Beginn | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- | --- |
| `pnpm check` | `2eec9e8` | 00:12:11 | – | 54 s | sauber |
| `pnpm test` | `2eec9e8` | 00:13:05 | 0 s | 196 s | bestanden |
| `pnpm app:build` | `2eec9e8` | 00:16:22 | – | 5 s | gebaut |
| `pnpm app:self-test` | `2eec9e8` | 00:16:27 | – | 1 s | bestanden |
| `pnpm test:app` | `2eec9e8` | 00:16:28 | 0 s | 1.083 s | bestanden |
| `pnpm test:app` | `284dadc` | 00:34:31 | 0 s | 3 s | von mir abgebrochen, um erst den letzten Stand zu bauen |
| `pnpm check` | `0cca90b` | 00:35:14 | – | 56 s | sauber |
| `pnpm test` | `0cca90b` | 00:36:10 | 0 s | 201 s | bestanden |
| `pnpm app:build` | `0cca90b` | 00:39:31 | – | 6 s | gebaut |
| `pnpm app:self-test` | `0cca90b` | 00:39:37 | – | 1 s | bestanden |
| `pnpm test:app` | `0cca90b` | 00:39:38 | 0 s | 1.142 s | bestanden |

Kein Lauf scheiterte an einer Zeitgrenze, und keiner musste an der Sperre warten. Während der Läufe auf `2eec9e8` habe ich im selben Arbeitsverzeichnis an Tests und Kommentaren weitergearbeitet; maßgeblich sind die Läufe auf `0cca90b`.

## 4. Was gebaut wurde

**`core/ports`** (für AP6a):

- `projectsFolder(): Promise<StoreResult<ProjectsFolder>>`. `ProjectsFolder` ist `{ folder, problem? }`; `problem.code` ist `projects-folder-missing`, wenn es den gewählten Ordner nicht gibt. `folder` ist ein Pfad des Rechners, nur zum Anzeigen.
- `moveProjects(folder, control): Promise<MoveResult>`. `control` ist `MoveControl`: `onProgress({ files, bytes, totalFiles, totalBytes })` am Anfang und nach jeder Datei, `isCancelled()` vor jeder Datei. `MoveResult` ist `{ ok: true, forTrash }` oder `{ ok: false, problem, forTrash }`. Wirft nie.
- `MoveProblem`: `disk-failed` und `unexpected` wie bisher, dazu `project-open`, `projects-folder-missing`, `folder-not-empty`, `folder-overlaps`, `folder-not-usable`, `projects-changed`, `copy-incomplete`, `cancelled`.

**`store`:** `move.ts` (das Verlegen), `together.ts` (mehrere Dateien zugleich), `settings.ts` liest und schreibt `projectsFolder`, `project-store.ts` fragt den Ort bei jedem Aufruf neu. `Disk` hat drei neue Funktionen: `survey` (Ordner mit Größe, Zeit und Verknüpfungen), `identify` (derselbe Ordner, gleich wie geschrieben), `copyFile` (mit Änderungszeit, auf die Platte gezwungen). `atomic-write.ts` zwingt die `.next`-Dateien zugleich.

**`testing`:** `MemoryDisk`, `createFailingDisk` und `interruptDisk` können die drei neuen Funktionen. `createFailingDisk(disk, { withLooking: true })` zählt auch das Lesen als Schritt. Beide Platten bestehen dieselben neuen Vertragstests. Der Speicher im Arbeitsspeicher ist derselbe Speicher auf einer anderen Platte und kann deshalb alles ohne eigenen Code.

**`host`:** nur `store-errors.test.ts`, zwei Zeilen: Der nachgestellte Speicher dort muss die zwei neuen Funktionen haben, sonst übersetzt der Test nicht.

### Ablauf des Verlegens

1. Ablehnen, was nicht geht. Bis hier ist nichts geschrieben.
2. Alle Projekte sperren, die sich öffnen lassen. So öffnet niemand eines, während kopiert wird.
3. Ziel anlegen, falls es fehlt, und mit einer Probedatei beschreiben.
4. Ordner anlegen, Dateien kopieren (drei zugleich), jede Datei und jeden Ordner auf die Platte zwingen.
5. Prüfen: am Ziel Namen, Art und Größe; unter `.platform/` den Inhalt. Danach den alten Ort noch einmal ansehen, auch die Änderungszeiten: Hat ein anderes Programm etwas geändert, gilt das Verlegen als gescheitert.
6. Die Ordner über dem Ziel auf die Platte zwingen, dann die Einstellung schreiben, dann das Datenverzeichnis auf die Platte zwingen. Erst danach werden die alten Ordner für den Papierkorb genannt.

### Sperren und Hilfsdateien

- **`local/lock`** wird nicht kopiert. Beim Verlegen hält niemand sonst eine Sperre (sonst wird abgelehnt); was da ist, ist verwaist oder die eigene Sperre des Verlegens. Eine verwaiste Sperre und keine Sperre bedeuten dasselbe.
- **`*.next` und `pending.json`** werden unverändert mitkopiert. Was ein unterbrochener Schreibvorgang bedeutet, hängt nur an diesen Dateien und ihrem Inhalt. Stehen am neuen Ort dieselben Bytes, entscheidet das nächste Öffnen dort genauso. Sie vorher in Ordnung zu bringen hieße, am alten Ort zu schreiben. Beleg: „means the same at the new place“.
- **`.unfinished-…`** (ein nie fertig angelegtes Projekt) wird mitkopiert und am neuen Ort vom nächsten Anlegen weggeräumt, wie am alten. Wird dort gerade angelegt, hält jemand die Sperre, und das Verlegen wird abgelehnt.

## 5. Entscheidungen

| Was | Warum | Anders ginge es so |
| --- | --- | --- |
| Die neuen Gründe (`MoveProblem`, `projects-folder-missing`) tragen nur `code`, keinen Verweis auf einen Text, und stehen nicht in `StoreProblem` | `packages/texts` und die Liste der Texte in `testing` gehören nicht zu diesem Paket, und ein Schlüssel ohne Text ist nicht erlaubt | AP6a legt die Texte an, wenn es die Gründe in `conflict` und `constraint` übersetzt |
| Kein Anlegen, wenn der gewählte Ordner fehlt: `create` meldet `disk-failed` mit `ENOENT` | Ein eigener Grund in `StoreProblem` hätte Dienst und Texte berührt. Den eigenen Grund nennt `projectsFolder()` | eigener Grund mit Text in AP6a |
| Fehlt der bisherige Ordner, wird auch das Verlegen abgelehnt | Sonst ginge die Einstellung auf einen leeren Ordner über, obwohl nur das Laufwerk fehlt | siehe Abschnitt 9, Punkt 2 |
| Ein Ziel gilt als leer, wenn darin nur `.DS_Store`, `.localized`, `desktop.ini` oder `Thumbs.db` liegen | Das System legt sie an, und der Nutzer sieht sie nicht. Er könnte nicht verstehen, warum sein leerer Ordner abgelehnt wird | eine Zeile in `move.ts` |
| Ein Ordner im Datenverzeichnis wird abgelehnt, außer `projects` | In `backups/` würden sich Projekte und Sicherungskopien vermischen | eine Zeile in `move.ts` |
| Zurück nach `<Datenverzeichnis>/projects` nimmt die Angabe aus `settings.json` heraus | Dann gilt wieder „fehlt die Angabe“ | – |
| Ein Wert, der kein voller Pfad ist, zählt als fehlende Angabe | Was er bedeutet, hinge davon ab, wie die Anwendung gestartet wurde | – |
| Verknüpfungen werden als Verknüpfungen kopiert; Dinge ohne Inhalt (Sockets, Pipes) bleiben weg | Ohne das gingen Verknüpfungen mit den alten Ordnern in den Papierkorb | – |
| Auch lose Dateien direkt unter `projects/` ziehen um und stehen in `forTrash` | „alles, was unter `projects/` liegt“; als begonnene Kopie lägen sie sonst dem nächsten Versuch im Weg | – |
| Ein Abbruch wirkt zwischen zwei Dateien, nicht mitten in einer | Kopiert wird mit der Funktion des Systems; sie lässt sich nicht anhalten. Bei einer sehr großen Datei wartet der Nutzer, bis sie fertig ist | in Stücken kopieren; dann gingen Angaben verloren, die nur das System mitnimmt |
| Linux und Mac setzen die Zeit, wo nötig, mit dem Programm `touch` | Node setzt Zeiten nur auf die Mikrosekunde. `files-index.json` vergleicht Nanosekunden (`01-datenschema.md`, Abschnitt 10); sonst würde nach dem Verlegen alles neu gehasht. Ohne `touch` bleibt die ungefähre Zeit, dann wird neu gehasht | – |
| `open` prüft nach dem Setzen der Sperre, ob der Ort noch gilt | Sonst könnte ein Projekt am alten Ort aufgehen, während es gerade umgezogen ist | – |

Ist nach einem Fehler nicht festzustellen, welcher Ort gilt, oder ist die Einstellung noch nicht sicher auf der Platte, nennt das Ergebnis **nichts** für den Papierkorb. Dann bleibt schlimmstenfalls ein Ordner liegen.

## 6. Abweichungen von docs/architecture/

Keine. Nachzutragen durch die leitende Sitzung:

- `06-speicher.md`, Abschnitt 7: die zwei neuen Funktionen und Typen des Ports; dass `MoveProblem` keinen Verweis auf einen Text trägt (sonst gilt dort „Kennung und Verweis auf den Text“).
- `06-speicher.md`, Abschnitt 4, Schritt 1: Die `.next`-Dateien werden nacheinander geschrieben und zugleich auf die Platte gezwungen; Schritt 2 beginnt erst, wenn alle fertig sind.
- `06-speicher.md`, Abschnitt 1: was als leerer Ordner gilt, und dass Ordner im Datenverzeichnis abgelehnt werden.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows:** nichts davon habe ich dort laufen sehen. Besonders anzusehen: die Änderungszeit auf die Nanosekunde (Mac), Verknüpfungen („junction“) und schreibgeschützte Dateien (Windows), die zwei Tests zur Groß- und Kleinschreibung.
- **Zeit beim Schreiben unter Windows:** keine Werte (Abschnitt 2, Punkt 4).
- **Andere Laufwerke:** Kopiert wurde nur innerhalb einer Platte. Nicht probiert: USB-Stick (exFAT), Netzlaufwerk, Cloud-Ordner.
- **Große Mengen:** nicht gemessen, wie lange das Verlegen vieler oder sehr großer Dateien dauert.
- **Zusatzangaben des Systems** (etwa Finder-Etiketten): nicht geprüft, ob sie mitkommen.
- **Zwei laufende Anwendungen:** Legt eine zweite Anwendung genau zwischen der letzten Prüfung und dem Umstellen ein Projekt an, bleibt es am alten Ort liegen. Es geht nicht verloren und steht nicht in `forTrash`, aber auch nicht in der Liste. Nicht nachgestellt.

## 9. Für die Nachbarn

1. **AP6a:** `forTrash` immer abarbeiten, auch bei `ok: false`. Einträge können auch Dateien sein. Der Fortschritt kommt nach jeder Datei; die Grenze „zehnmal je Sekunde“ zieht der Dienst. `system`, `cause` und `ProjectsFolder.folder` gehören in kein Protokoll. `TestComputer` rechnet den Ort noch fest als `<Ordner>/projects`.
2. **AP6a, AP7, offene Frage:** Ist der gewählte Ordner für immer weg (Laufwerk kaputt), kommt der Nutzer mit diesem Stand nicht weiter: Die Liste ist leer, Anlegen und Verlegen werden abgelehnt. Vorschlag: eine eigene Handlung „wieder den üblichen Ordner nehmen“, die nur die Angabe aus `settings.json` nimmt.
3. **AP6b:** Der Hauptprozess liest `projectsFolder` nach derselben Regel: nur ein voller Pfad zählt, sonst `<Datenverzeichnis>/projects`. Er liest bei Bedarf neu, nicht nur beim Start.
4. **Ein Ziel, das es nicht gab,** wird angelegt. Scheitert das Verlegen, bleibt es als leerer Ordner stehen; ein zweiter Versuch dorthin geht.
5. **Verknüpfungen mit vollem Pfad** in den alten Ordner der Projekte zeigen nach dem Umzug ins Leere.
6. **Anlegen und Tageskopie** zwingen ihre Dateien weiter nacheinander auf die Platte. Der Auftrag nannte nur das Schreiben nach Abschnitt 4.

## 10. Stand

- 23:52 `0cb56b3` Berichtsdatei angelegt, Tests je Abnahmepunkt vorgesehen
- 23:54 `fa0c957` Schreiben: `.next`-Dateien zugleich auf die Platte gezwungen; Test davor, Messung vorher und nachher
- 00:06 `2eec9e8` Ort als Einstellung und Verlegen, mit Tests; danach Gegenprobe mit zwölf entfernten Stellen
- 00:20 `9136bd1` Messung teilt die Zeit auf die Schritte auf
- 00:20 `284dadc` Tests für `together.ts`, Kommentare
- 00:35 `0cca90b` Bericht und Messwerte; darauf alle fünf Prüfbefehle
- 00:59 Bericht abgeschlossen; offen: Lauf bei GitHub auf Mac und Windows
