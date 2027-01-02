# Messwerte AP6a

Rohdaten zum Bericht `ap06a-bericht.md`. Uhrzeiten in UTC.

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

Je Zeile ist eine Stelle des Dienstes herausgenommen oder verändert. Gelaufen sind `project-files`, `service-files` (ohne echte Platte), `projects-place`, `files-random` und `files-restart`. Linux, 02.01.2027, 02:16 bis 02:27; M32 um 03:30, weil die erste Fassung etwas anderes prüfte als ihr Name sagte.

| Nr. | Was geändert war | Gescheiterte Tests | Der erste davon |
| --- | --- | --- | --- |
| M01 | eigene Datei nicht gemerkt | zuerst 0; nach dem Schärfen 1 | who may do what > a file that is being saved while it is renamed here, or right after it was made, is no riddle |
| M02 | Nachtragung mit Herkunft user | 9 | nothing ever comes apart: as on Linux |
| M03 | Aufnehmen mit Herkunft external | 16 | the files of a project through the service in memory, as on Linux > files from outside > copies and adds them by their type, linke |
| M04 | Gedaechtnis nicht gespeichert | 8 | a renamed and moved file keeps its links, in use and over a new start: in memory |
| M05 | Geloeschte nicht vergessen | 1 | what the service remembers > forgets artifacts that are gone when the project is closed, not before |
| M06 | Antwort ohne Vergleich des Hash | 1 | the question which file it is > is asked again if the chosen file has changed since it was shown |
| M07 | None ohne Vergleich des Gezeigten | 1 | the question which file it is > is asked again if the chosen file has changed since it was shown |
| M08 | kein Abgleich nach Undo | 4 | nothing ever comes apart: as on Linux |
| M09 | kein zweites Lesen nach Beginn der Ueberwachung | 31 | a renamed and moved file keeps its links, in use and over a new start: in memory |
| M10 | Lesefehler nicht gesagt | 2 | when the files cannot be read > says so, enters nothing, keeps what was known, and goes on when they are back |
| M11 | remember-Fehler nicht im Protokoll | 1 | when the files cannot be read > writes into the log that nothing could be remembered, without a path, and goes on |
| M12 | nicht gewartet, bis der Ordner frei ist | zuerst 0; nach dem Schärfen 1 | opening a project > does not wait for a watch that has not begun when the project is closed |
| M13 | beim Verlegen nichts abgelehnt | 1 | moving all projects > meanwhile nobody changes the projects or opens one, until it is done or stopped |
| M14 | verlangter statt gelesener Pfad | zuerst 0; nach dem Schärfen 1 | who may do what > a folder that is there with other capitals gives its name to the path |
| M15 | Befunde zu Dateien fehlen | 3 | the question which file it is > is a finding, and the chosen file is entered from outside: no step for undo |
| M16 | Fortschritt ungebremst | 2 | while files are added > tells how far it is at most ten times a second |
| M17 | doppelt verknuepft | 2 | the files of a project through the service in memory, as on Linux > files from outside > copies nothing if the very same file is t |
| M18 | vor der Aktion nicht gelesen | 3 | the question which file it is > is asked again if the chosen file has changed since it was shown |
| M19 | Auswahl verfaellt waehrend des Kopierens | zuerst 0; nach dem Schärfen 1 | while files are added > forgets a selection after ten minutes, but not while it is used |
| M20 | ohne Probe am Modell | 1 | before anything of the user is touched > it is sure that the model takes the files: nothing is copied for a link that cannot be |
| M21 | nicht nacheinander | 1 | while files are added > no comparison sees a part of them, although a hint comes in the middle |
| M22 | Papierkorb mit dem Pfad des Modells | 1 | before anything of the user is touched > the system gets the name as the disk writes it, also in another normal form |
| M23 | im Weg liegt etwas anderes, trotzdem weiter | 1 | before anything of the user is touched > what lies there is still what was read, or nothing is replaced |
| M24 | fehlende Artefakte im Ordner bleiben zurueck | 4 | the files of a project through the service in memory, as on Linux > what the user does in the project > deletes into the trash, sa |
| M25 | Kopien nicht verworfen | 2 | if the system refuses the trash > for the second one, the first is replaced completely and the rest is as it was |
| M26 | Papierkorb scheitert, trotzdem ersetzt | 2 | if the system refuses the trash > for the second one, the first is replaced completely and the rest is as it was |
| M27 | fuer sich aufgenommen gilt nicht als abgelehnt | zuerst 0; nach dem Schärfen 1 | the question which file it is > a file that is added for itself is out of the question |
| M28 | Dateizustand immer neu gemeldet | 9 | opening a project > works without a watch: it looks when the window comes to the front, and the log says so |
| M29 | alte Ordner geblieben, nicht gesagt | 1 | moving all projects > says that the old folders are still there, and why |
| M30 | Abbruch gilt fuer den naechsten Versuch | 1 | moving all projects > meanwhile nobody changes the projects or opens one, until it is done or stopped |
| M31 | Schliessen wartet auf die Ueberwachung | 1 | opening a project > does not wait for a watch that has not begun when the project is closed |
| M32 | Öffnen wartet auf einen Aufruf in der Reihe der Dateien | 83 | nothing ever comes apart: as on Linux |

