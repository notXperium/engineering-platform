# Bericht AP5c Der Speicher folgt keiner Verknüpfung

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05c-speicher-verknuepfungen` |
| Geprüfter Commit | folgt |
| Basis | `stufe-v0.1b` bei `b79a253` |
| Runde | 0 |
| Modell | Opus 5.6, hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Keiner Verknüpfung wird gefolgt, je Stelle ein Test | `packages/store/src/links.test.ts`, `node-disk.test.ts` („a link“) | Linux |
| 2 | Umgeleiteter Ordner: nicht geöffnet, Grund genannt | `links.test.ts`, „a folder of a project that is a link“, „a file of a project that is a link“ | Linux |
| 3 | Nichts Fremdes in Diagnosedatei und Sicherung | `links.test.ts`, „links among the backups“; `apps/desktop/src/service/shell.test.ts` | offen |
| 4 | Ohne Verknüpfungen alles wie vorher | bestehende Tests, Messtests des Speichers | offen |
| 5 | Prüfbefehle sauber, drei Systeme | die fünf Befehle, Lauf bei GitHub | offen |

## 10. Stand

- 08:07 `b79a253`: angefangen, `pnpm check` sauber.
- 08:12 bis 08:17: Vorschlag `linked-folder` (L-106) und `linked-file` (L-107) freigegeben.
