# Bericht AP5b Speicherort und Schreiben

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05b-speicherort` |
| Geprüfter Commit | `e963ab9` (Runde 0: `0cca90b`; danach jeweils nur Bericht und Messwerte) |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 1 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Fertig: Der Ort der Projekte ist eine Einstellung, und der Speicher kann alle Projekte verlegen, ohne dass bei einem Fehler, einem Abbruch oder einem Stromausfall etwas verloren geht. Die neuen Dateien eines Schreibvorgangs werden zugleich auf die Platte gezwungen; unter Windows bringt das nichts Messbares, dort bleibt die Grenze von 200 ms. Alle sieben Punkte der Korrekturrunde sind erledigt (Abschnitt „Runde 1“); der Stand von Runde 1 ist nur auf Linux geprüft.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Verlegen: alles kopiert, geprüft, umgestellt; alte Ordner genannt; Zeiten bleiben | `packages/store/src/move.test.ts`: „takes along the files of the user, with the times of their last changes“ (echte Platte; Umlaut, zwölf Ordner tief, versteckte, leere und 3 MB große Datei, leerer Ordner; Zeiten auf 2 Mikrosekunden), „takes along a link as a link“; Vertrag (`packages/testing/src/store-contract.ts`, beide Speicher): „moves with everything in it, and nothing is removed“, „moves back to the data folder, and to a folder that is there already“, „can be chosen before there are any projects“ | erfüllt; Runde 0 war bei GitHub auf Mac und Windows grün (sagt die Leitung) |
| 2 | Scheitern, Abbruch, Stromausfall | `move.test.ts`: „leaves everything as it was, and the begun copies are named“ (jeder Schritt scheitert einmal, auch jedes Lesen), „loses nothing if the disk does not come back“ (ab jedem Schritt scheitert alles), „leaves everything as it was, at every question“ (Abbruch bei jeder Rückfrage), „leaves one place that counts, with everything in it“, „does so as well if the power fails at any step“ (6.390 verschiedene Zustände), „is safe from a power failure once the old folders are for the trash“; Vertrag: „stays when the caller stops it, and the begun copies are named“ | erfüllt |
| 3 | Ablehnen, je Grund ein Test | Vertrag: „does not move to a folder that …“ (neun Fälle: nicht leer, anderer Ordner darin, der alte selbst, derselbe anders geschrieben, im alten, umschließt ihn, gehört der Anwendung, ist eine Datei, kein voller Pfad), „does not move while a project is open, here or in another application“; `move.test.ts`: „is refused if a link leads to the present folder“, „is refused if it cannot be written to“ (drei Fälle), Groß- und Kleinschreibung: „is recognised“ (nachgestellt, läuft überall) und „is no other folder“ (echte Platte, nur Mac und Windows) | erfüllt; „is no other folder“ läuft nur auf Mac und Windows und war dort in Runde 0 grün (sagt die Leitung) |
| 4 | Schreiben gleichzeitig, kein Schritt entfällt | `packages/store/src/forcing-together.test.ts` (elf Tests); `interruption.test.ts` und `pending-write.test.ts` unverändert und grün; Messung: `measure.test.ts`, „writes three files with their forcing at the same time and in turn“, und `ap05b-messwerte.md` | erfüllt: 200 ms bleibt unter Windows, mit Begründung |
| – | Ordner, den es nicht gibt | Vertrag: „has a problem of its own if it is not there, and is not made“ | erfüllt |

Zu Punkt 4: Windows hält 100 ms nicht (Mediane 115 bis 125 ms in der Anwendung, Grenze 200). Das gleichzeitige Zwingen ist gebaut, kein Schritt entfällt, aber unter Windows hilft es nicht messbar: auf demselben Rechner 85 ms zugleich gegen 79 ms nacheinander. Auf dem Mac sind es 27 gegen 30 ms. Die Leitung lässt es so und ändert keine Grenze. Zahlen: `ap05b-messwerte.md`, Abschnitt 4.

**Gegenproben:** Zwanzig Stellen einzeln aus dem Code genommen, jedes Mal scheiterte mindestens ein Test. Liste: `ap05b-messwerte.md`, Abschnitt 6.

## 3. Prüfbefehle

### Runde 1

Ausgeführt auf Commit `e963ab9`, Rechner der Sitzung, 01.01.2027, AP3 baute daneben:

    $ pnpm check
    ok     types (test) (27.7 s)
    ok     lint (63.9 s)

    $ pnpm test
    Test Files  162 passed (162)
         Tests  5348 passed (5348)
      Duration  166.80s

    $ pnpm app:self-test
    SELF-TEST-OK

    $ pnpm test:app
    Test Files  30 passed (30)
         Tests  413 passed (413)
      Duration  1095.93s (tests 99%, import 1%)

| Befehl | Aufruf (UTC) | Wartezeit an der Sperre | Dauer ohne Warten | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm check` | 01:46:30 | – | 64 s | sauber |
| `pnpm test` | 01:47:34 | 565 s | 170 s | bestanden |
| `pnpm app:build` | 01:59:49 | – | 6 s | gebaut |
| `pnpm app:self-test` | 01:59:55 | – | 1 s | bestanden |
| `pnpm test:app` | 01:59:56 | 1119 s | 1096 s | bestanden |

