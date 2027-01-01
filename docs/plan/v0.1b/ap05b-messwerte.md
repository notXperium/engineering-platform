# Rohdaten zu AP5b

Belege zu den Zahlen in `ap05b-bericht.md`. Zeiten in Millisekunden. Die Werte in Abschnitt 1 bis 3 sind vom Rechner der Sitzung (Linux, 4 Kerne), während AP3 daneben gebaut wurde. Werte von Windows und Mac stehen in Abschnitt 4; die leitende Sitzung hat sie aus dem Protokoll bei GitHub abgeschrieben.

## 1. Die ganze Messung, vorher und nachher

`node packages/testing/src/measure-store.ts`, je 15 Werte, abwechselnd auf der Basis `5b25737` („base“) und auf `fa0c957` („new“), 31.12.2026. „With their text“ enthält das Erzeugen der Zeilen (der größte Teil); dort werden zwei Dateien geschrieben, danach einmal eine einzelne („only the disk“).

```text
== base round 1 23:54:51 load 0.80
Node v22.24.0, linux
create: median 377 ms; raw 377
write elements and links, with their text: median 39 ms; raw 41, 37, 39, 39, 39, 40, 39, 67, 39, 40, 39, 41, 72, 40, 39
write elements, only the disk: median 8 ms; raw 8, 9, 8, 8, 19, 8, 9, 9, 8, 9, 8, 9, 8, 9, 8
small project: create: median 15 ms; raw 15
== new round 1 23:54:56 load 0.81
Node v22.24.0, linux
create: median 382 ms; raw 382
write elements and links, with their text: median 40 ms; raw 41, 66, 39, 39, 38, 42, 72, 38, 42, 39, 40, 54, 38, 37, 40
write elements, only the disk: median 9 ms; raw 8, 8, 9, 9, 9, 10, 10, 8, 8, 9, 8, 9, 9, 8, 8
small project: create: median 16 ms; raw 16
== base round 2 23:55:00 load 1.07
Node v22.24.0, linux
create: median 378 ms; raw 378
write elements and links, with their text: median 40 ms; raw 46, 51, 40, 38, 38, 76, 39, 42, 41, 40, 70, 40, 41, 39, 38
write elements, only the disk: median 8 ms; raw 9, 8, 8, 8, 8, 8, 8, 9, 8, 8, 8, 9, 9, 8, 8
small project: create: median 15 ms; raw 15
== new round 2 23:55:05 load 1.06
Node v22.24.0, linux
create: median 374 ms; raw 374
write elements and links, with their text: median 41 ms; raw 42, 47, 41, 37, 38, 54, 42, 44, 41, 40, 41, 43, 49, 35, 37
write elements, only the disk: median 9 ms; raw 9, 8, 8, 11, 8, 10, 10, 12, 12, 21, 10, 9, 8, 7, 8
small project: create: median 14 ms; raw 14
== base round 3 23:55:09 load 1.06
Node v22.24.0, linux
create: median 385 ms; raw 385
write elements and links, with their text: median 43 ms; raw 44, 56, 42, 40, 42, 45, 49, 44, 71, 43, 43, 43, 54, 43, 42
write elements, only the disk: median 9 ms; raw 9, 8, 10, 9, 9, 26, 10, 9, 9, 10, 8, 10, 10, 10, 9
small project: create: median 15 ms; raw 15
== new round 3 23:55:14 load 1.05
Node v22.24.0, linux
create: median 402 ms; raw 402
write elements and links, with their text: median 41 ms; raw 46, 45, 72, 40, 42, 41, 45, 72, 40, 40, 41, 39, 41, 42, 40
write elements, only the disk: median 10 ms; raw 9, 11, 9, 11, 11, 11, 10, 9, 10, 9, 9, 9, 20, 10, 10
small project: create: median 16 ms; raw 16
```

