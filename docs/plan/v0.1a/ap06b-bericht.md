# Bericht AP6b Dienst

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06b-dienst` |
| Geprüfter Commit | – (in Arbeit) |
| Basis | `stufe-v0.1a` bei `2672a86` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Womit jeder Punkt belegt werden soll. „Gemeinsame Reihe“ heißt: `packages/testing/src/service-contract.ts`, läuft gegen den echten Dienst (Speicher im Arbeitsspeicher und auf der Platte) und gegen den Ersatz-Dienst.

| Nr. | Punkt, in Stichworten | Test (Datei) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt über das Protokoll, schließen, öffnen, gleicher Stand | Gemeinsame Reihe | offen |
| 2 | Kopie aus `session.changed` gleicht dem Abzug (Eigenschaftstest) | Gemeinsame Reihe | offen |
| 3 | Revision steigt je Ereignis um 1 | Gemeinsame Reihe | offen |
| 4 | Suche nach Kürzel, Titel, Text | Gemeinsame Reihe, `packages/host/src/search.test.ts` | offen |
| 5 | Ablauf in der gebauten Anwendung über den echten Kanal | `apps/desktop/e2e/service.test.ts` | offen |
| 6 | `host` ohne Electron und React | `pnpm check`, Schritt `imports` | offen |
| 7 | Änderung von außen, gemerkte Schritte | `packages/host/src/external-changes.test.ts` | offen |
| 8 | `projects.restoreBackup` | Gemeinsame Reihe, `packages/host/src/projects.test.ts` | offen |
| 9 | `projects.remove` mit und ohne `deleteFiles` | Gemeinsame Reihe, `packages/host/src/projects.test.ts` | offen |
| B10 | Dieselbe Reihe gegen alle drei | `packages/host/src/service-contract.test.ts`, `packages/testing/src/stand-in-contract.test.ts` | offen |
| B11 | Kein Fehler des Speichers, kein `cause`, kein Pfad in einer Nachricht | `packages/host/src/store-errors.test.ts` | offen |
| B12 | Schreibfehler, nichts geht verloren | `packages/host/src/saving.test.ts` | offen |
| B13 | Beiseitegelegte Zeilen: Stand wie frisch geöffnet | `packages/host/src/set-aside-lines.test.ts` | offen |
| B14 | Diagnosedatei | `packages/host/src/diagnostics.test.ts` | offen |
| B15 | Nur über Zugänge; zweimal dieselben Bytes | `packages/host/src/repeatable.test.ts`, `pnpm check` | offen |
| B16 | Zeiten | `packages/host/src/measure.test.ts` | offen |

## 10. Stand

- 04:52 Berichtsdatei angelegt, Tests zugeordnet
- 05:11 Sitzungen, Projekte, Speichern, Änderungen von außen, beiseitegelegte Zeilen, Suche, Protokolldatei, Diagnosedatei, Texte und der Anschluss in `apps/desktop` gebaut; gemeinsame Testreihe grün gegen alle drei. Es fehlen die Tests zu 7, B11 bis B16 und 5
