# Bericht AP12 Abnahme der Stufe (Teil des Bau-Agenten)

| | |
| --- | --- |
| Zweig | `ap/v0.1a/12-abnahme` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1a` bei `c56bf15` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Vor dem Bau eingetragen: womit ich jeden Punkt belegen will.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) oder Beleg | Stand |
| --- | --- | --- | --- |
| 1 | Der Abnahme-Test besteht auf Linux, macOS und Windows | `apps/desktop/e2e/acceptance.test.ts`, dazu der volle Lauf | offen |
| 2 | Zeitgrenzen gemessen, jede Überschreitung begründet und gemeldet | `docs/plan/v0.1a/zeitgrenzen.md` | offen |
| 4 | `docs/architecture/` entspricht dem Code (hier: die Liste) | Abschnitt „Abweichungen von `docs/architecture/`“ | offen |
| Z5 | T8 und T6 auf allen drei Systemen; die Meldung nennt den Schritt | `acceptance.test.ts` und `packages/host/src/acceptance.test.ts`, voller Lauf | offen |
| Z6 | Der Vergleich ist streng, mit Gegenproben | `packages/testing/src/compare-projects.test.ts` | offen |
| Z7 | `zeitgrenzen.md` mit einem Wert je Zeile und System aus einem genannten Lauf | die Datei | offen |
| Z8 | Die Prüfliste ist ohne Vorwissen abzuarbeiten | `docs/plan/v0.1a/pruefliste.md`, mit den Bildern der Anwendung verglichen | offen |
| Umfang 3 | Fehler im Fenster lassen jeden Test an der gebauten Anwendung scheitern | ein Test mit Gegenprobe in `apps/desktop/e2e/` | offen |
| Umfang 7 | Kleine Reste (a) bis (f) | siehe Auftrag, Abschnitt 3, Punkt 7 | offen |

## 10. Stand

Die Reihenfolge der Startnachricht: (1) Bericht, (2) T6, (3) T8, (4) Fehler im Fenster, (5) Reste, (6) Zeitgrenzen, (7) Prüfliste, (8) Abweichungen, (9) Bericht.

- 23:24 UTC, 22.12.2026: gelesen, Zweig angelegt, `pnpm install`, dieser Bericht angelegt. (1) fertig.
- 23:29 UTC: T6, strenger Vergleich `packages/testing/src/compare-projects.ts` mit 15 Gegenproben, Abnahme-Ablauf ohne Fenster `packages/host/src/acceptance.test.ts`. (2) fertig.
- 23:48 UTC: T8 besteht lokal in 67 Sekunden (`apps/desktop/e2e/acceptance.test.ts`, Helfer `real-window.ts`). Fehler im Fenster lassen jeden Test an der gebauten Anwendung scheitern (`launch.ts`, Gegenprobe `window-errors.test.ts`); der volle Lauf fand damit nur die Verstöße, die `app.test.ts` selbst auslöst. (3) und (4) fertig, Lauf bei GitHub steht aus. Als Nächstes (5).
- 00:07 UTC, 23.12.2026: die kleinen Reste (a) bis (f) erledigt, T8 unter sechsfacher Last grün. (5) fertig. Als Nächstes (6), Messungen.
- 00:31 UTC: Fehler aus AP10 behoben (Beschriftung neben der Linie), mit Test; Prüfliste geschrieben und jeden Schritt außer dem Öffnen der Testversion an der gebauten Anwendung durchgegangen. (7) fertig. Lauf 51204147514 auf `8da0704`: Linux und Windows grün, Mac ohne Rechner. Als Nächstes: Werte der Zeitgrenzen aus dem nächsten Lauf (6), Liste der Abweichungen (8), Bericht (9).
