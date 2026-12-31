# Bericht AP5b Speicherort und Schreiben

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05b-speicherort` |
| Geprüfter Commit | – |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Vorgesehen, bevor gebaut wird:

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Verlegen: alles kopiert, geprüft, umgestellt; alte Ordner genannt; Änderungszeiten bleiben | `packages/store/src/move.test.ts` auf echter Platte; Vertragstests in `packages/testing/src/store-contract.ts` | offen |
| 2 | Scheitern, Abbruch, Stromausfall an jeder Stelle | `packages/store/src/move.test.ts` mit `createFailingDisk` und `interruptDisk` | offen |
| 3 | Ablehnen, je Grund ein Test | `store-contract.ts` und `move.test.ts` (Schreibweise auf Mac und Windows) | offen |
| 4 | Schreiben gleichzeitig, ohne einen Schritt wegzulassen | `packages/store/src/forcing-together.test.ts`; `interruption.test.ts` und `pending-write.test.ts` unverändert; Messung in `ap05b-messwerte.md` | offen |
| – | Ordner, den es nicht gibt: leere Liste mit eigenem Problem | `store-contract.ts` | offen |

## 10. Stand

- 23:52 Berichtsdatei angelegt, Tests je Abnahmepunkt vorgesehen; als Nächstes: Schreiben gleichzeitig, mit Messung vorher