Beide vollen Läufe warteten auf `pnpm test:app` von AP3. Keine Zeitgrenze riss.

### Runde 0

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

**`store`:** `move.ts` (das Verlegen), `together.ts` (mehrere Dateien zugleich), `settings.ts` liest und schreibt `projectsFolder`, `project-store.ts` fragt den Ort bei jedem Aufruf neu. `Disk` hat drei neue Funktionen: `survey` (Ordner mit Größe, Zeit und Verknüpfungen), `identify` (derselbe Ordner, gleich wie geschrieben), `copyFile` (mit Änderungszeit, so genau Node sie setzt, auf die Platte gezwungen). `atomic-write.ts` zwingt die `.next`-Dateien zugleich.

**`testing`:** `MemoryDisk`, `createFailingDisk` und `interruptDisk` können die drei neuen Funktionen. `createFailingDisk(disk, { withLooking: true })` zählt auch das Lesen als Schritt. Beide Platten bestehen dieselben neuen Vertragstests. Der Speicher im Arbeitsspeicher ist derselbe Speicher auf einer anderen Platte und kann deshalb alles ohne eigenen Code.

**`host`:** nur `store-errors.test.ts`, zwei Zeilen: Der nachgestellte Speicher dort muss die zwei neuen Funktionen haben, sonst übersetzt der Test nicht.

### Ablauf des Verlegens

1. Ablehnen, was nicht geht. Bis hier ist nichts geschrieben.
2. Alle Projekte sperren, die sich öffnen lassen. So öffnet niemand eines, während kopiert wird.
3. Ziel anlegen, falls es fehlt, und mit einer Probedatei beschreiben.
4. Ordner anlegen, Dateien kopieren (drei zugleich), jede Datei und jeden Ordner auf die Platte zwingen.
5. Prüfen: am Ziel Namen, Art und Größe; unter `.platform/` den Inhalt. Danach den alten Ort noch einmal ansehen, auch die Änderungszeiten der Dateien und Verknüpfungen: Hat ein anderes Programm etwas geändert, gilt das Verlegen als gescheitert.
6. Die Ordner über dem Ziel auf die Platte zwingen, dann die Einstellung schreiben, dann das Datenverzeichnis auf die Platte zwingen. Erst danach werden die alten Ordner für den Papierkorb genannt, und nur, wenn der Name des neuen Ordners und die Einstellung sicher auf der Platte sind.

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
| Die Zeit einer Kopie setzt nur Node, auf die Mikrosekunde genau | Entscheidung L-76 der Leitung. `files-index.json` vergleicht Nanosekunden, also wird nach dem Verlegen auf Linux einmal neu gehasht, auf dem Mac vermutlich auch; unter Windows kopiert das System die Zeit mit | – |
| `open` prüft nach dem Setzen der Sperre, ob der Ort noch gilt | Sonst könnte ein Projekt am alten Ort aufgehen, während es gerade umgezogen ist | – |

