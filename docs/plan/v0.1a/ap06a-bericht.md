# Bericht AP6a Protokoll

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06a-protokoll` |
| Geprüfter Commit | folgt |
| Basis | `stufe-v0.1a` bei `8d24360` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| A1 | Jede Nachricht hat eine Prüfregel; Ungültiges wird abgelehnt | geplant: `packages/protocol/src/*.test.ts` (je Nachricht gültig, falscher Typ, fehlendes Feld, unbekanntes Feld, falsche Version; Eigenschaftstest über JSON); `packages/testing/src/protocol-document.test.ts` (Liste gleicht `02-befehle.md`, Abschnitt 8) | offen |
| A2 | Ersatz-Dienst; das Beispielprojekt nur über den Kanal | geplant: `packages/testing/src/stand-in-service.test.ts` | offen |
| A3 | `protocol` bindet nur `core` ein | `pnpm check`, Schritt `imports` | offen |
| – | Kein Verstoß gegen die Inhaltsrichtlinie durch `z` im Fenster | geplant: `apps/desktop/e2e/app.test.ts` | offen |

## 10. Stand

- 02:37 Berichtsdatei angelegt, Tests zugeordnet. Als Nächstes: Prüfregeln in `protocol`
