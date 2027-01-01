# Rohdaten zu AP5b

Belege zu den Zahlen in `ap05b-bericht.md`. Zeiten in Millisekunden. Alle Werte hier sind vom Rechner der Sitzung (Linux, 4 Kerne), während AP3 daneben gebaut wurde. **Werte von Windows und Mac fehlen noch**: Sie kommen aus dem Lauf bei GitHub, den die leitende Sitzung anstößt (Abschnitt 3 sagt, welche Zeilen).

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

## 3. Was von Windows gebraucht wird

Derselbe Test läuft mit `pnpm test` auf jedem System und druckt dieselben vier Zeilen. Auf einem Windows-Rechner bei GitHub steht so im Protokoll, was die Änderung dort bringt, ohne dass zwei verschiedene Rechner verglichen werden (die Werte schwankten bisher je Rechner zwischen 76 und 145). Für die Grenze selbst zählen die Zeilen `[limit] … | large project: write` aus `apps/desktop/e2e/service-speed.test.ts`. Auf dem Rechner der Sitzung (`2eec9e8`, 01.01.2027, 00:16 bis 00:34 UTC): Median 43,2, größter Wert 45,0, Grenze 100.

Bei drei Datendateien wird achtmal etwas auf die Platte gezwungen: drei neue Dateien, ihr Ordner, die Vormerkung, und dreimal ein Ordner. Nur die drei Dateien laufen jetzt zugleich; die übrigen fünf Schritte müssen aufeinander folgen. Im besten Fall bleiben also sechs Wartezeiten statt acht.