Ist nach einem Fehler nicht festzustellen, welcher Ort gilt, oder ist die Einstellung oder der Name des neuen Ordners noch nicht sicher auf der Platte, nennt das Ergebnis **nichts** für den Papierkorb. Dann bleibt schlimmstenfalls ein Ordner liegen.

## 6. Abweichungen von docs/architecture/

Keine. Nachzutragen durch die leitende Sitzung:

- `06-speicher.md`, Abschnitt 1:
  - Was als leerer Ordner gilt (nur `.DS_Store`, `.localized`, `desktop.ini`, `Thumbs.db` darin), und dass Ordner im Datenverzeichnis abgelehnt werden, außer `projects`.
  - Alle Projekte, die sich öffnen lassen, sind während des Verlegens gesperrt. Anlegen, die Liste ändern, eine Sicherungskopie einspielen und den Ordner eines Projekts erfragen warten, bis es zu Ende ist.
  - Hat ein anderes Programm am alten Ort inzwischen etwas geändert, scheitert das Verlegen mit `projects-changed`. Was das System selbst ablegt (`.DS_Store` und Ähnliches, `._…`), zählt nicht.
  - Verknüpfungen werden als Verknüpfungen kopiert; was keinen Inhalt hat (Sockets, Pipes), bleibt weg.
  - Fehlt der gewählte Ordner, meldet das Anlegen `disk-failed`, und das Verlegen wird mit `projects-folder-missing` abgelehnt.
  - Ist der Name des neuen Ordners oder die Einstellung nicht sicher auf der Platte, gilt der neue Ort, aber die alten Ordner kommen nicht in den Papierkorb.
- `06-speicher.md`, Abschnitt 4, Schritt 1: Die `.next`-Dateien werden nacheinander geschrieben und zugleich auf die Platte gezwungen; Schritt 2 beginnt erst, wenn alle fertig sind.
- `06-speicher.md`, Abschnitt 7: die zwei neuen Funktionen und Typen des Ports; dass `MoveProblem` keinen Verweis auf einen Text trägt (sonst gilt dort „Kennung und Verweis auf den Text“).

## Runde 1

Jeder Test lief zuerst auf dem alten Code und scheiterte dort, außer bei K2: Dort war der Code richtig, und der Test scheitert, wenn die Frage fehlt.

| Nr. | Test | Was er vorher meldete | Was geändert ist |
| --- | --- | --- | --- |
| K1 | `move.test.ts`: „can be used, and nothing goes to the trash: one that the user has just made“ und „… is made for the projects“ (Stromausfall danach und nach jedem Schritt), „names nothing if the disk fails at a folder further up“, „names nothing if it had to make a folder in a protected one“; als Gegenstück „names the old folders if only a folder further up is protected“ | Projekte nach dem Stromausfall an keinem der zwei Orte; neuer Ordner in einem geschützten wurde ganz abgelehnt | `forTrash` ist leer, solange der Name des neuen Ordners nicht sicher ist |
| K2 | „leaves everything as it was, also during the last look at the old place“ | ohne die letzte Frage: umgezogen statt abgebrochen | nur der Test |
| K3 | echte Platte: „goes on if the system puts … into the old folders meanwhile“ (vier Namen); im Arbeitsspeicher „goes on if the system only notes how a folder is shown“; `memory-disk.test.ts`: „changes with the names in it, as on a real disk, and with nothing else“ | `projects-changed` | Zeiten von Ordnern zählen nicht. Die Platte im Arbeitsspeicher meldet jetzt Ordnerzeiten. Ein neuer Ordner mit Inhalt lässt das Verlegen weiter scheitern (eigener Test) |
| K4 | „puts a backup in place where the projects are afterwards“, „tells the folder of a project where it is afterwards“ | Sicherung am alten Ort eingespielt, am neuen das kaputte Projekt; alter Ordner genannt | beide laufen in der Reihe des Speichers |
| K5 | `node-disk.test.ts`: „starts no other program“ | `node-disk.ts` startete eines | `touch` ist weg. Größte Abweichung auf Linux 1,1 Mikrosekunden bei 2.000 Dateien; Schranke im Test 2 Mikrosekunden, auf allen Systemen gleich |
| K6 | „are named all the same“ | `Gerät` fehlte in `forTrash` | Vergleich in NFC |
| K7 | – | – | Rohdaten in `ap05b-messwerte.md`, Abschnitt 3 und 6; Abschnitt 6 dieses Berichts vervollständigt |

