# Rohdaten zu AP5b

Belege zu den Zahlen in `ap05b-bericht.md`. Zeiten in Millisekunden. Alle Werte hier sind vom Rechner der Sitzung (Linux, 4 Kerne), während AP3 daneben gebaut wurde. **Werte von Windows und Mac fehlen noch**: Sie kommen aus dem Lauf bei GitHub, den die leitende Sitzung anstößt (Abschnitt 3 sagt, welche Zeilen).

## 1. Die ganze Messung, vorher und nachher

`node packages/testing/src/measure-store.ts`, je 15 Werte, abwechselnd auf der Basis `5b25737` („base“) und auf dem Stand `0b-Commit „force the new files of a write to the disk at the same time“` („new“), 31.12.2026. „With their text“ enthält das Erzeugen der Zeilen (der größte Teil); dort werden zwei Dateien geschrieben, darunter eine einzelne.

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

Mediane, drei Runden: zwei Dateien 39, 40, 43 vorher und 40, 41, 41 nachher; eine Datei 8, 8, 9 vorher und 9, 9, 10 nachher. Auf diesem Rechner ändert sich nichts Messbares. Das Zwingen dauert hier unter einer Millisekunde je Datei, es gibt also fast nichts zu gewinnen.
