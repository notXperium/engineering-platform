# Messwerte AP6a

Messwerte zum Bericht `ap06a-bericht.md`. Uhrzeiten in UTC. Die Rohdaten liegen im Ordner `ap06a-messwerte/`; Skripte tragen dort die Endung `.txt`, damit keine Prüfung sie für Code der Anwendung hält.

| Datei | Was darin steht |
| --- | --- |
| `gegenproben.py.txt`, `gegenproben.log.txt` | die 38 Gegenproben, je mit allen gescheiterten Tests |
| `zufallslauf.sh.txt`, `zufallslauf-2500.log.txt` | der lange Zufallslauf, neu gefahren auf `f60c559` |
| `dienst-runde-1.log.txt` | die Messzeilen des Dienstes bei 2.000 Dateien nach Runde 1, auf drei Systemen (Tabelle im Bericht, Abschnitt 3) |
| `ueberwachung-1.test.ts.txt`, `ueberwachung-1-mac.log.txt`, `-linux.log.txt`, `-windows.log.txt` | erste Messung am Adapter: wer hat die Datei angelegt, wann wird sie gelöscht (36 Fälle) |
| `ueberwachung-2.test.ts.txt`, `ueberwachung-2-mac.log.txt`, `-linux.log.txt`, `-windows.log.txt` | zweite Messung: woher die Datei ihren Namen hat, was danach mit ihr geschieht (30 Fälle) |
| `versuche-loeschen.test.ts.txt`, `versuche-loeschen.log.txt` | viermal 40 Versuche: gleich nach dem Aufnehmen gelöscht, mit und ohne verspätete Überwachung |
| `nachstellung-mac.test.ts.txt`, `nachstellung-mac.log.txt` | die Nachstellung des roten Mac-Laufs. Sie zeigt eine mögliche Erklärung, nicht die Ursache (Abschnitt 4) |

**Nicht mehr belegbar:** Der erste lange Zufallslauf mit 1.500 Folgen je Fassung und die erste Fahrt der Gegenproben (vor dem Schärfen) liegen nur als Zusammenfassung unten vor; ihre vollen Ausgaben sind nicht aufgehoben. Der erste Lauf der viermal 40 Versuche ebenso; er wurde neu gefahren, mit etwas anderen Zahlen.

## 1. Der Dienst bei 2.000 Dateien, und Nachtragungen bei vollen Stapeln

Aus `apps/desktop/e2e/files-service-speed.test.ts`. Die Grenzen: 1.000 ms für 2.000 Dateien, 10 ms für eine Nachtragung, verglichen mit dem Median.

Bei GitHub, Lauf 53243522847 auf `a24f92a`.

Der Rechner für Windows war in diesem Lauf langsamer als im Lauf davor (`3b5a586`: Öffnen 321,9 ms, bis der Dateizustand da ist 403,0 ms, Nachtragung 3,4 ms). Alle Werte blieben in beiden Läufen unter den Grenzen.

| Median in ms | Linux | Windows | Mac | Grenze |
| --- | --- | --- | --- | --- |
| Öffnen, mit Dateidienst | 361,7 | 544,4 | 467,6 | 1.000 |
| Öffnen, ohne Dateidienst | 364,7 | 543,8 | 458,4 | 1.000 |
| Vom Öffnen, bis der Dateizustand da ist | 437,3 | 719,9 | 562,8 | 1.000 |
| Außerhalb umbenannt, bis das Modell den neuen Pfad hat | 233,8 | 257,1 | 274,0 | 1.000 |
| Verschoben, 200 volle Schritte | 4,1 | 6,1 | 3,7 | 10 |
| Geändert, 200 volle Schritte | 4,0 | 6,1 | 4,0 | 10 |

Linux:

