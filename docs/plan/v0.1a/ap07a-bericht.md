# Bericht AP7a Rahmen des Fensters

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07a-rahmen` |
| Geprüfter Commit | folgt |
| Basis | `stufe-v0.1a` bei `83072ce` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe hoch laut Auftrag |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| R1 | Fünf Zonen, Maße, Hell und Dunkel, Leisten einklappen und ziehen | `apps/desktop/e2e/showcase.test.ts`; `packages/ui/src/window/*.test.tsx` | offen |
| R2 | Undo und Redo über Tastatur, Menü, Knöpfe, mit Namen | `packages/ui/src/window/*.test.tsx`; `apps/desktop/e2e/showcase.test.ts` | offen |
| R3 | Tokens gleich der Quelle, keine festen Farben und Schriftgrößen | `packages/ui/src/tokens/tokens.test.ts`; `tools/checks/fixed-values.test.ts` | offen |
| R4 | Kopie des Modells, Nachführen, Neuholen; echter Dienst ohne Fehler | `packages/ui/src/state/*.test.ts`; `apps/desktop/e2e/app.test.ts` | offen |
| R5 | Ausgeblendetes Modul | `packages/ui/src/state/visibility.test.ts` | offen |
| R6 | Menü nach 2.7, Zustand folgt dem Fenster | `packages/ui/src/actions/*.test.ts`; `apps/desktop/src/main/app-menu.test.ts`; `apps/desktop/e2e/showcase.test.ts` | offen |
| R7 | Theme, Interface size, Fenster gemerkt | `apps/desktop/src/main/window-settings.test.ts`; `apps/desktop/e2e/app.test.ts` | offen |
| R8 | Bausteine, Zustände, Tastatur, Fokus, F6 | `packages/ui/src/components/*.test.tsx`; `apps/desktop/e2e/showcase.test.ts` | offen |
| R9 | Fehler und Meldungen, kein Schlüssel roh | `packages/ui/src/messages/*.test.tsx` | offen |
| R10 | Navigation aus den Beiträgen, Reiter einmal, Importgrenzen | `packages/ui/src/window/*.test.tsx`; `apps/desktop/src/renderer/module-uis.test.ts` | offen |
| R11 | Schrift und Symbole aus der Anwendung | `apps/desktop/e2e/app.test.ts`; `packages/ui/src/icons/icons.test.ts` | offen |

## 10. Stand

- Zweig angelegt, Bericht begonnen. Rückfrage an die Leitung: Rollbalken (Radix `ScrollArea` und Inhaltsrichtlinie).
- 05:05 Schritte 1 bis 5 stehen im ersten Durchgang: Tokens, Schrift, Symbole, Bausteine, Fenster, Kopie des Modells, Schale. Das Schaufenster läuft in der gebauten Anwendung. Als Nächstes: Tests der Oberfläche (T7), dann die Tests am Schaufenster.
