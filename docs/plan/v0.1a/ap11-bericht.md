# Bericht AP11 Suche, Befehlspalette, Kontextmenü

| | |
| --- | --- |
| Zweig | `ap/v0.1a/11-suche` |
| Geprüfter Commit | folgt |
| Basis | `stufe-v0.1a` bei `72fb963` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Vor dem Bau festgelegt: womit ich jeden Punkt belegen will.

| Nr. | Punkt, in Stichworten | Test (Datei) | Stand |
| --- | --- | --- | --- |
| 1 | Suche nach Kürzel, Titel, Beschreibung, Notiztext; führt zum Objekt | `packages/ui/src/palette/command-palette.test.tsx`, `apps/desktop/e2e/search-real.test.ts` | offen |
| 2 | Jeder Bereich, das Anlegen jedes Typs, Undo und Redo ohne Maus | `apps/desktop/e2e/palette.test.ts` | offen |
| 3 | Kontextmenü in Graph, Tabelle und Baum mit denselben Aktionen | `apps/desktop/e2e/context-menu.test.ts` | offen |
| S4 | Bilder und Maße | `palette.test.ts`, `context-menu.test.ts` | offen |
| S5 | Je Typ dieselben Einträge, Reihenfolge, Zustand | `context-menu.test.ts` | offen |
| S6 | Jeder Eintrag des Menüs in der Palette, keiner nur dort | `packages/ui/src/palette/palette-entries.test.ts` | offen |
| S7 | Inhaltsrichtlinie, Tokens, Kapselung | `palette.test.ts`, `tools/checks/fixed-values.test.ts` | offen |
| S8 | Suche am echten Dienst | `search-real.test.ts` | offen |
| S9 | „Copy key“ | `apps/desktop/src/shared/shell-messages.test.ts`, `src/main/shell.test.ts`, `search-real.test.ts` | offen |
| S10 | Tabelle der Kürzel | `apps/desktop/e2e/shortcuts.test.ts` | offen |

## 10. Stand

- 22.12., 14:00 Zweig angelegt, Bericht begonnen, Pflichtstellen gelesen. Als Nächstes: Probe mit `cmdk`, dann die Palette ohne Eingabe.
- 14:24 Palette mit Suche (`cmdk` kommt ohne `<style>`-Block aus), Kontextmenü in Graph, Tabelle, Baum und Prüfleiste, „Copy key“, „New …“ von überall, „Derive requirement“, der Rest zu „Part of“; Tests in jsdom, am Schaufenster und am echten Dienst. Als Nächstes: Tabelle der Kürzel. „Link to“ außerhalb des Graphen wartet auf AP8.
