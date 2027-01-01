# Bericht AP3 Linien weichen Kästen aus

| | |
| --- | --- |
| Zweig | `ap/v0.1b/03-linien` |
| Geprüfter Commit | `54cb317` |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 0 |
| Modell | Opus, Denkstufe hoch |

## 1. Ergebnis

Fertig, bis auf Mac und Windows, die nur der Lauf bei GitHub zeigt: Im Beispielprojekt läuft keine Linie mehr durch einen Kasten, den sie nicht verbindet, auch nicht beim Ziehen, und alle Zeitgrenzen halten auf dem Rechner der Sitzung. Eine Messung ist dabei schlechter geworden, innerhalb ihrer Grenze: Ein Subsystem im großen Projekt zu ziehen zeigt rund ein Fünftel weniger Bilder je Sekunde (Abschnitt 9, Punkt 1).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt: keine Linie kreuzt einen Kasten, den sie nicht verbindet | `packages/ui/src/graph/routes-sample.test.ts`, „the lines of the sample project keep out of the way of boxes“: elf Lagen (wie im Repository; alles aufgeklappt; beide Ebenen; beide Ebenen und alles aufgeklappt; Mainboard, Faceplate, alle Subsysteme zugeklappt; ohne gespeicherte Lage; drei davon nach „Arrange“ mit dem echten ELK). Je Lage null Linien durch einen Kasten und null näher als 8 px | erfüllt |
| 1 | Eigenschaftstest: Abstand gehalten, kein freier Weg mit weniger Ecken | `routes-any.test.ts`, „a line takes the free way with the fewest corners, and of these the shortest“: 150 zufällige Lagen mit festem Startwert, verglichen mit einer zweiten, unabhängig geschriebenen Suche über alle Stellen, an denen eine Linie abbiegen könnte | erfüllt |
| 1 | Überdecken sich Kästen: der alte Weg, kein Absturz | `routes-any.test.ts`, „a line runs as if there was nothing if a box lies on its end …“ und „a line runs the same whether the way before was known or not, also where boxes lie on each other“ | erfüllt |
| 2 | Zeitgrenzen halten (Linux) | `apps/desktop/e2e/graph-speed.test.ts`, unverändert; Rohdaten in `ap03-messwerte.md` | auf dem Rechner der Sitzung erfüllt; Mac und Windows offen bis zum Lauf `voll` |
| 3 | Beschriftungen (L-39) | `labels.test.ts`, `graph-look.test.ts` („puts every label where no box covers it …“), `arranged-label.test.ts`, alle unverändert | erfüllt |
| 4 | Bild vorher und nachher | `bilder/ap03-vorher.png` (von der Basis `5b25737` gebaut), `bilder/ap03-nachher.png`; 1440 × 900 in doppelter Auflösung, hell, derselbe Ausschnitt (51 %) | liegt bereit; der Nutzer hat es noch nicht gesehen |
| – | Beim Ziehen | `apps/desktop/e2e/graph-lines.test.ts`, „has none either while a box is pulled across, not even of those that it does not connect“: `EL-022` quer über das Gerät, sechs Zwischenlagen; auch fremde Linien weichen aus; nach `Esc` läuft jede Linie wieder wie vorher | erfüllt |
| – | Fehler zuerst gezeigt | `routes-sample.test.ts` in Commit `1e50197`, vor jeder Änderung: **37 von 56 Linien** liefen durch einen fremden Kasten (88 Paare aus Linie und Kasten), 38 kamen einem näher als 8 px. Mit beiden Ebenen 48 von 75, ohne gespeicherte Lage 58 von 76. Am echten Fenster der Basis findet `graph-lines.test.ts` 90 Paare (bis 8 px) | erfüllt |

## 3. Prüfbefehle

Alle auf Commit `54cb317` (danach kamen nur dieser Bericht und die Messwerte dazu). Zeiten in UTC, 01.01.2027.