```text
[files] linux x64 | 2,000 files compared for the first time, all of them hashed: 930 ms
[limit] linux x64 | 2,000 files, opening the project | median 361.7 ms, longest 396.6 ms, limit 1000 ms | 382.6 372.2 353.7 361.7 367.3 356.0 352.4 358.0 396.6
[limit] linux x64 | 2,000 files, opening it without a service for files | median 364.7 ms, longest 398.0 ms, limit 1000 ms | 398.0 374.4 383.2 353.2 364.0 364.7 350.2 351.0 374.4
[limit] linux x64 | 2,000 files, from opening until the status is known, nothing has changed | median 437.3 ms, longest 485.5 ms, limit 1000 ms | 464.3 485.5 424.6 437.3 483.6 427.6 424.7 429.7 478.0
[limit] linux x64 | 2,000 files, one renamed outside, until the model has the new path | median 233.8 ms, longest 238.3 ms, limit 1000 ms | 238.3 236.7 233.9 237.8 233.3 232.3 233.4 232.4 233.8
[limit] linux x64 | a file was moved outside, 200 steps for undo hold it | median 4.1 ms, longest 7.9 ms, limit 10 ms | 7.9 6.3 5.5 5.6 5.3 4.6 4.1 5.6 4.0 4.4 5.3 5.8 4.1 4.1 4.1 4.7 4.0 3.9 4.0 3.9 3.9 3.9 4.0 3.8 4.0
[limit] linux x64 | a file was changed outside, 200 steps for undo hold it | median 4.0 ms, longest 7.6 ms, limit 10 ms | 7.6 4.2 4.1 4.1 6.3 4.5 4.0 3.9 4.0 4.0 3.9 4.1 4.0 3.9 4.0 3.9 5.1 4.0 4.0 3.9 4.0 4.1 4.0 4.1 4.0
```

Windows:

```text
[files] win32 x64 | 2,000 files compared for the first time, all of them hashed: 1968 ms
[limit] win32 x64 | 2,000 files, opening the project | median 544.4 ms, longest 574.8 ms, limit 1000 ms | 574.8 556.6 544.4 552.5 543.0 538.6 551.2 538.6 535.2
[limit] win32 x64 | 2,000 files, opening it without a service for files | median 543.8 ms, longest 1089.9 ms, limit 1000 ms | 590.7 1089.9 548.9 543.8 550.8 541.4 541.8 542.7 540.4
[limit] win32 x64 | 2,000 files, from opening until the status is known, nothing has changed | median 719.9 ms, longest 813.6 ms, limit 1000 ms | 764.8 813.6 708.1 719.9 779.8 708.7 715.6 767.6 697.3
[limit] win32 x64 | 2,000 files, one renamed outside, until the model has the new path | median 257.1 ms, longest 273.0 ms, limit 1000 ms | 270.2 259.5 256.5 255.5 255.5 259.0 273.0 257.1 252.2
[limit] win32 x64 | a file was moved outside, 200 steps for undo hold it | median 6.1 ms, longest 11.9 ms, limit 10 ms | 10.7 10.2 8.4 10.2 11.9 6.3 6.1 6.2 6.0 6.1 6.1 6.0 6.2 6.3 6.0 6.8 6.0 6.0 6.1 6.0 5.9 6.5 6.1 5.9 6.0
[limit] win32 x64 | a file was changed outside, 200 steps for undo hold it | median 6.1 ms, longest 11.2 ms, limit 10 ms | 8.4 6.5 6.3 6.2 11.2 6.0 6.0 6.0 6.3 6.2 6.2 6.1 6.0 6.0 6.1 6.1 6.1 6.1 6.3 6.0 6.1 6.1 6.0 6.2 6.2
```

Mac:

