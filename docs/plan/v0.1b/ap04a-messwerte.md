# Messwerte AP4a

Alle Uhrzeiten UTC, 01.01.2027, Rechner der Sitzung.

## 1. Eigenschaftstest „Nachtragungen stören Undo nicht“

`packages/modules/resources/src/engine/late-entries.test.ts`, „late entries disturb no undo and no redo“: 400 zufällige Folgen mit 1 bis 20 Abschnitten (je ein bis sechs Schritte), Startwert 20261221. Ausgabe des Tests im vollen Lauf auf `c07c641` (08:33 bis 08:39), bei festem Startwert in jedem Lauf gleich:

```
  1235  entries
   445  entries into a step to undo
    72  entries into a step to redo
   508  entries at an artifact that undo or a command has taken out
  1619  undone
  1358  undone after an entry
   109  "Add file" undone after an entry at this file
  1175  redone
    85  "Add file" redone with an entry at this file
    81  deletion undone, with an entry at this file
   682  nothing to undo or redo
```

Der Test scheitert, wenn eine der Zahlen nicht über 50 liegt. „entries“ sind Nachtragungen, die etwas geändert haben.

## 2. Gegenproben

24 Fehler einzeln in eine Kopie des Codes gebaut (Stand `c07c641`, 08:31 bis 08:39). Gelaufen sind jeweils `packages/core/src/engine`, `packages/modules/resources`, `packages/protocol`, drei Testdateien von `packages/host` und `required-details.test.tsx`. Jeder Fehler wurde bemerkt.

| Nr. | Eingebauter Fehler | Ergebnis | Testdateien, die scheitern |
| --- | --- | --- | --- |
| 1 | Einarbeiten in den Undo-Stapel fehlt | 13 failed | 2262 passed (2275) |
| 2 | Einarbeiten in den Redo-Stapel fehlt | 3 failed | 2272 passed (2275) |
| 3 | auch Werte ersetzen, die der Schritt anders festhält | 4 failed | 2271 passed (2275) |
| 4 | nur die Seite „nachher“ nachführen | 5 failed | 2270 passed (2275) |
| 5 | nur die Seite „vorher“ nachführen | 13 failed | 2262 passed (2275) |
| 6 | Nachtragung leert Redo | 5 failed | 2270 passed (2275) |
| 7 | öffentlicher Befehl mit external wird eingearbeitet | 14 failed | 2261 passed (2275) |
| 8 | gemischter Stapel gilt als Nachtragung | 1 failed | 2274 passed (2275) |
| 9 | interne Befehle ohne Erlaubnis | 7 failed | 2268 passed (2275) |
| 10 | im Stapel gilt die Erlaubnis immer | 5 failed | 2270 passed (2275) |
| 11 | Vorschau erlaubt interne Befehle | 4 failed | 2271 passed (2275) |
| 12 | object.create prüft verwaltete Felder nicht | 1 failed | 2274 passed (2275) |
| 13 | object.update prüft verwaltete Felder nicht | 6 failed | 2269 passed (2275) |
| 14 | props: null gilt als erlaubt | 1 failed | 2274 passed (2275) |
| 15 | Titel folgt dem Pfad nicht (relink) | 7 failed | 2268 passed (2275) |
| 16 | relink nimmt halben Inhalt | 2 failed | 2273 passed (2275) |
| 17 | register ist nicht intern | 2 failed | 2272 passed (2274) |
| 18 | Adresse wird nicht geprüft (updateReference) | 8 failed | 2267 passed (2275) |
| 19 | Regel reservierte Namen fehlt | 13 failed | 2262 passed (2275) |
| 20 | Länge in Zeichen statt Bytes | 4 failed | 2271 passed (2275) |
| 21 | Feld einer anderen Art wird nicht gemeldet | 2 failed | 2273 passed (2275) |
| 22 | Migrationsschritt fehlt | 5 failed | 2270 passed (2275) |
| 23 | Beziehung mit Pflichtangabe wird angeboten | 3 failed | 2272 passed (2275) |
| 24 | verwaltete Felder fehlen im Abzug | 11 failed | 2264 passed (2275) |

Steht `late-entries.test.ts` oder `internal-commands.test.ts` zweimal da, sind es zwei Dateien: die im Kern und die in `resources` (Nachtragungen) oder in `host` (interne Befehle).

## 3. Läufe

LAEUFE