Mediane, drei Runden: zwei Dateien 39, 40, 43 vorher und 40, 41, 41 nachher; eine Datei 8, 8, 9 vorher und 9, 9, 10 nachher. Die Unterschiede liegen in der Streuung der Runden. Bei einer einzelnen Datei ist der Ablauf vorher und nachher derselbe.

## 2. Zugleich und nacheinander, abwechselnd im selben Lauf

`packages/store/src/measure.test.ts`, „writes three files with their forcing at the same time and in turn“, auf `284dadc`, 01.01.2027, drei Läufe zu je zwölf Werten. „In turn“ ist der Ablauf von v0.1a, im Test nachgestellt. Die Zeilen „in one write“ teilen die Zeit auf die Schritte auf; was zugleich läuft, zählt dort mehrfach („force files“ ist bei „together“ also größer als die Zeit, die wirklich vergeht).

```text
== 00:34:52, Last 2.29
write three files, forced together: median 16 ms; raw 12, 16, 15, 16, 16, 15, 15, 18, 16, 18, 14, 18
write three files, forced in turn: median 17 ms; raw 15, 16, 17, 16, 19, 15, 32, 16, 18, 16, 18, 17
in one write, forced together, in ms: list 0.2, stamp 1.2, write 1.7, force files 4.5, force folders 1.3, rename 1.5, remove 0.3, read 2.6
in one write, forced in turn, in ms: list 1.5, stamp 1.7, write 1.4, force files 3.1, force folders 0.9, rename 1.5, remove 0.3, read 2.5
== 00:34:55, Last 2.19
write three files, forced together: median 16 ms; raw 13, 17, 17, 19, 15, 16, 15, 16, 15, 16, 15, 15
write three files, forced in turn: median 17 ms; raw 22, 17, 19, 16, 33, 16, 16, 17, 17, 19, 18, 17
in one write, forced together, in ms: list 0.2, stamp 1.2, write 1.6, force files 4.3, force folders 0.9, rename 1.5, remove 0.3, read 2.9
in one write, forced in turn, in ms: list 0.6, stamp 1.6, write 1.6, force files 3.3, force folders 1.0, rename 1.5, remove 1.6, read 2.2
== 00:34:57, Last 2.19
write three files, forced together: median 15 ms; raw 13, 17, 15, 16, 14, 16, 14, 16, 15, 15, 14, 16
write three files, forced in turn: median 17 ms; raw 17, 16, 18, 16, 20, 16, 33, 16, 17, 17, 22, 17
in one write, forced together, in ms: list 0.3, stamp 1.2, write 1.4, force files 4.3, force folders 1.0, rename 1.5, remove 0.3, read 2.7
in one write, forced in turn, in ms: list 1.4, stamp 1.2, write 1.5, force files 3.7, force folders 1.0, rename 1.5, remove 0.3, read 3.1
```

Mediane: 16, 16, 15 zugleich und 17, 17, 17 nacheinander. Das Zwingen ist auf diesem Rechner ein kleiner Teil des Schreibens, deshalb bringt es hier rund eine Millisekunde.

## 3. Das Schreiben in der gebauten Anwendung, Rechner der Sitzung

Die Zeilen `write` aus `apps/desktop/e2e/service-speed.test.ts`, 01.01.2027. Lauf auf `2eec9e8` (Beginn 00:16:28 UTC):

```text
[limit] linux x64 | large project: write | median 43.2 ms, longest 45.0 ms, limit 100 ms | 41.2 42.0 43.4 42.6 42.4 43.3 43.3 43.2 45.0
[limit] linux x64 | with a view of all places: write | median 47.3 ms, longest 58.6 ms, limit 100 ms | 46.6 50.0 45.0 46.9 48.0 46.9 58.6 50.4 47.3
[limit] linux x64 | with a view of 500 places: write | median 43.7 ms, longest 45.2 ms, limit 100 ms | 44.0 45.2 45.2 43.9 42.3 42.3 42.7 43.7 43.5
[limit] linux x64 | with a damaged line: write | median 43.8 ms, longest 46.6 ms, limit 100 ms | 45.1 44.3 46.3 46.6 43.8 43.2 42.7 42.8 42.5
```