Dazu, nach 02:57: Kommt das Fenster nach vorn und der Dienst liest dann nicht alles, scheitern zwei Tests („works without a watch…“, „finds a file that came and went at once…“).

## 3. Lange Zufallsläufe

`files-random.test.ts` mit mehr Folgen und anderen Startwerten, Linux:

| Folgen | Ergebnis |
| --- | --- |
| 1.500 je Fassung (Startwerte 777001, 777002) | „wie am Mac“ scheitert nach 319 Folgen. Ursache im Ersatz: Die gedachte Platte meldete eine Datei mit der Großschreibung des Aufrufers statt der eigenen. Behoben, mit Test |
| 2.500 je Fassung (777011, 777012) | bestanden, 595 s |

Fest im Repository sind 60 Folgen je Fassung.

## 4. Mac rot auf `3b5a586`: die Nachstellung

Der alte Test „copies nothing if the very same file is there…“ unter Linux auf echter Platte. Die Überwachung ist nachgestellt: Ein neuer Ordner wird allein und sofort gemeldet; Ereignisse an Dateien warten auf 1 s Ruhe; im selben Bündel Angelegtes und dann Gelöschtes fällt weg, wie in `Event.hh`; das Erzwingen auf die Platte dauert 120 ms. Zeit in ms:

```text
 766 STEP add1
1057 told: files/mechanical (folder)
1058 into the bundle: made …platform-part
1186 into the bundle: gone …platform-part
1186 into the bundle: made case.step
1267 STEP add1 done
1680 STEP remove
1731 into the bundle: gone case.step
2732 told: nothing, 4 left out
Error: It never came so: {"status":{"scanning":false,"watching":true,"folders":["files/mechanical"],"missing":[],"unclear":[],"unregistered":[]}}
```

| Testreihe auf echter Platte, mit dieser Überwachung | Ergebnis |
| --- | --- |
| alte Vorbereitung, drei Tests, die außerhalb löschen | 1 von 3 scheitert, der vom Mac |
| neue Vorbereitung, alle 22 Tests, 50 ms und 1.000 ms Ruhe | bestanden |

Wie oft der Dienst ein Löschen gleich nach dem Aufnehmen nicht bemerkt, und ob er es beim Zurückkehren ins Fenster findet (je 40 Versuche, Bündel von 200 ms):

| Gelöscht nach | nie gemeldet | dann gefunden |
| --- | --- | --- |
| 0 ms | 13 | 13 |
| 20 ms | 18 | 18 |
| 200 ms | 0 | – |
| 700 ms | 0 | – |

Mit der Bibliothek, wie sie unter Linux läuft: in allen vier Zeilen 0 von 40 nicht gemeldet.
