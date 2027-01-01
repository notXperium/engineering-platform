# Bericht AP4b Abgleich und Port

| | |
| --- | --- |
| Zweig | `ap/v0.1b/04b-abgleich` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1b` bei `f33309d` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Geplante Belege; die Tests liegen in `packages/modules/resources/src/model/`, wo nichts anderes steht.

| Nr. | Punkt, in Stichworten | Test (geplant) | Stand |
| --- | --- | --- | --- |
| 1 | Nie eine falsche Zuordnung | Eigenschaftstest `reconcile-properties.test.ts` über der gedachten Platte | offen |
| 2 | Jede Regel, jede Lage | `reconcile.test.ts`, je Regel und je Lage ein Test | offen |
| 3 | Beständigkeit | `reconcile-properties.test.ts`, je Gesetz ein Test | offen |
| 4 | Rohdaten zum langen Lauf | Zähler des Eigenschaftstests, `ap04b-messwerte.md` | offen |
| 5 | 2.000 gegen 2.000 in 50 ms | `apps/desktop/e2e/reconcile-speed.test.ts` | offen |
| 6 | Testreihe für den Port | `packages/testing/src/files-contract.ts` gegen den Ersatz | offen |
| – | Dateizustand und Befunde | `file-status.test.ts` | offen |
| – | Ü1 bis Ü5 | `artifact-commands.test.ts`, `packages/texts` | offen |

## Stand

| Uhrzeit (UTC, 01.01.2027) | Teilschritt | Commit |
| --- | --- | --- |
