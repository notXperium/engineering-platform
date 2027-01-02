# Bericht AP6a Dienst und Protokoll für Dateien

| | |
| --- | --- |
| Zweig | `ap/v0.1b/06a-dienst` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1b` bei `7b8a98f`, dazu `5f4ffac` (L-96) hineingeholt |
| Runde | 0 |
| Modell | Opus, hoch |

## 1. Ergebnis

In Arbeit, siehe „Stand“ am Ende.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jede Nachricht geprüft; Tabellen gegen den Code | `protocol/src/messages.test.ts` (alle Fälle aus `message-cases.ts`), `testing/src/protocol-document.test.ts` | gebaut |
| 2 | Ereignis bei Änderung außerhalb; Kopie gleich frischem Abzug; Zufallstest | `host/src/service-files.test.ts` (Gruppe „what happens outside“), geplant: `host/src/files-random.test.ts` | teilweise |
| 3 | Echte Platte, drei Systeme; 2.000 Dateien in 1 s | `host/src/service-files.test.ts` „on the disk of this computer“, geplant: `host/src/files-restart.test.ts`, `apps/desktop/e2e/files-service-speed.test.ts` | teilweise |
| 4 | Papierkorb, nie endgültig | `service-files.test.ts` „deletes into the trash“, „replaces a file“; geplant: Suche im Code | teilweise |
| 5 | Kein Pfad des Rechners | geplant: `host/src/no-computer-paths.test.ts` | offen |
| 6 | Beispielprojekt mit seinen Dateien über das Protokoll; Prüfwerkzeug rechnet nach | geplant: `service-contract.ts`, `tools/handmodell-check` | offen |
| 7 | Nacheinander; Abgleich während `files.add` | geplant: `host/src/project-files.test.ts` | offen |

## Stand

- 00:59 UTC, `25785fe`, `b946e34`: Punkt 12 (Ersatz an fünf Stellen, Laufwerksvergleich).
- 01:08 UTC, `86cba2f`: `useUsualFolder` im Speicher (L-96).
- 01:22 UTC, `318e5dd`, `d0ee329`: Protokoll, Dienst, Ersatz-Dienst, Texte; eine Typzeile in `packages/ui` (L-97).
- 01:27 UTC, `6e55cfa`: gemeinsame Testreihe für `files.*`, besteht mit dem Ersatz, auf echter Platte (Linux) und mit dem Ersatz-Dienst.