```text
[files] darwin arm64 | 2,000 files compared for the first time, all of them hashed: 1254 ms
[limit] darwin arm64 | 2,000 files, opening the project | median 467.6 ms, longest 536.8 ms, limit 1000 ms | 536.8 476.7 406.6 427.6 467.6 490.3 484.6 402.5 383.1
[limit] darwin arm64 | 2,000 files, opening it without a service for files | median 458.4 ms, longest 575.0 ms, limit 1000 ms | 575.0 460.5 407.3 369.2 442.7 570.8 518.7 435.5 458.4
[limit] darwin arm64 | 2,000 files, from opening until the status is known, nothing has changed | median 562.8 ms, longest 669.6 ms, limit 1000 ms | 669.6 577.2 488.6 520.7 562.8 617.7 597.9 467.7 464.0
[limit] darwin arm64 | 2,000 files, one renamed outside, until the model has the new path | median 274.0 ms, longest 375.8 ms, limit 1000 ms | 133.0 278.5 374.1 339.2 272.1 274.0 262.5 375.8 254.1
[limit] darwin arm64 | a file was moved outside, 200 steps for undo hold it | median 3.7 ms, longest 14.2 ms, limit 10 ms | 14.2 5.3 12.7 6.5 9.0 3.7 3.9 5.5 5.2 4.0 3.7 3.6 3.6 3.6 3.7 3.7 3.3 3.3 3.8 3.7 3.5 5.2 3.6 3.5 10.0
[limit] darwin arm64 | a file was changed outside, 200 steps for undo hold it | median 4.0 ms, longest 10.0 ms, limit 10 ms | 6.6 7.7 4.0 3.8 6.0 3.9 3.6 3.4 3.6 9.8 3.5 3.9 3.6 9.6 3.4 8.5 3.5 5.9 3.4 10.0 4.0 7.0 5.0 5.8 5.3
```

## 2. Gegenproben

Je Zeile ist eine Stelle des Dienstes herausgenommen oder verändert. Gelaufen sind `project-files`, `service-files` (ohne echte Platte), `projects-place`, `files-random`, `files-restart` und `throttle`, auf `7dfdc2d`. Alle gescheiterten Tests stehen in `gegenproben.log.txt`.

Bei der ersten Fahrt (02:16 bis 02:27) blieben M01, M12, M14, M19 und M27 unbemerkt, bei der Prüfung M33, M34 und M35. Zu jeder gibt es jetzt einen Test.

