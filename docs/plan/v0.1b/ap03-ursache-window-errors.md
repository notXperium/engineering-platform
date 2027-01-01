# AP3, Stand `44468ff`: Warum `window-errors.test.ts` am Mac rot war

Untersucht am 01.01.2027, 09:16 bis 09:58 UTC, in eigenen Kopien von `44468ff`, `663a812`, `4c27d70` und der Basis `5b25737` (entfernt). Nichts geändert.
**Kurz:** Die Ursache liegt nicht im Paket. Der Test hing schon immer davon ab, dass sein Eingriff nach dem zweiten Zeichnen der Schale ankommt; dieses zweite Zeichnen gibt es auf der Basis genauso.

## 1. Folgen im Beispielprojekt Linien in einem zweiten Schritt?

Nein. Gezählt wird Arbeit, nicht Zeit; das Ergebnis ist auf jedem Rechner gleich (`erster.log`). Der Zeitgeber `finishLines` startet im Beispielprojekt nie, und am Fenster änderte sich nach dem Öffnen keine Linie mehr (18 Läufe je Stand).

| Graph | `4c27d70` (erlaubt 4 Mio.) | `663a812` und `44468ff` (erlaubt 18 Mio.) | Linien, die warten |
| --- | --- | --- | --- |
| Beispielprojekt, gespeicherte Ansicht (56 Linien) | 145.327 (3,6 %) | 789.190 (4,4 %) | 0 |
| Beispielprojekt, beide Ebenen (75 Linien) | 195.243 (4,9 %) | 1.036.706 (5,8 %) | 0 |
| 500 Kästen (792 Linien) | 1.948.038 (48,7 %) | 14.746.877 (81,9 %) | 0 |
| 600 Kästen (940 Linien); 700 Kästen ebenso | 3.421.662 (85,5 %), fertig | 19.151.261 (106,4 %), nicht fertig | vorher 0, jetzt 74 |

## 2. Wie oft ruft die Schale `app.page` ohne Zutun?

- **Nachdem `openShowcase()` zurück ist: 0-mal in 3 s**, auf der Basis und auf `44468ff`, je 3 Läufe bei 1-, 4-, 6-, 12- und 20-fach gedrosseltem Fenster (`seite.log`, `seite-start.log`). Kein Speicher der Sitzung ändert sich in dieser Zeit.
- **Davor aber, gleich nachdem die Schale erscheint: 3-mal**, auf beiden Ständen gleich (`fenster3.log`, je 5 Läufe), gemessen ab dem Augenblick, in dem `[data-zone="review"]` da ist:

| Drosselung | Basis: die drei Aufrufe | `44468ff`: die drei Aufrufe | Test kann frühestens eingreifen (Basis / Stand) |
| --- | --- | --- | --- |
| 1-fach | +3 bis +10 ms | +3 bis +7 ms | +20 bis +28 ms / +30 bis +44 ms |
| 6-fach | +19 bis +55 ms | +28 bis +49 ms | +134 bis +150 ms / +234 bis +263 ms |
| 20-fach | +75 bis +131 ms | +67 bis +146 ms | +332 bis +1.402 ms / +804 bis +1.949 ms |

Dazwischen liegt genau ein Bild. Auslöser ist das erste Messen in `useReviewLimit` (`packages/ui/src/window/layout.tsx:228-244`): Der `ResizeObserver` setzt nach dem ersten Bild die Grenze der Prüfleiste, `Layout` zeichnet neu, und `Navigation`, `Workspace` und `TabBar` fragen `app.page` noch einmal. Gegenprobe: ohne dieses Setzen bleibt 1 Aufruf statt 3 (`fenster3-ohne-messen.log`).

## 3. Urteil: nicht das Paket, sondern der Test
1. Das Paket berührt weder die Schale (`packages/ui/src/window`) noch die Schauseite noch diesen Test (Diff `5b25737..44468ff` dort leer). Sein Zeitgeber schreibt nur in den eigenen Speicher des Graphen und läuft im Beispielprojekt nicht.
2. Ersetze ich `handed.page` im frühesten Augenblick, in dem der Test es könnte (sobald die Schale da ist), öffnet sich „Something went wrong“ **ohne Klick**: 3 von 3 auf der Basis, 3 von 3 auf `44468ff`, mit derselben Meldung wie im Mac-Protokoll (`fenster3-frueh.log`).
3. `openShowcase()` wartet nur auf `[data-zone="review"]` und die Schriften; das zweite Zeichnen kommt ein Bild später. Auf diesem Rechner ist es nach 10 ms vorbei, und der Test greift erst nach 20 bis 44 ms ein: 10 bis 40 ms Abstand, mit dem Paket eher mehr als ohne. Am Mac-Rechner kam das erste Bild offenbar später als die drei Schritte des Tests (warten, Schriften, `evaluate`). Warum gerade dort und jetzt, kann ich von hier nicht zeigen.
4. Der Test selbst, mit von Beginn an gedrosseltem Fenster: 1-, 6- und 12-fach je 8 von 8 bestanden auf beiden Ständen; 20-fach auf `44468ff` 18 von 18, auf der Basis 17 von 18 (der eine Fehlschlag um 09:40 UTC bei Last 14; den Grund habe ich nicht festgehalten).

**Behebung im Test, nicht in der Anwendung** (das zweite Zeichnen ist in Ordnung): Der Test ersetzt nur den Inhalt der Seite, die er gleich öffnet („Elements“); die offene Seite bleibt, wie sie ist. Dann darf die Schale beliebig oft neu zeichnen, und geprüft wird dasselbe: Eine Komponente wirft beim Zeichnen, der Dialog erscheint, das Fenster läuft weiter. Zusätzlich möglich, für alle Tests: `openShowcase()` wartet nach der Prüfleiste noch zwei Bilder ab.

## 4. Kleine Graphen
Kein Fehler gegen K1: Bis 500 Kästen wird alles im ersten Augenblick fertig, und `routes-work.test.ts:27-32` prüft das weiter (500 Kästen, `isComplete`). Für die Liste offener Punkte: Der Spielraum ist seit K11 kleiner. 500 Kästen brauchen 82 % des Erlaubten (Runde 1: 49 %), und bei 600 und 700 Kästen warten jetzt 74 Linien auf den zweiten Schritt, in Runde 1 keine. Belege: `/tmp/claude-0/s/217207265439/scratchpad/ap03-nachpruefung-3/`.