Lauf auf `0cca90b` (Beginn 00:39:38 UTC):

```text
[limit] linux x64 | large project: write | median 44.7 ms, longest 48.0 ms, limit 100 ms | 42.4 44.9 48.0 44.7 41.4 41.5 47.4 41.4 46.7
[limit] linux x64 | with a view of all places: write | median 47.7 ms, longest 68.8 ms, limit 100 ms | 45.8 47.6 68.8 49.8 52.4 46.9 48.2 45.8 47.7
[limit] linux x64 | with a view of 500 places: write | median 45.7 ms, longest 110.2 ms, limit 100 ms | 110.2 54.2 45.7 48.3 43.7 55.2 43.3 45.0 45.3
[limit] linux x64 | with a damaged line: write | median 45.0 ms, longest 55.0 ms, limit 100 ms, here 107.2 ms | 40.4 42.2 49.7 45.0 55.0 45.6 44.8 43.6 46.8
```

## 4. Windows, Mac und Linux bei GitHub

Lauf 53066165379 auf `4f58e89`, Zahlen von der leitenden Sitzung abgeschrieben; das Protokoll selbst habe ich nicht gesehen.

Windows:

```text
write three files, forced together: median 85 ms; raw 85, 74, 59, 89, 72, 82, 207, 100, 72, 96, 90, 82
write three files, forced in turn: median 79 ms; raw 80, 75, 77, 389, 79, 74, 82, 77, 90, 72, 70, 143
in one write, forced together, in ms: list 1.3, stamp 3.6, write 5.6, force files 115.7, force folders 15.3, rename 3.3, remove 0.7, read 7.6
in one write, forced in turn, in ms: list 0.7, stamp 3.9, write 11.4, force files 52.1, force folders 21.9, rename 4.5, remove 0.7, read 3.9
[limit] win32 x64 | large project: write | median 115.4 ms, longest 127.8 ms, limit 200 ms | 117.6 115.4 127.8 107.2 118.7 105.1 119.3 107.0 97.8
```

Die drei anderen Zeilen `write` dort: Median 125,1, 120,2 und 115,4. Vor dem Paket (AP1, `5a13696`, ein anderer Lauf): Median 98,8, größter Wert 183,0.

Mac:

```text
forced together: median 27 ms; raw 20, 28, 27, 26, 27, 31, 22, 27, 25, 40, 18, 22
forced in turn: median 30 ms; raw 32, 35, 30, 26, 29, 24, 36, 29, 27, 31, 37, 26
```

`large project: write` auf dem Mac: Median 40,6, vorher 51,0. Linux bei GitHub: zugleich 34, nacheinander 29; `large project: write` Median 54,2.

**Was das heißt:**

- Unter Windows bringt das gleichzeitige Zwingen nichts Messbares (85 gegen 79). Ein Gewinn lässt sich aus diesen Werten nicht ablesen; dass es dort etwas langsamer ist, lässt sich auch nicht ausschließen. Beide Reihen haben Ausreißer (207 und 389).
- Die Aufteilung zeigt, warum: Jedes Zwingen dauert zugleich rund doppelt so lange wie allein (Summe 115,7 statt 52,1). Es sieht so aus, als arbeite die Platte die Aufträge dort trotzdem nacheinander ab. Geprüft ist diese Erklärung nicht.
- 98,8 vorher und 115,4 nachher kommen von zwei verschiedenen Rechnern. Die Mediane schwankten dort schon vor dem Paket zwischen 76 und 145.
- 100 ms hält Windows nicht. Auch der Ablauf nacheinander läge nicht sicher darunter.