| Nr. | Was geändert war | Gescheiterte Tests | Der erste davon |
| --- | --- | --- | --- |
| M01 | eigene Datei nicht gemerkt | 1 | project-files.test.ts > who may do what > a file that is being saved while it is renamed here, or right after it was made, is no riddle |
| M02 | Nachtragung mit Herkunft user | 13 | files-random.test.ts > nothing ever comes apart: as on Linux |
| M03 | Aufnehmen mit Herkunft external | 16 | service-files.test.ts > the files of a project through the service in memory, as on Linux > files from outside > copies and adds them by their type, linked, as one step f |
| M04 | Gedaechtnis nicht gespeichert | 13 | files-restart.test.ts > a renamed and moved file keeps its links, in use and over a new start: in memory |
| M05 | Geloeschte nicht vergessen | 1 | project-files.test.ts > what the service remembers > forgets artifacts that are gone when the project is closed, not before |
| M06 | Antwort ohne Vergleich des Hash | 1 | project-files.test.ts > the question which file it is > is asked again if the chosen file has changed since it was shown |
| M07 | None ohne Vergleich des Gezeigten | 3 | project-files.test.ts > the question which file it is > is asked again if the chosen file has changed since it was shown |
| M08 | kein Abgleich nach Undo | 5 | files-random.test.ts > nothing ever comes apart: as on Linux |
| M09 | kein zweites Lesen nach Beginn der Ueberwachung | 93 | files-restart.test.ts > a renamed and moved file keeps its links, in use and over a new start: in memory |
| M10 | Lesefehler nicht gesagt | 2 | project-files.test.ts > when the files cannot be read > says so, enters nothing, keeps what was known, and goes on when they are back |
| M11 | remember-Fehler nicht im Protokoll | 2 | project-files.test.ts > when the files cannot be read > writes into the log that nothing could be remembered, without a path, and goes on |
| M12 | nicht gewartet, bis der Ordner frei ist | 1 | project-files.test.ts > opening a project > does not wait for a watch that has not begun when the project is closed |
| M13 | beim Verlegen nichts abgelehnt | 1 | projects-place.test.ts > moving all projects > meanwhile nobody changes the projects or opens one, until it is done or stopped |
| M14 | verlangter statt gelesener Pfad | 1 | project-files.test.ts > who may do what > a folder that is there with other capitals gives its name to the path |
| M15 | Befunde zu Dateien fehlen | 5 | project-files.test.ts > the question which file it is > is a finding, and the chosen file is entered from outside: no step for undo |
| M16 | Fortschritt ungebremst | 3 | project-files.test.ts > while files are added > tells how far it is at most ten times a second |
| M17 | doppelt verknuepft | 2 | service-files.test.ts > the files of a project through the service in memory, as on Linux > files from outside > copies nothing if the very same file is there, and gives  |
| M18 | vor der Aktion nicht gelesen | 5 | project-files.test.ts > the question which file it is > is asked again if the chosen file has changed since it was shown |
| M19 | Auswahl verfaellt waehrend des Kopierens | 1 | project-files.test.ts > while files are added > forgets a selection after ten minutes, but not while it is used |
| M20 | ohne Probe am Modell | 1 | project-files.test.ts > before anything of the user is touched > it is sure that the model takes the files: nothing is copied for a link that cannot be |
| M21 | nicht nacheinander | 1 | project-files.test.ts > while files are added > no comparison sees a part of them, although a hint comes in the middle |
| M22 | Papierkorb mit dem Pfad des Modells | 1 | project-files.test.ts > before anything of the user is touched > the system gets the name as the disk writes it, also in another normal form |
| M23 | im Weg liegt etwas anderes, trotzdem weiter | 1 | project-files.test.ts > before anything of the user is touched > what lies there is still what was read, or nothing is replaced |
| M24 | fehlende Artefakte im Ordner bleiben zurueck | 4 | service-files.test.ts > the files of a project through the service in memory, as on Linux > what the user does in the project > deletes into the trash, says before what g |
| M25 | Kopien nicht verworfen | 2 | project-files.test.ts > if the system refuses the trash > for the second one, the first is replaced completely and the rest is as it was |
| M26 | Papierkorb scheitert, trotzdem ersetzt | 2 | project-files.test.ts > if the system refuses the trash > for the second one, the first is replaced completely and the rest is as it was |
| M27 | fuer sich aufgenommen gilt nicht als abgelehnt | 1 | project-files.test.ts > the question which file it is > a file that is added for itself is out of the question |
| M28 | Dateizustand immer neu gemeldet | 9 | project-files.test.ts > opening a project > works without a watch: it looks when the window comes to the front, and the log says so |
| M29 | alte Ordner geblieben, nicht gesagt | 1 | projects-place.test.ts > moving all projects > says that the old folders are still there, and why |
| M30 | Abbruch gilt fuer den naechsten Versuch | 1 | projects-place.test.ts > moving all projects > meanwhile nobody changes the projects or opens one, until it is done or stopped |
| M31 | Schliessen wartet auf die Ueberwachung | 1 | project-files.test.ts > opening a project > does not wait for a watch that has not begun when the project is closed |
| M32 | Oeffnen wartet auf den ersten Abgleich | 102 | files-random.test.ts > nothing ever comes apart: as on Linux |
| M33 | Gedaechtnis eines abgelehnten Laufs gespeichert | 1 | project-files.test.ts > a run whose changes the model does not take > counts for nothing: nothing is remembered, and the next run finds the same |
| M34 | bei jedem Hinweis alles gelesen | 1 | project-files.test.ts > after a hint only the folders are read in which something has changed |
| M35 | eine Zeile im Protokoll je Stueck der Vorschau | 1 | project-files.test.ts > the pieces of a preview are no lines of the log, but a piece that fails is |
| M36 | kommt das Fenster nach vorn, wird nicht alles gelesen | 3 | project-files.test.ts > after a hint only the folders are read in which something has changed |
| M37 | letzter Stand des Fortschritts fehlt | 3 | project-files.test.ts > while files are added > tells how far it is at most ten times a second |
| M38 | Ordner nicht vor dem Kopieren geprueft | 3 | project-files.test.ts > while files are added > looks at the folder before it copies anything |

## 3. Lange Zufallsläufe

`files-random.test.ts` mit mehr Folgen und anderen Startwerten, Linux:

