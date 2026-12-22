# Bericht AP9 Tabellen und Strukturbaum

| | |
| --- | --- |
| Zweig | `ap/v0.1a/09-tabellen` |
| Geprüfter Commit | noch offen |
| Basis | `stufe-v0.1a` bei `f9a9306` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## Stand

- 07:45 Zweig angelegt, Bericht begonnen, Pakete aufgenommen. Fünf Rückfragen zum Design an die Leitung. Als Nächstes: die Felder je Datentyp.
- 08:05 Felder je Datentyp mit ihren Tests (`packages/ui/src/fields`). Als Nächstes: die Tabelle.
- 08:40 Zweite Runde von AP7a geholt (`49c5886`); R2-1 und R2-3 am Rahmen; Tabelle mit Zeilen, Zelle, Anlegen, Ansicht, Filter, Gruppen gebaut, noch ohne eigene Tests. Als Nächstes: Tests der Tabelle, Strukturbaum.
- 09:15 43 Tests der Tabelle gegen den Ersatz-Dienst, Strukturbaum gebaut. Als Nächstes: Schaufenster (Bilder, Maße, Ziehen, Baum), Messung.
- 09:35 Schaufenster: 17 Tests mit Bildern, Maßen, Zeiger und Baum; Messtest `table-speed.test.ts`. Als Nächstes: eigene Durchsicht, voller Testlauf, Bericht.

## Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Ansicht nach dem Schließen und Öffnen unverändert | geplant: `packages/ui/src/table/object-table.test.tsx`, Schaufenster | offen |
| 2 | Blättern durch 5.000 Zeilen, Median höchstens 20 ms | geplant: `apps/desktop/e2e/table-speed.test.ts` | offen |
| 3 | Angelegtes Element sofort „nicht eingeordnet“ im Modell und Graph | geplant: `object-table.test.tsx`, Schaufenster | offen |
| 4 | Vollständig per Tastatur | geplant: `object-table.test.tsx`, `apps/desktop/e2e/table.test.ts` | offen |
| T5 | Fünf Tabellen, Spalten aus dem Schema, Probe-Feld | geplant: `fields.test.ts`, `table.test.ts` | offen |
| T6 | Zelle: ein Befehl, ein Undo-Schritt, Grund an der Zelle, fehlerhaftes Feld | geplant: `object-table.test.tsx` | offen |
| T7 | Ansicht im Objekt `view`, je Änderung ein Befehl | geplant: `object-table.test.tsx` | offen |
| T8 | Strukturbaum, Umhängen, Kreis, nicht eingeordnet | geplant: `structure-tree.test.tsx`, Schaufenster | offen |
| T9 | Ausgeblendetes Modul | geplant: `object-table.test.tsx`, `structure-tree.test.tsx` | offen |
| T10 | Bilder und Maße | geplant: `apps/desktop/e2e/table.test.ts` | offen |
| T11 | Felder je Datentyp | geplant: `packages/ui/src/fields/*.test.tsx` | offen |