Bei drei Datendateien wird achtmal etwas auf die Platte gezwungen: drei neue Dateien, ihr Ordner, die Vormerkung, und dreimal ein Ordner. Nur die drei Dateien laufen zugleich; die übrigen fünf Schritte müssen aufeinander folgen.

## 5. Änderungszeit einer Kopie, Linux

2.000 Dateien mit `nodeDisk.copyFile` kopiert, auf dem Stand `e963ab9`, 01.01.2027. Die Hälfte trug die Zeit, die das System ihr gab, die andere Hälfte Zeiten zwischen 2001 und 2027 mit beliebigen Nanosekunden. Abweichung der Kopie in Nanosekunden:

```text
files 2000 min -1131 max 205 equal 4
```

Die größte Abweichung ist also 1,1 Mikrosekunden. Die Schranke im Test ist 2 Mikrosekunden.

## 6. Gegenproben

Auf `e963ab9` (vor dem Commit, gleicher Code), jede Änderung einzeln, danach zurückgenommen. Läufe: `move.test.ts`, `forcing-together.test.ts`, `node-disk.test.ts`, `project-store.test.ts`. a bis l sind die aus Runde 0 (g, „ohne `touch`“, ist mit K5 entfallen), m bis u sind neu. Lange Testnamen sind gekürzt.

| | Was weggenommen wurde | Tests, die scheitern | Einer davon |
| --- | --- | --- | --- |
| a | Datenverzeichnis nach dem Umstellen nicht gezwungen | 2 | „is safe from a power failure once the old folders are for the trash“ |
| b | Ordner über dem Ziel nicht gezwungen | 10 | „can be used, and nothing goes to the trash: one that is made “ |
| c | Ordner der Kopie nicht gezwungen | 3 | „names the old folders if only a folder further up is protecte“ |
| d | Inhalt der Datendateien nicht verglichen | 1 | „is given up if in the copy a data file has other content“ |
| e | Ort nach dem Sperren nicht noch einmal geprüft | 1 | „leaves no project open at the old place“ |
| f | Nicht gewartet, bis alle `.next` fertig gezwungen sind | 4 | „leave the old ones in force if elements.jsonl.next cannot be forced“ |
| h | Kopien genannt, obwohl unklar ist, welcher Ort gilt | 1 | „puts nothing into the trash while nobody knows which one counts“ |
| i | Sperre mitkopiert | 3 | „the folder of the projects > moves with everything in it, and nothing is remov“ |
| j | Projekte nicht gesperrt | 1 | „the folder of the projects > lets nobody open a project meanwhile, and a new o“ |
| k | Ordner über dem gewählten Ort bei jedem Öffnen verlangt | 2 | „can be used, and nothing goes to the trash: one that is made “ |
| l | Alter Ort am Ende nicht verglichen | 6 | „leaves everything as it was, also during the last look at the o“ |
| m | K1: Name des neuen Ordners nicht sicher, alte Ordner trotzdem genannt | 4 | „can be used, and nothing goes to the trash: one that is made “ |
| n | K1: selbst angelegter Ordner in einem geschützten hingenommen | 1 | „names nothing if it had to make a folder in a protected one“ |
| o | K1: jedes Scheitern weiter oben hingenommen | 1 | „names nothing if the disk fails at a folder further up“ |
| p | K1: geschützter Ordner weiter oben nicht hingenommen | 1 | „names the old folders if only a folder further up is protecte“ |
| q | K2: letzte Abbruch-Frage entfernt | 1 | „leaves everything as it was, also during the last look at the o“ |
| r | K3: Zeiten der Ordner verglichen | 5 | „goes on if the system puts ".DS_Store" into the old folders“ |
| s | K4: `restoreBackup` und `locate` nicht in der Reihe | 2 | „puts a backup in place where the projects are afterwards“ |
| t | K5: gar keine Zeit gesetzt | 2 | „copies a file with its time, and only where nothing is“ |
| u | K6: Namen nicht in einer Form verglichen | 1 | „are named all the same“ |