| Folgen | Ergebnis |
| --- | --- |
| 1.500 je Fassung (Startwerte 777001, 777002) | „wie am Mac“ scheitert nach 319 Folgen. Ursache im Ersatz: Die gedachte Platte meldete eine Datei mit der Großschreibung des Aufrufers statt der eigenen. Behoben, mit Test |
| 2.500 je Fassung (777011, 777012) | bestanden, 595 s; auf `f60c559` noch einmal, 591 s |

Fest im Repository sind 60 Folgen je Fassung.

## 4. Mac: das Löschen wird nicht gemeldet

**Erste Messung** (Mac, `f60c559`, Lauf 53251920732): In wie vielen Fällen kam nach dem Löschen ein Hinweis? Je Feld ein neuer und ein vorhandener Ordner.

| Wie die Datei an ihren Platz kam | nach 0 ms | 200 ms | 1.000 ms | 3.000 ms |
| --- | --- | --- | --- | --- |
| written directly | 2 von 2 | 2 von 2 | 2 von 2 | 2 von 2 |
| written aside and renamed | 2 von 2 | 2 von 2 | 2 von 2 | 2 von 2 |
| added by the application | 2 von 2 | 0 von 2 | 0 von 2 | 0 von 2 |
| there before, and renamed here | 2 von 2 | 0 von 2 | 0 von 2 | 0 von 2 |
| added by the application (Uhr der Tests) | 1 von 2 | – | 0 von 2 | – |

**Zweite Messung** (Mac, `cd7e680`, Lauf 53253646607): Meldet die Bibliothek, was 1 s später mit der Datei geschieht?

| Woher die Datei ihren Namen hat | removed | moved out of the project | renamed | written into | saved with a new file | removed after a new start |
| --- | --- | --- | --- | --- | --- | --- |
| put there by the application | **nein** | ja | ja | ja | ja | **nein** |
| renamed by the system | ja | ja | ja | ja | ja | ja |
| had a second name for a moment | **nein** | ja | ja | ja | ja | **nein** |
| took the place of an empty file | ja | ja | ja | ja | ja | ja |
| took the place of an empty file with a mark | ja | ja | ja | ja | ja | ja |

Unter Linux und Windows (dieselben zwei Läufe) kam in allen 66 Fällen eine Meldung.

**Was das sagt.** Eine Datei, die einmal einen zweiten Namen hatte (`link`, dann `unlink`), meldet am Mac ihr endgültiges Löschen nie mehr. So gab der Adapter jeder Datei ihren Namen. Ob das System schweigt oder die Bibliothek aussortiert, ist nicht geklärt.

**Die erste Erklärung ist nicht belegt.** Nach dem roten Lauf auf `3b5a586` hielt ich das Bündeln der Bibliothek für die Ursache: Was sie zusammen als angelegt und gelöscht sieht, lässt sie weg (`Event.hh`, `getEvents`). Damit ließ sich unter Linux dieselbe Meldung erzeugen (`nachstellung-mac.log.txt`), aber nur mit einem angenommenen Bündel von 1 s. Der zweite Name allein erklärt auch diesen Lauf.

Ob das Bündeln überhaupt je etwas verschluckt, zeigen viermal 40 Versuche unter Linux: mit der Bibliothek, wie sie ist, nie; mit künstlichen Bündeln von 200 ms bei einem Teil.

| Überwachung | Gelöscht nach | gemeldet | erst gefunden, als das Fenster nach vorn kam | nie |
| --- | --- | --- | --- | --- |
| die Bibliothek unter Linux | 0 ms | 40 | 0 | 0 |
| die Bibliothek unter Linux | 20 ms | 40 | 0 | 0 |
| die Bibliothek unter Linux | 200 ms | 40 | 0 | 0 |
| die Bibliothek unter Linux | 700 ms | 40 | 0 | 0 |
| in Bündeln von 200 ms | 0 ms | 26 | 14 | 0 |
| in Bündeln von 200 ms | 20 ms | 24 | 16 | 0 |
| in Bündeln von 200 ms | 200 ms | 40 | 0 | 0 |
| in Bündeln von 200 ms | 700 ms | 40 | 0 | 0 |