| Befehl | Beginn | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm check` | 01:36 | – | 62 s | sauber |
| `pnpm test` | 01:10 | 998 s | 202 s | 161 Dateien, 5.253 Tests bestanden |
| `pnpm app:build` | 01:37 | – | 6 s | gebaut |
| `pnpm app:self-test` | 01:37 | – | 1 s | bestanden |
| `pnpm test:app`, erster Lauf | 01:37 | 0 s | 1.144 s | 31 Dateien, 416 Tests bestanden |
| `pnpm test:app`, zweiter Lauf | 01:57 | 169 s | 1.126 s | 31 Dateien, 416 Tests bestanden |

`pnpm test` wurde um 01:10 auf `858431c` gerufen und lief ab 01:27, als `54cb317` schon im Arbeitsverzeichnis lag; dazwischen liegt nur die Änderung an `graph.test.ts`, die zu `pnpm test:app` gehört.

    $ pnpm check
    ok     format (21.8 s)
    ok     types (test) (25.9 s)
    ok     lint (62.2 s)

    $ pnpm test
     Test Files  161 passed (161)
          Tests  5253 passed (5253)
       Duration  199.51s
    24 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

## 4. Was gebaut wurde

Alles in `packages/ui/src/graph`. Nach außen (für `editor.ts`, `labels.ts`) ist nur `routes.ts` sichtbar, mit denselben Namen wie vorher.

| Datei | Inhalt |
| --- | --- |
| `routes.ts` | `routeLines(structure, placement, before)`: die Wege aller Linien. Was sich nicht geändert hat, wird nicht neu gerechnet; eine Linie, die läuft wie vorher, behält ihr Objekt, und React zeichnet sie nicht neu |
| `line-way.ts` | `wayOf`: der Weg einer Linie. Der direkte Weg wie bisher, wenn er frei ist; sonst der beste um alles herum, was im Weg steht |
| `detour.ts`, `way-grid.ts`, `way-room.ts` | `findWay`: das Verfahren selbst. Nur Zahlen, ohne Kästen, React und Bibliothek. Bis vier Ecken werden alle Wege durchgesehen, für mehr gibt es ein kleines Gitter |
| `blockers.ts` | Was im Weg steht: jeder Kasten, der Knotenpunkt mit Namen; nach Ort gefunden |
| `test-lines.ts` | Prüfhilfe für die Tests; rechnet aus den gezeichneten Linien und allen Kästen nach |

Geändert: `placement.ts` (Platz für Knotenpunkte ohne gespeicherte Lage, Abschnitt 5, Punkt 5), `editor.ts` (zwischen zwei Rasterschritten wird nichts neu gerechnet), `merged-links.tsx` (die Zahl auf einer zusammengefassten Linie wird beim Bewegen nicht neu gezeichnet). Neu: `graph.edge.clearance` (8 px) in `base.tokens.json` und allem daraus Erzeugten.

**Warum das Verfahren stimmt:** Es sucht den besten Weg zuerst nur um das, was im direkten Weg steht, und nimmt dazu, was in diesem Weg steht, bis einer frei ist. Jeder dieser Wege ist der beste um einen Teil der Kästen. Der erste, der frei ist, ist deshalb der beste um alle. Bei Gleichstand entscheiden feste Regeln, die nur den Weg selbst ansehen. So kommt beim Ziehen dasselbe heraus wie beim Neuberechnen; der Eigenschaftstest vergleicht beides nach jeder Bewegung.

## 5. Entscheidungen

1. **An welcher Seite eine Linie ansetzt.** Ist der heutige Weg frei, bleibt er, mit seinen Seiten. Ist er es nicht, gelten alle vier Seiten beider Kästen, und es zählt die Regel aus 9.4: wenigste Ecken, dann kürzester Weg; bei Gleichstand die Seite von vorher. Grund: Die Regel verlangt den freien Weg mit den wenigsten Ecken, und der setzt oft an einer anderen Seite an. Im Beispielprojekt sind es jetzt 109 Ecken statt 106, obwohl 37 Linien umgeleitet sind.
2. **Das eigene Kästchen** ist auch ein Hindernis: Eine Linie verlässt ihren Kasten gerade und läuft nicht über ihn zurück. Gerade läuft sie an beiden Enden 16 px (wie bisher), und nur wenn es sonst mehr Ecken würden, 8 px. Die Beine eines Knotenpunkts lassen dessen eigenen Namen frei.
3. **Nicht an einem Rand entlang** gilt auch für ein Subsystem, das die Linie durchqueren darf: Sie kreuzt den Rahmen, läuft aber nicht näher als 8 px neben ihm her.
4. **In welchem Subsystem ein Ende liegt**, entscheidet die Lage am Bildschirm. Wer einen Kasten über ein fremdes Subsystem zieht, sieht seine Linien schon so, wie sie nach dem Ablegen laufen.
5. **Ein Knotenpunkt ohne gespeicherte Lage** bekommt einen Platz, an dem auch sein Name frei steht und seine Linien wegkommen (16 px zu Kästen und anderen Knotenpunkten). Vorher rechnete die Anwendung mit 128 px Breite für Punkt und Name, der Name ist aber bis 190 px breit. Ohne diese Änderung ließ sich Punkt 1 nicht erfüllen: „SPI bus“ lag im Beispielprojekt so dicht unter „Enclosure“ und auf dem Namen von „3.3 V rail“, dass keine Linie frei wegkam. Im Bild haben sich dadurch vier Punkte verschoben. Gespeicherte Lagen bleiben, wie sie sind.
6. **Ein Stück zwischen zwei Kästen** liegt in der Mitte der Lücke, nicht mit 8 px am einen Kasten. Der Weg wird dadurch nicht länger.
7. **Mehrere Linien zwischen zwei Kästen** setzen an verschiedenen Seiten an, solange es welche gibt; ab der fünften teilen sie sich höchstens die ersten und letzten 8 px. Bisher lag die vierte zwischen zwei Kästen in einer Reihe auf der ersten.
8. **Der direkte Weg mit mehr als zwei Ecken** (er entstand, wenn zwei Kästen näher als 32 px beieinander lagen, als kleine Schleife) gilt nicht mehr als frei.

## 6. Abweichungen von docs/architecture/

Keine.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows:** nichts davon habe ich dort gesehen. Zeiten und Tests zeigt der Lauf `voll`.
- **Ein Rechner mit echter Grafikkarte.**
- **Ob der Nutzer die neuen Wege gut lesbar findet.** Mein eigener Eindruck steht in Abschnitt 9.

## 9. Für die Nachbarn und die Leitung

**Was die Leitung wissen sollte:**

1. **Ein Subsystem im großen Projekt zu ziehen ist langsamer geworden.** Die Grenze hält (Median 16,7 bis 16,8 ms, erlaubt 20), aber es sind im Mittel 58 statt 72 Bilder in 1,5 Sekunden, und 95 % der Bilder brauchen bis 50 ms statt 33 bis 50. Ursache: Bei jedem Rasterschritt werden rund 300 von 609 Linien neu gesucht, das kostet hier rund 10 ms im Fenster, und rund 30 Linien mehr als vorher werden neu gezeichnet. Alle anderen Messungen sind gleich oder besser; „Kasten ziehen“ bei 500 Kästen, der am Mac knappe Wert, ist hier schneller als vorher. Möglichkeiten, falls der Mac- oder Windows-Lauf die Grenze verfehlt: (a) beim Ziehen nur die Linien des gezogenen Kastens in jedem Bild führen, die übrigen beim Loslassen (spart höchstens das Suchen für die rund 130 Linien, die nicht an ihm hängen; das sähe der Nutzer); (b) die Linie im Fenster direkt versetzen, ohne React (sieht niemand, ist mehr Arbeit). Gebaut habe ich keins von beiden.
2. **Mein Eindruck vom Bild:** Jede Linie lässt sich jetzt bis zu einem Kasten verfolgen; keine verschwindet mehr hinter einem. Schwer bleibt es dort, wo mehrere Linien dieselbe Gasse nehmen: zwischen den zwei Spalten des Mainboards liegen „3.3 V rail“, „SYS_POWER“ und „I2C bus“ dicht neben- und aufeinander. Das war vorher ebenso und ist nach dem Auftrag nicht enthalten; es wäre der nächste Schritt, wenn der Nutzer danach fragt.
3. **Beschriftungen:** „USB D+ / D-“ liegt im Bild zum Teil auf „Stereo, amplifier gain 2“. Dass eine Beschriftung auf einer anderen liegt, gab es auch vorher (ein Paar im Beispielprojekt, vorher wie nachher); keine Regel verbietet es. Eine von acht Beschriftungen hat jetzt keinen Platz mehr und steht im Tooltip. Vorschlag: zusammen mit Punkt 2 angehen.
4. **Der Name eines Knotenpunkts:** Ohne gespeicherte Lage stößt er an keinen Kasten mehr. „I2C bus“ hat im Repository eine gespeicherte Lage dicht an der Faceplate; sein Name liegt weiter über „Display“.
5. **Ein Test ist geändert:** `graph.test.ts`, „creates an element where the canvas was clicked twice …“. Er klickte 110 px neben dem linken Rand der Faceplate doppelt; dort läuft jetzt die Linie von „Touchwheel controller“ zu „3.3 V rail“, und ein Doppelklick auf eine Linie legt kein Element an. Er klickt jetzt daneben (50 px). Geprüft wird dasselbe.
6. **Beobachtet, nicht geändert:** Ist ein aufgeklapptes Subsystem Ziel beim Hineinziehen, liegt seine getönte Fläche über allen Linien darin. 9.4 sagt, eine Linie liege nie unter der Fläche eines Subsystems. Auf der Basis ist es genauso. Und: Eine Linie darf durch die Kopfzeile eines Subsystems laufen, in dem sie endet; im Bild streicht die von „Play music from microSD“ den Titel „Tangara“ durch, wie vorher.
7. **Nachtrag in `docs/design.md`, 9.4,** falls die Leitung zustimmt: Abschnitt 5, Punkte 2, 3 und 5 (eigener Kasten und eigener Name, Rahmen nur kreuzen, Platz für Knotenpunkte).

**Zur Probe mit zweien:** kein Testlauf ist an einer Zeitgrenze gescheitert, auch nicht an der allgemeinen von 5 s. Der Ablageordner der Sitzung (`scratchpad`) ist für alle Agenten derselbe: Meine Kopie der Basis unter `scratchpad/base` war gegen 00:35 UTC verschwunden, vermutlich hat ein anderer Agent denselben Namen benutzt. Ich habe danach einen eigenen Unterordner genommen. Vorschlag: im Auftrag je Paket einen Unterordner nennen. Meine Messungen zwischen 00:16 und 00:59 liefen neben vollen Läufen des anderen; in `ap03-messwerte.md` stehen nur die ruhigen.

**Für AP8 (Ebene „Files“):** Die Knoten einer neuen Ebene sind von selbst Hindernisse, wenn sie als `layer` in `structure.ts` stehen.

## 10. Stand

- 31.12.2026, 23:50 UTC, `5b25737`: Basis stimmt, Zweig angelegt, gelesen, Basis gemessen.
- 31.12.2026, 23:53 UTC, `1e50197`: Test, der den Fehler zeigt (37 von 56 Linien); benannter Wert.
- 31.12.2026, 23:58 UTC, `9873a77`: erste Fassung der Führung, alle Lagen des Beispielprojekts ohne Treffer, aber zu langsam.
- 01.01.2027, 00:39 UTC, `5d88434`: schnell genug zum Ziehen; Eigenschaftstest gegen die zweite Suche besteht, von Hand auch mit drei weiteren Startwerten und je 1.500 Lagen.
- 01.01.2027, 00:55 UTC, `fbb6e86`: noch einmal schneller.
- 01.01.2027, 01:06 UTC, `f2a326e`: Test am echten Fenster beim Ziehen. 01:09 UTC, `2694435`: Bilder.
- 01.01.2027, 01:22 UTC, `54cb317`: letzter Stand des Codes. 01:31 UTC: `pnpm test` besteht; danach ruhige Messungen, dann die fünf Prüfbefehle.
- 01.01.2027, 02:18 UTC: alle fünf Prüfbefehle bestanden, `pnpm test:app` zweimal. Fertig gemeldet.
