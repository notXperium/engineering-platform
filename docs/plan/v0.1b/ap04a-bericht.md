# Bericht AP4a Kern und Format

| | |
| --- | --- |
| Zweig | `ap/v0.1b/04a-kern-format` |
| Geprüfter Commit | – |
| Basis | `stufe-v0.1b` bei `1b371ee` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name), geplant | Stand |
| --- | --- | --- | --- |
| 1 | Fünf Befehle, Erfolg und Ablehnungen, Undo bytegleich | `packages/modules/resources/src/engine/artifact-commands.test.ts` | offen |
| 2 | Verwaltete Felder | `packages/core/src/engine/commands/managed-fields.test.ts` | offen |
| 3 | Interne Befehle | `packages/core/src/engine/internal-commands.test.ts`; `packages/host/src/internal-commands.test.ts` | offen |
| 4 | Nachtragungen stören Undo nicht | `packages/core/src/engine/late-entries.test.ts`; Eigenschaftstest im Modul `resources` | offen |
| 5 | Migration 1 nach 2, Kette | `packages/host/src/format-2.test.ts`; `migration.test.ts` in `core` und `store` | offen |
| 6 | Artefakte bytegleich; Prüfwerkzeug | `packages/core/src/model/sample-projects.test.ts`; Selbsttest von `handmodell-check` | offen |
| 7 | Kern importiert nur Zod | `pnpm check` (Importgrenzen) | offen |

## Stand

| Uhrzeit (UTC, 01.01.2027) | Teilschritt | Commit |
| --- | --- | --- |
