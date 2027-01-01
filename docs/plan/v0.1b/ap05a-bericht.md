# Bericht AP5a Platte: das Paket `artifacts`

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05a-platte` |
| Basis | `stufe-v0.1b` bei `5707000` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte (geplante Belege)

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Testreihe des Ports auf drei Systemen | `packages/artifacts/src/work-files.test.ts` | Linux besteht; Mac und Windows warten auf GitHub |
| 2 | Außerhalb umbenannt oder verschoben; die Überwachung meldet es | `work-files.test.ts`, `identifier.test.ts`, `project-watch.test.ts` | in Arbeit |
| 3 | 2.000 unveränderte Dateien in 1 s | `apps/desktop/e2e/files-speed.test.ts` | offen |
| 4 | „Fertig“ | `reading.test.ts` | offen |
| 5 | Ausnahmeliste | `work-files.test.ts` (jeder Eintrag), `left-out.test.ts` (Zufallstest) | in Arbeit |
| 6 | Kopieren: Abbruch an jeder Stelle, nichts überschrieben | `copying.test.ts`, `moving.test.ts` | offen |
| 7 | Überwachung startet mit der fertigen Binärdatei | `folder-watch.test.ts` | in Arbeit |

## Stand

- 18:48 UTC, `22ff1e8`: Punkt 13 des Auftrags (zwei Grenzen in `reconcile-speed.test.ts`).
- 19:05 UTC: Das Paket steht; die Testreihe des Ports besteht auf Linux. Erster Zwischenstand.
