# Bericht AP8 Inspector

| | |
| --- | --- |
| Zweig | `ap/v0.1a/08-inspector` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1a` bei `7de0494` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Geplante Tests. Dateien ohne Pfad liegen in `packages/ui/src/inspector/`.

| Nr. | Punkt, in Stichworten | Womit er belegt werden soll | Stand |
| --- | --- | --- | --- |
| 1 | Jedes Feld jedes Typs ändern, steht nach Schließen und Öffnen so da | `inspector.test.tsx`: über alle Felder aus dem Schema; mit echtem Neustart `e2e/inspector-restart.test.ts` | offen |
| 2 | Eine Änderung ist ein Undo-Schritt | `inspector.test.tsx`: Änderung, ein Undo, alter Stand | offen |
| 3 | Unerlaubtes nicht angeboten, Ablehnung am Feld | `link-choices.test.ts`, `inspector.test.tsx` | offen |
| 4 | Neues Feld im Schema ohne Code | `inspector.test.tsx`: Probe-Feld | offen |
| 5 | Fehlerhaftes Feld mit Wortlaut, ersetzen, leeren | `inspector.test.tsx` | offen |
| I6 | Bilder hell und dunkel, Maße | `e2e/inspector.test.ts` | offen |
| I7 | Auswahl bietet genau die erlaubten Ziele | `link-choices.test.ts`: alle Beziehungen und Typen | offen |
| I8 | Tastatur; keine verlorene Eingabe | `inspector.test.tsx`, `e2e/inspector.test.ts` | offen |
| I9 | Änderung von anderswo; Feld in Arbeit bleibt | `inspector.test.tsx` | offen |
| I10 | Editor hält die Inhaltsrichtlinie ein | `e2e/inspector.test.ts`: `showcase.complaints` | offen |

## 10. Stand

- 11:40 Zweig angelegt, Unterlagen gelesen, Bericht begonnen.