**Zu K1, das zweite Zwingen.** Hingenommen wurde auch das Scheitern bei allen Ordnern weiter oben. Jetzt wird es nur noch hingenommen, wenn drei Dinge zusammenkommen: Es ist nicht der Ordner direkt über dem Ziel, das Verlegen hat dort nichts angelegt, und das System sagt „nicht erlaubt“ (`EPERM`, `EACCES`). Ganz streng geht es nicht: Unter Windows darf kaum jemand `C:\` zwingen, und dann kämen die alten Ordner dort nie in den Papierkorb. **Rest, der bleibt:** Hat der Nutzer gerade selbst zwei Ordner ineinander in einem geschützten angelegt und den inneren gewählt, könnte im Modell ein Stromausfall beide nehmen. Der Prüfbericht hält fest, dass übliche Dateisysteme den Namen beim Zwingen der Dateien mitsichern.

**Nebenbei behoben:** Ein noch nicht vorhandenes Ziel direkt in einem geschützten Ordner wurde mit `folder-not-usable` abgelehnt, obwohl es beim zweiten Versuch ging.

**`core/ports`:** nur ein Kommentar an `moveProjects` geändert, weil K4 ändert, welche Aufrufe warten.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows:** Der Stand von Runde 1 lief dort noch nicht. Runde 0 war dort grün, sagt die Leitung; gesehen habe ich die Protokolle nicht. Neu anzusehen: die Änderungszeit auf 2 Mikrosekunden und die vier Tests mit `.DS_Store` und Ähnlichem auf echter Platte.
- **Warum gleichzeitiges Zwingen unter Windows nicht hilft:** nur eine Vermutung (`ap05b-messwerte.md`, Abschnitt 4).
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

7. **Windows, Verknüpfungen auf Dateien:** Sie anzulegen braucht dort ein Sonderrecht. Fehlt es, scheitert das ganze Verlegen mit `disk-failed`; verloren geht nichts. Verknüpfungen auf Ordner brauchen das Recht nicht.
8. **AP6a, AP7: `ok: true` mit leerem `forTrash`** heißt: umgezogen, aber die alten Ordner bleiben liegen. Unter Windows wird das vorkommen, wenn das Ziel direkt auf einem Laufwerk liegt (`C:\Projekte`) und der Nutzer dort keine Verwalterrechte hat. Der Nutzer sollte das erfahren; der Weg zurück scheitert sonst an „nicht leer“.

## 10. Stand

- 23:52 `0cb56b3` Berichtsdatei angelegt, Tests je Abnahmepunkt vorgesehen
- 23:54 `fa0c957` Schreiben: `.next`-Dateien zugleich auf die Platte gezwungen; Test davor, Messung vorher und nachher
- 00:06 `2eec9e8` Ort als Einstellung und Verlegen, mit Tests; danach Gegenprobe mit zwölf entfernten Stellen
- 00:20 `9136bd1` Messung teilt die Zeit auf die Schritte auf
- 00:20 `284dadc` Tests für `together.ts`, Kommentare
- 00:35 `0cca90b` Bericht und Messwerte; darauf alle fünf Prüfbefehle
- 00:59 Bericht abgeschlossen; offen: Lauf bei GitHub auf Mac und Windows
- 01:46 `e963ab9` Runde 1: K1 bis K6 behoben, Gegenproben wiederholt
- 02:17 `38efb8c` Zwischenstand hochgeladen
- 02:37 `pnpm test:app` bestanden, Bericht abgeschlossen
