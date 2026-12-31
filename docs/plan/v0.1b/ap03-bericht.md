# Bericht AP3 Linien weichen Kästen aus

| | |
| --- | --- |
| Zweig | `ap/v0.1b/03-linien` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 0 |
| Modell | Opus, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt: keine Linie kreuzt einen fremden Kasten | geplant: `packages/ui/src/graph/routes-sample.test.ts` (Beispielprojekt, vier Lagen); `detour.test.ts` (Eigenschaftstest mit festem Startwert, Vergleich mit einer unabhängigen, vollständigen Suche) | offen |
| 2 | Zeitgrenzen halten | geplant: `apps/desktop/e2e/graph-speed.test.ts`, unverändert; Rohdaten in `ap03-messwerte.md` | offen |
| 3 | Beschriftungen (L-39) | `labels.test.ts`, `graph-look.test.ts`, `arranged-label.test.ts`, unverändert | offen |
| 4 | Bild vorher und nachher | `docs/plan/v0.1b/bilder/ap03-vorher.png`, `ap03-nachher.png` | offen |
| – | Beim Ziehen | geplant: `apps/desktop/e2e/graph-lines.test.ts` | offen |

## 10. Stand

- 31.12.2026, 23:50 UTC, `5b25737`: Basis stimmt, Zweig angelegt, gelesen. Als Nächstes: Messung der Basis, dann der Test, der den Fehler zeigt.
