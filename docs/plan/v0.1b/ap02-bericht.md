# Bericht AP2 Nacharbeit an der Oberfläche

| | |
| --- | --- |
| Zweig | `ap/v0.1b/02-nacharbeit` |
| Geprüfter Commit | noch offen |
| Basis | `stufe-v0.1b` bei `0126bb6` |
| Runde | 0 |
| Modell | Opus, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name), geplant | Stand |
| --- | --- | --- | --- |
| 1 | Leertaste im Graph | `apps/desktop/e2e/graph-actions.test.ts` | offen |
| 2 | `Esc` nach einem beantworteten Dialog | `apps/desktop/e2e/closing-dialog.test.ts`; Abnahme-Test ohne Abwarten | offen |
| 3 | „Link to“ öffnet im Fenster | `apps/desktop/e2e/graph-actions.test.ts` | offen |
| 4 | Breiten je Spalte | `packages/ui/src/table/view-config.test.ts`, `apps/desktop/e2e/table.test.ts` | offen |
| 5 | Im Baum lösen | `apps/desktop/e2e/table.test.ts` | offen |
| 6 | „5.000“ | `packages/ui/src/fields/value-text.test.ts`, Inspector und Zelle | offen |
| 7 | Treffer bei langem Titel | `packages/ui/src/palette/`, `apps/desktop/e2e/palette.test.ts` | offen |

## 10. Stand

- 16:49 `5c9d8a0`: Punkt 1 (Breiten, Zahl in schmaler Zelle, Greiffläche der letzten Spalte) gebaut. Als Nächstes Punkt 2 (Baum)
- 16:53 `6e12d06`: Punkt 2 (Baum) fertig
- 16:53 `2e766ee`: Punkt 3 („5.000“) fertig. Als Nächstes Punkt 4 (Treffer)
- 16:55 `76ea5c5`: Punkt 4 (Treffer) fertig. Als Nächstes Punkt 5 (Leertaste)
- 17:07 `c1741ef`: Punkt 5 (Leertaste, „Delete“, „Link to“ im Graph) fertig. Als Nächstes Punkt 6 (Esc)
- 17:27 `a78a378`: Punkte 6 (Esc) und 7 (Bewegungen) fertig, Abnahme-Test ohne Abwarten bestanden. Als Nächstes Punkt 8
- 17:37 `2974d20`: Punkt 8 (erster Buchstabe) fertig. Als Nächstes Punkt 9 („Link to“)
- 17:39 `27eaac0`: Punkt 9 („Link to“) fertig. Als Nächstes Punkt 10 (Tooltip)
- 17:42 `bfdd891`: Punkt 10 (Tooltip) fertig. Als Nächstes Punkt 11 (Aufräumen)
- 17:44 `4dfc07b`: Punkt 11 (Aufräumen) fertig. Als Nächstes alle fünf Prüfbefehle
- 17:50 `ea3326a`: Satz an der Zelle bleibt im Fenster; Bilder zu „5.000“. Als Nächstes alle fünf Prüfbefehle ganz
- 18:23 `2498362`: Erster ganzer Lauf: check, test, build, self-test sauber; test:app zwei Fehler, beide behoben (Menü beim erneuten Öffnen während des Ausblendens; Breite in table-restart). Als Nächstes alle fünf noch einmal
