# Bericht AP2 Kern: Modell

| | |
| --- | --- |
| Zweig | `ap/v0.1a/02-kern-modell` |
| Geprüfter Commit | – |
| Basis | `stufe-v0.1a` bei `941c044` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut `.claude/agents/builder.md`: `high` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt lesen und bytegleich schreiben | geplant: `packages/core/src/model/sample-projects.test.ts` | offen |
| 2 | Kaputte Projekte: Probedatei und Verhalten je Zeile der Tabelle | geplant: `packages/core/src/model/broken-projects.test.ts`, Probedateien in `packages/testing/fixtures/broken/` | offen |
| 3 | Eigenschaftstests: Schreiben und Lesen ergibt dasselbe Modell; Reihenfolge der Eingabe ändert die Bytes nicht | geplant: `packages/core/src/model/notation-properties.test.ts` | offen |
| 4 | Produktcode von `core` importiert nur Zod | `pnpm check` (Importgrenzen), dazu die Wächter-Tests aus AP1 in `tools/checks/imports.test.ts` | offen |
| 5 | Unbekannte Felder bleiben erhalten | geplant: `packages/core/src/model/unknown-fields.test.ts` | offen |
| 6 | Probe-Migration 1 → 2, zwei Schritte verketten, ohne Dateien | geplant: `packages/core/src/engine/migration.test.ts` | offen |
| 7 | Probeprojekt „Grenzfälle“ bytegleich; `{"10":1,"9":2}` richtig, `{"9":2,"10":1}` falsch | geplant: `packages/core/src/model/sample-projects.test.ts`, `packages/core/src/model/notation.test.ts` | offen |

## 10. Stand

- 23:10 Berichtsdatei angelegt
