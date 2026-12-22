# Bericht AP4 Kern-Seiten der Module

| | |
| --- | --- |
| Zweig | `ap/v0.1a/04-module` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1a` bei `8d24360` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt nur mit Befehlen | geplant: `packages/host/src/sample-project.test.ts`, vom leeren Projekt bis zum Vergleich nach Kürzel, Titel, Eigenschaften, Verknüpfungen | offen |
| 2 | `element.move`, `element.delete` | geplant: `packages/modules/architecture/src/engine/element-commands.test.ts`, je Befehl Erfolg, jede Ablehnung, Undo und Redo bytegleich | offen |
| 3 | `note.create` | geplant: `packages/modules/kernel/src/engine/note-commands.test.ts` | offen |
| 4 | Einstieg `model` importiert nur `core/model` und `extension-api` | `pnpm check`; geplant: Beispiele für `extension-api` in `tools/checks/imports.test.ts` | offen |
| 5 | Kein Modul importiert ein anderes; doppelte Kennungen | `tools/checks/imports.test.ts`; geplant: `packages/host/src/modules.test.ts` | offen |
| 6 | Texte vollständig | geplant: `packages/texts/src/texts.test.ts`, in beide Richtungen | offen |
| 7 | Wirksames Schema gleich dem Vergleichsschema | geplant: `packages/host/src/modules.test.ts` | offen |

## 10. Stand

- 22.12., 02:40 Berichtsdatei angelegt, Gelesenes ausgewertet
