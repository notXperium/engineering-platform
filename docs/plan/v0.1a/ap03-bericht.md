# Bericht AP3 Kern: Befehle

| | |
| --- | --- |
| Zweig | `ap/v0.1a/03-kern-befehle` |
| Geprüfter Commit | wird am Ende eingetragen |
| Basis | `stufe-v0.1a` bei `bb56c22` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `xhigh` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Alle Testdateien liegen in `packages/core/src/engine/`. Die Spalte „Test“ nennt zu Beginn, womit der Punkt belegt werden soll.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jeder Befehl: Erfolg, jede Ablehnung, Undo, Redo | `commands/*.test.ts`, je Befehl eine Gruppe; Undo und Redo je Erfolgsfall über eine gemeinsame Hilfe | offen |
| 2 | Befehl und Undo bytegleich, bis auf die Zähler | dieselbe Hilfe (vergleicht geschriebene Bytes), dazu der Eigenschaftstest | offen |
| 3 | Eigenschaft: Folgen gültiger Befehle bleiben gültig; Ablehnung ändert nichts | `command-properties.test.ts` | offen |
| 4 | `preview` gleich Ausführen | `preview.test.ts` | offen |
| 5 | Weder Uhr noch Zufall | `command-properties.test.ts` | offen |
| 6 | Fehlerhaftes Feld: Rest änderbar, ersetzbar, leerbar; neuer Verstoß abgelehnt | `result-check.test.ts` | offen |
| 7 | `batch` mit Platzhaltern | `batch.test.ts` | offen |
| 8 | Entfällt (Rahmen für Migrationen gehört zu AP2) | – | – |
| 9 | Undo nach fremder Änderung | `apply-changes.test.ts`, `history.test.ts` | offen |

## 10. Stand

- 22.12., 00:35 Berichtsdatei angelegt, Gelesenes ausgewertet; als Nächstes Transaktion, Prüfung in Stufe 3, Änderungssatz
- 00:48 Transaktion, drei Prüfstufen, Änderungssatz, Undo und Redo je Feld, `batch`, `preview`, alle zehn Befehle, mit Tests je Befehl und Undo/Redo bytegleich. Als Nächstes: Tests zu Stufe 3, zu fremden Änderungen, Eigenschaftstests, Messung
- 01:02 Tests zu Stufe 3, zu fremden Änderungen, Eigenschaftstests, erste Messung. Als Nächstes: eingebaute Fehler als Gegenprobe, endgültige Messung, Bericht
