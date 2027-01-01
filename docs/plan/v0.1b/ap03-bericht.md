# Bericht AP3 Linien weichen Kästen aus

| | |
| --- | --- |
| Zweig | `ap/v0.1b/03-linien` |
| Geprüfter Commit | `9743e1b` |
| Basis | `stufe-v0.1b` bei `5b25737` |
| Runde | 3 |
| Modell | Opus, Denkstufe hoch |

## 1. Ergebnis

Im Beispielprojekt läuft keine Linie mehr durch einen Kasten, den sie nicht verbindet, auch nicht beim Ziehen, und keine Beschriftung liegt auf einer anderen. Das sehr große Projekt öffnet so schnell wie vor dem Paket. Dieselbe Lage ergibt immer dieselben Linien, was auch vorher gezogen wurde. Alle Punkte der Runden 2 und 3 sind erfüllt; Runde 3 hat nur Tests geändert.

Nicht so gut wie vor dem Paket:

1. Ein Subsystem im großen Projekt zu ziehen zeigt etwas weniger Bilder (K6; nach Entscheidung der Leitung offen für später).
2. Linien liegen länger aufeinander als vorher (Abschnitt 10, K9).
3. Im Projekt aus `table-speed` laufen 141 von 3.873 Linien durch einen Kasten: 47, weil es dort keinen freien Weg gibt, 94, weil ihre Suche zu lange dauern würde.

Mac und Windows sind mit `4c27d70` (Runde 1) grün. Für den Endstand zeigt es der nächste Lauf bei GitHub.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt: keine Linie kreuzt einen Kasten, den sie nicht verbindet | `packages/ui/src/graph/routes-sample.test.ts`, „the lines of the sample project keep out of the way of boxes“: elf Lagen (wie im Repository; alles aufgeklappt; beide Ebenen; beide Ebenen und alles aufgeklappt; Mainboard, Faceplate, alle Subsysteme zugeklappt; ohne gespeicherte Lage; drei davon nach „Arrange“ mit dem echten ELK). Je Lage null Linien durch einen Kasten, null näher als 8 px und null längs in einer Kopfzeile | erfüllt |
| 1 | Eigenschaftstest: Abstand gehalten, kein freier Weg mit weniger Ecken | `routes-any.test.ts`, „a line takes the free way with the fewest corners, and of these the shortest“ (150 zufällige Lagen) und „it does so between boxes that lie close together, with many corners“ (80 dichte Lagen), beide mit festem Startwert, verglichen mit einer zweiten, unabhängig geschriebenen Suche über alle Stellen, an denen eine Linie abbiegen könnte; dazu drei feste Fälle mit sechs und sieben Ecken | erfüllt |
| 1 | Überdecken sich Kästen: der alte Weg, kein Absturz | `routes-any.test.ts`, „a line runs as if there was nothing if a box lies on its end …“ und „a line runs the same whether the way before was known or not, also where boxes lie on each other“; seit Runde 2 auch „it does so too where the search for a line is given up, and close to it“ | erfüllt |
| 2 | Zeitgrenzen halten (Linux) | `apps/desktop/e2e/graph-speed.test.ts`, unverändert; Rohdaten in `ap03-messwerte.md` | erfüllt auf dem Rechner der Sitzung; auf Mac, Windows und Linux bei GitHub grün mit `4c27d70`, offen für den Endstand |
| 3 | Beschriftungen (L-39) | `labels.test.ts`, `graph-look.test.ts` („puts every label where no box covers it …“), `arranged-label.test.ts`, alle bestehenden Fälle unverändert; neu `labels-any.test.ts` und Fälle in `labels.test.ts`, `routes-sample.test.ts`, `graph-lines.test.ts` | erfüllt |
| 4 | Bild vorher und nachher | `bilder/ap03-vorher.png` (von der Basis `5b25737` gebaut), `bilder/ap03-nachher.png`; 1440 × 900 in doppelter Auflösung, hell, derselbe Ausschnitt (51 %). „Nachher“ ist neu vom Stand `68e9f90`; das Bild „vorher“ bleibt gültig | liegt bereit; der Nutzer hat es noch nicht gesehen |
| – | Beim Ziehen | `apps/desktop/e2e/graph-lines.test.ts`, „has none either while a box is pulled across, not even of those that it does not connect“: `EL-022` quer über das Gerät, sechs Zwischenlagen; auch fremde Linien weichen aus; nach `Esc` läuft jede Linie wieder wie vorher | erfüllt |
| – | Fehler zuerst gezeigt | `routes-sample.test.ts` in Commit `1e50197`, vor jeder Änderung: **37 von 56 Linien** liefen durch einen fremden Kasten (88 Paare aus Linie und Kasten), 38 kamen einem näher als 8 px. Mit beiden Ebenen 48 von 75, ohne gespeicherte Lage 58 von 76. | erfüllt |

## 3. Prüfbefehle

**Runde 3** (nur Tests geändert). Zeiten in UTC, 01.01.2027.

| Befehl | Commit | Beginn | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- | --- |
| `pnpm check` | `9743e1b` | 10:14 | – | 60 s | sauber |
| `pnpm app:build` | `9743e1b` | 10:15 | – | 6 s | gebaut |
| `graph-lines.test.ts` und `window-errors.test.ts` | `9743e1b` | 10:15 | – | 15 s | 8 Tests bestanden |
| `pnpm test` | `dc5be50` | 09:36 | 1.456 s | 179 s | 164 Dateien, 5.272 Tests bestanden |

Nach `dc5be50` hat sich nur `window-errors.test.ts` geändert, und das gehört nicht zu `pnpm test`. `pnpm test:app` habe ich in dieser Runde nicht ganz gefahren; das tut der Lauf bei GitHub, der laut Auftrag zählt.

**Runde 2:** alle fünf auf Commit `da1cff8`. Zeiten in UTC, 01.01.2027.

| Befehl | Beginn | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm check` | 07:36 | – | 55 s | sauber |
| `pnpm app:build` | 07:37 | – | 5 s | gebaut |
| `pnpm app:self-test` | 07:37 | – | 1 s | bestanden |
| `pnpm test` | 07:37 | 0 s | 164 s | 164 Dateien, 5.271 Tests bestanden |
| `pnpm test:app` | 07:39 | 0 s | 1.074 s | 31 Dateien, 418 Tests bestanden |

Davor in Runde 2, auf `d3083ac` ab 07:27: `pnpm check` sauber; `pnpm test` mit einem Fehler (ein eigener Test brauchte 5,1 s, erlaubt sind 5; Abschnitt 11, K11); `pnpm test:app` habe ich nach 268 s selbst abgebrochen, weil ich daneben für eine Gegenprobe kurz eine Datei geändert hatte. In Runde 1 (`68e9f90`) und Runde 0 (`54cb317`) waren alle fünf bestanden.

    $ pnpm check
    ok     format
    ok     types (test)
    ok     lint

    $ pnpm test
     Test Files  164 passed (164)
          Tests  5271 passed (5271)

    $ pnpm test:app
     Test Files  31 passed (31)
          Tests  418 passed (418)

## 4. Was gebaut wurde

Alles in `packages/ui/src/graph`. Was in Runde 1 und 2 dazukam, steht in den Abschnitten 10 und 11.

| Datei | Inhalt |
| --- | --- |
| `routes.ts` | `routeLines(structure, placement, before)`: die Wege aller Linien. Was sich nicht geändert hat, wird nicht neu gerechnet; eine Linie, die läuft wie vorher, behält ihr Objekt, und React zeichnet sie nicht neu |
| `line-way.ts` | `wayOf`: der Weg einer Linie. Der direkte Weg wie bisher, wenn er frei ist; sonst der beste um alles herum, was im Weg steht |
| `detour.ts`, `way-grid.ts`, `way-room.ts` | `findWay`: das Verfahren selbst. Nur Zahlen, ohne Kästen, React und Bibliothek. Bis vier Ecken werden alle Wege durchgesehen, für mehr gibt es ein kleines Gitter |
| `blockers.ts` | Was im Weg steht: jeder Kasten, der Knotenpunkt mit Namen; nach Ort gefunden |
| `test-lines.ts` | Prüfhilfe für die Tests; rechnet aus den gezeichneten Linien und allen Kästen nach |

Geändert: `placement.ts` (Platz für Knotenpunkte ohne gespeicherte Lage, Abschnitt 5, Punkt 5), `editor.ts` (zwischen zwei Rasterschritten wird nichts neu gerechnet), `merged-links.tsx` (die Zahl auf einer zusammengefassten Linie wird beim Bewegen nicht neu gezeichnet). Neu: `graph.edge.clearance` (8 px) in `base.tokens.json` und allem daraus Erzeugten.

**Warum das Verfahren stimmt:** Es sucht den besten Weg zuerst nur um das, was im direkten Weg steht, und nimmt dazu, was in diesem Weg steht, bis einer frei ist. Jeder dieser Wege ist der beste um einen Teil der Kästen. Der erste, der frei ist, ist deshalb der beste um alle. Bei Gleichstand entscheiden feste Regeln, die nur den Weg selbst ansehen. So kommt beim Ziehen dasselbe heraus wie beim Neuberechnen; der Eigenschaftstest vergleicht beides nach jeder Bewegung. Warum das auch gilt, wo eine Linie aufgegeben wird, steht in Abschnitt 11, K10.

## 5. Entscheidungen

1. **An welcher Seite eine Linie ansetzt.** Ist der heutige Weg frei, bleibt er, mit seinen Seiten. Ist er es nicht, gelten alle vier Seiten beider Kästen, und es zählt die Regel aus 9.4: wenigste Ecken, dann kürzester Weg; bei Gleichstand die Seite von vorher. Grund: Die Regel verlangt den freien Weg mit den wenigsten Ecken, und der setzt oft an einer anderen Seite an. Im Beispielprojekt sind es jetzt 112 Ecken statt 106 (109 ohne K9), obwohl 37 Linien umgeleitet sind.
2. **Das eigene Kästchen** ist auch ein Hindernis: Eine Linie verlässt ihren Kasten gerade und läuft nicht über ihn zurück. Gerade läuft sie an beiden Enden 16 px (wie bisher), und nur wenn es sonst mehr Ecken würden, 8 px. Die Beine eines Knotenpunkts lassen dessen eigenen Namen frei.
3. **Nicht an einem Rand entlang** gilt auch für ein Subsystem, das die Linie durchqueren darf: Sie kreuzt den Rahmen, läuft aber nicht näher als 8 px neben ihm her.
4. **In welchem Subsystem ein Ende liegt**, entscheidet die Lage am Bildschirm. Wer einen Kasten über ein fremdes Subsystem zieht, sieht seine Linien schon so, wie sie nach dem Ablegen laufen.
5. **Ein Knotenpunkt ohne gespeicherte Lage** bekommt einen Platz, an dem auch sein Name frei steht und seine Linien wegkommen (16 px zu Kästen und anderen Knotenpunkten). Vorher rechnete die Anwendung mit 128 px Breite für Punkt und Name, der Name ist aber bis 190 px breit. Ohne diese Änderung ließ sich Punkt 1 nicht erfüllen: „SPI bus“ lag im Beispielprojekt so dicht unter „Enclosure“ und auf dem Namen von „3.3 V rail“, dass keine Linie frei wegkam. Im Bild haben sich dadurch vier Punkte verschoben, und der Rahmen des Geräts „Tangara“ ist höher: 837 statt 805 px. Gespeicherte Lagen bleiben, wie sie sind.
6. **Ein Stück zwischen zwei Kästen** liegt in der Mitte der Lücke, nicht mit 8 px am einen Kasten. Der Weg wird dadurch nicht länger.
7. **Mehrere Linien zwischen zwei Kästen** setzen an verschiedenen Seiten an, solange es welche gibt; ab der fünften teilen sie sich höchstens die ersten und letzten 8 px. Bisher lag die vierte zwischen zwei Kästen in einer Reihe auf der ersten.
8. **Der direkte Weg mit mehr als zwei Ecken** (er entstand, wenn zwei Kästen näher als 32 px beieinander lagen, als kleine Schleife) gilt nicht mehr als frei.

## 6. Abweichungen von docs/architecture/

Keine.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows mit dem Endstand:** nicht gesehen. Grün war `4c27d70`; danach kam Runde 2.
- **Die zusammengefasste Linie im Fenster auf Mac und Windows:** Der Test liest Bildpunkte. Er misst seit Runde 3 unempfindlich gegen die Art der Kantenglättung und besteht hier auch bei 1,5- und 2-facher Pixeldichte; gesehen habe ich Mac und Windows damit nicht.
- **Ein Rechner mit echter Grafikkarte.**
- **Ziehen und Zoomen im Fenster bei mehr als 1.000 Kästen:** Der Messtest findet bei 2.000 Kästen keine freie Stelle zum Schieben, auch auf der Basis nicht. In Node gerechnet (`ap03-messwerte.md`, Abschnitt 7).
- **Das dunkle Thema** habe ich nicht angesehen; an Farben ist nichts geändert. Die weichen Ränder (K12) sind auch dort nur im hellen Thema geprüft.
- **Ob der Nutzer die neuen Wege gut lesbar findet.** Mein eigener Eindruck steht in Abschnitt 9.

## 9. Für die Nachbarn und die Leitung

**Was die Leitung wissen sollte:**

1. **Zeiten:** Die Aussage aus Runde 0, alle anderen Messungen seien gleich oder besser, war falsch: „Arrange“ war 853 → 961 ms, die erste Darstellung 249 → 259 ms, Beschriftungen bei 500 Kästen 474 → 448. Die Werte des Endstands stehen im Abschnitt „Runde 1“, K4.
2. **Mein Eindruck vom Bild:** Jede Linie lässt sich bis zu einem Kasten verfolgen; keine verschwindet mehr hinter einem. Schwer bleibt es dort, wo mehrere Linien dieselbe Gasse nehmen, etwa zwischen den zwei Spalten des Mainboards. In Runde 0 stand hier, das sei vorher ebenso gewesen. Das stimmt nicht: Linien ohne gemeinsames Ende liegen heute deutlich länger aufeinander als vor dem Paket (Zahlen unter K9). Sie nebeneinander zu legen wäre der nächste Schritt.
3. **Beschriftungen:** Keine liegt mehr auf einer anderen oder auf dem Namen eines Knotenpunkts, und im Beispielprojekt sind wieder alle acht zu sehen.
4. **Der Name eines Knotenpunkts:** Ohne gespeicherte Lage stößt er an keinen Kasten mehr. „I2C bus“ hat im Repository eine gespeicherte Lage dicht an der Faceplate; sein Name liegt weiter über „Display“.
5. **Ein Test ist geändert:** `graph.test.ts`, „creates an element where the canvas was clicked twice …“. Er klickte 110 px neben dem linken Rand der Faceplate doppelt; dort läuft jetzt die Linie von „Touchwheel controller“ zu „3.3 V rail“, und ein Doppelklick auf eine Linie legt kein Element an. Er klickt jetzt daneben (50 px). Geprüft wird dasselbe.
6. **Beobachtet, nicht geändert:** Ist ein aufgeklapptes Subsystem Ziel beim Hineinziehen, liegt seine getönte Fläche über allen Linien darin. 9.4 sagt, eine Linie liege nie unter der Fläche eines Subsystems. Auf der Basis ist es genauso.
7. **Nachtrag in `docs/design.md`, 9.4,** falls die Leitung zustimmt: Abschnitt 5, Punkte 2, 3 und 5 (eigener Kasten und eigener Name, Rahmen nur kreuzen, Platz für Knotenpunkte). Aus Runde 1: die Kopfzeile nur kreuzen (K9), zusammengefasste Linien liegen unter den anderen (K8), und in sehr großen Graphen laufen Linien zuerst direkt (K1). Aus Runde 2: zusammengefasste Linien sind unter 100 % weich gezeichnet (K12).

**Zur Probe mit zweien (Runde 0):** kein Testlauf ist an einer Zeitgrenze gescheitert, auch nicht an der allgemeinen von 5 s. Der Ablageordner der Sitzung (`scratchpad`) ist für alle Agenten derselbe: Meine Kopie der Basis unter `scratchpad/base` war gegen 00:35 UTC verschwunden, vermutlich hat ein anderer Agent denselben Namen benutzt. Ich habe danach einen eigenen Unterordner genommen. Vorschlag: im Auftrag je Paket einen Unterordner nennen. Meine Messungen zwischen 00:16 und 00:59 liefen neben vollen Läufen des anderen; in `ap03-messwerte.md` stehen nur die ruhigen.

**Für AP8 (Ebene „Files“):** Die Knoten einer neuen Ebene sind von selbst Hindernisse, wenn sie als `layer` in `structure.ts` stehen.

## 10. Runde 1

Zahlen und Rohdaten: `ap03-messwerte.md`, Abschnitte 5 bis 12. „Scheitert ohne“ heißt: Ich habe genau dieses Verhalten zurückgenommen und die Tests gefahren (Abschnitt 11 dort).

### K1: Ein sehr großes Projekt öffnet zu langsam

**Ursache:** die Suche nach Wegen. Beim Öffnen suchte die Anwendung für alle 3.873 Linien auf einmal; das Fenster stand so lange.

**Geändert:** Auf einmal wird nur eine feste Menge Arbeit getan (`AT_ONCE` in `editor.ts`), gleich wie groß das Projekt ist. Bis 500 Kästen reicht das für alle Linien. Darüber läuft der Rest zuerst auf dem direkten Weg wie vor dem Paket und wird in kleinen Stücken nachgeholt; dazwischen antwortet das Fenster. Gezählt wird, was die Suche ansieht, nicht die Zeit; deshalb ist das Ergebnis auf jedem Rechner gleich.

| Öffnen, bis das Fenster antwortet | vor dem Paket | Runde 0 | jetzt |
| --- | --- | --- | --- |
| Rechner der Sitzung, Mittel aus zwei Läufen | 6.354 ms | 11.285 ms | 5.705 ms |
| der rote Test bei GitHub, Mac (`cadceff`) | 17,8 und 20,3 s | rot | 17,4 s |
| derselbe, Windows | 16,4 s | rot | 15,2 s |
| derselbe, Linux | 16,2 s | 19,6 s | 15,5 s |

Der Wert der Runde 0 stammt aus einem anderen Durchgang; die Basis lag dort bei 5.718 ms.

**Was der Nutzer sieht:** In Graphen mit deutlich mehr als 500 Kästen laufen die Linien zuerst zum Teil durch Kästen und springen dann einmal gemeinsam um: bei 2.000 Kästen nach 0,6 s, bei 5.000 nach 3,3 s, im Projekt aus dem Test rund 7 s, nachdem das Fenster antwortet. Beim Umspringen steht das Fenster dort einmal rund 0,3 bis 0,4 s. Bild: `bilder/ap03-sehr-grosser-graph.png` (5.000 Kästen; links sofort, rechts danach). Ich habe ein gemeinsames Umspringen gewählt, damit das Bild nicht sekundenlang unruhig ist.

**Andere Gesten über 500 Kästen** (je ein Lauf): Bei 1.000 Kästen Verschieben 52 Bilder statt 54, Zoomen 97 statt 95, Kasten ziehen 59 statt 67, Subsystem ziehen 68 statt 50. Bei 2.000 Kästen „Arrange“ 2.609 statt 2.886 ms, erste Darstellung 1.061 statt 1.239 ms. Ein Schritt beim Ziehen ist auf gut ein Drittel der Arbeit begrenzt, die beim Öffnen auf einmal erlaubt ist.

**Test:** `routes-work.test.ts`, „looks for the lines of 500 boxes at once, and for those of 5,000 only so far“ und „comes to the same ways in pieces as at once“; `editor.test.ts`, „a graph with more lines than can be looked at in one moment“ (zwei Fälle). Alle vier scheitern ohne die Grenze. Sie zählen Arbeit statt Zeit und hängen deshalb nicht am Tempo des Rechners. `table-speed.test.ts` ist unverändert.

### K5: Obergrenze je Linie

**In Runde 2 geändert:** andere Grenze und andere Zählung, siehe Abschnitt 11, K11.

`MOST_WORK = 1.000.000` in `line-way.ts`; danach läuft die Linie direkt. Eine Linie quer durch fünf geschlossene Reihen kostet bei 25 / 50 / 100 / 400 Kästen je Reihe ohne Grenze 3,7 / 11,5 / 56,7 / 2.155 ms, mit Grenze 3,0 / 3,9 / 2,8 / 3,2 ms. Die Grenze liegt knapp über dem, was 25 Kästen je Reihe brauchen; ab 50 läuft diese Linie direkt. Alle 792 Linien bei 500 Kästen brauchen zusammen nur das Doppelte dieser Grenze. **Test:** „gives up a single line when it is too much work, and not before“; scheitert ohne.

### K2 und K7: Beschriftungen

**Geändert** (`labels.ts`): Jede Beschriftung kennt die schon gesetzten und die Namen der Knotenpunkte. Feste Reihenfolge: zuerst die Zahlen zusammengefasster Linien, dann die Schnittstellen, dann die ausgewählte Verknüpfung, sonst wie im Projekt. Passt es in der Mitte nicht, versucht sie auf einem senkrechten Stück weitere Stellen darüber und darunter.

**Im Tooltip steht im Beispielprojekt keine mehr:** In der gespeicherten Ansicht, nach „Arrange“ und ohne gespeicherte Lage sind alle acht zu sehen, auch „I2S, MCLK GPIO0 …“.

**Bei 500 Kästen** sind 472 von 477 zu sehen, zwei weniger als vor dem Paket (474). Damals lagen aber 60 Paare aufeinander, jetzt keines; die zwei kostet K2.

**Ausnahme:** Die Zahl auf einer zusammengefassten Linie bleibt immer stehen, weil man sie anklickt. Findet sie keinen freien Platz, steht sie in der Mitte. Im großen Projekt traf das 7 (seit Runde 2 noch eine); im Beispielprojekt und bei 500 Kästen keine.

**Test:** `routes-sample.test.ts` (alle Lagen, auch nach „Arrange“), `labels-any.test.ts` (Eigenschaftstest), `graph-lines.test.ts` am Fenster, `labels.test.ts` für die weiteren Stellen. Ohne K2 scheitern sieben, ohne K7 einer.

### K3: Der Eigenschaftstest reicht weiter

Neu in `routes-any.test.ts`: dichte Lagen, eine Spirale mit sieben Ecken, zwei Fälle mit sechs Ecken, ein Fall ohne freien Weg ohne überdeckte Kästen. Die vier Gegenproben des Prüfberichts sind gefahren und lassen jetzt alle Tests scheitern. Die dritte (im Gitter zählt die Länge nicht) blieb zuerst grün; erst der Fall mit zwei verschieden nahen Öffnungen deckt sie auf.

**Grenze von 5 s:** Ein voller Lauf um 04:12 UTC scheiterte daran, mit 5,4 und 6,7 s; daneben lief meine eigene Messung. Die Vergleichssuche im Test ist jetzt doppelt so schnell (0,6 und 0,8 s in Ruhe), bei gleich vielen Lagen. Dass sie dieselben Antworten gibt, ist an 15.916 Wegen verglichen.

### K6: Ein Subsystem im großen Projekt ziehen

**Geändert:** Linien, deren beide Enden mitwandern, werden verschoben statt gesucht. Zusammengefasste Linien werden direkt versetzt, ohne React. Linien, die nur vorbeilaufen, dürfen bei viel Arbeit ein Bild später folgen, nie zwei.

| Bilder in 1,5 s | vor dem Paket | Runde 0 | jetzt |
| --- | --- | --- | --- |
| Rechner der Sitzung, Endstand, drei Paare | 65; 62; 78 | | 61; 59; 63 |
| dazu fünf Paare kurz davor | 61; 63; 56; 60; 58 | | 58; 63; 58; 51; 60 |
| Runde 0, drei Paare | 78; 70; 68 | 55; 60; 59 | |
| GitHub: Linux / Mac / Windows | 77 / 84 / 68 | 69 / 61 / 54 | 72 / 72 / 64 (`cadceff`) |

**Das Ziel (68 bis 78) ist damit nicht sicher erreicht.** Im Mittel aus acht Paaren sind es 59,1 gegen 62,9 Bilder. Die Basis selbst kommt heute nur auf 56 bis 78; der Rechner ist langsamer als bei den Messungen der Runde 0. Der Median hält die Grenze von 20 ms in allen acht Läufen. Auf dem Zwischenstand `cadceff` tat er es einmal nicht (33,3 ms bei 50 Bildern); danach kam das Folgen ein Bild später dazu.

**Was noch ginge:** die einzelnen Linien ebenso direkt versetzen wie die zusammengefassten. Das sieht niemand, betrifft aber Auswahl, Tooltip und Beschriftung und ist ein eigener Schritt.

**Test:** „lets lines that only pass by follow one step later if there are many, and never two“ (scheitert ohne); dass Verschieben und Suchen dasselbe ergeben, prüft der Eigenschaftstest. Für die Zahl der Bilder gibt es keinen Test, weil ich an den Grenzen nichts ändern sollte.

### K8: Keine Linie endet im Leeren

**Geändert:** Zusammengefasste Linien werden zuerst gezeichnet, also unter allen anderen (`flow.ts`). Ihr Aussehen ist unverändert. Unter dem zugeklappten Mainboard läuft „Battery connection“ jetzt durchgehend. **Test:** `flow.test.ts` und `graph-lines.test.ts`, „draws merged lines below the others, which would be gone on the same way“; der erste scheiterte vorher.

**In Runde 2 so gebaut (K12). Damals offen, mit Vorschlag:** Bei kleinerer Darstellung (50 bis unter 100 %) fehlen die dünnen Ränder der zusammengefassten Linie an manchen Stücken ganz, etwa an den senkrechten; auf der Basis ist es genauso. Die Ränder sind 1 px breit und werden auf ganze Bildpunkte gezeichnet (9.4). Abhilfe wäre, nur diese Linien dort weich zu zeichnen: `bilder/ap03-zusammengefasst.png`, oben heute, unten der Vorschlag. Das ändert ihr Aussehen und weicht von 9.4 ab. Ich hatte es gebaut (`7345e86`) und wieder zurückgenommen (`68e9f90`); ob es kommt, entscheidet die Leitung.

### K9: Keine Linie längs durch eine Kopfzeile

**Geändert:** Der obere Rand eines Subsystems gilt bis unter seine Kopfzeile (`blockers.ts`); kreuzen darf eine Linie ihn weiter. „Tangara“ ist frei. Beim zugeklappten Mainboard kreuzt eine senkrechte Linie die Kopfzeile am letzten Buchstaben von „Tangara“; das erlaubt die Regel. **Test:** `routes-sample.test.ts`, jede der elf Lagen prüft auch die Kopfzeilen; ohne K9 scheitern mindestens neun davon.

**Was es kostet:** Linien weichen auf dieselben Bahnen aus. Strecke, auf der Linien ohne gemeinsames Ende aufeinander liegen, im Fenster gemessen:

| Ansicht | vor dem Paket | Runde 0 | jetzt | jetzt ohne K9 |
| --- | --- | --- | --- | --- |
| gespeichert | 5.362 px | 7.644 px | 9.690 px | 7.644 px |
| Mainboard zugeklappt | 1.741 px | 5.743 px | 5.743 px | 5.743 px |
| beide Ebenen | 6.491 px | 16.855 px | 19.741 px | 16.855 px |

Gegenüber der Zeit vor dem Paket sind das +81 %, das 3,3-Fache und das 3,0-Fache. Die Nachprüfung hat die Zahlen bestätigt, auch beim zugeklappten Mainboard (1.610 → 5.742; die früheren 5.870 → 11.091 waren ein Fehler ihres Werkzeugs). K9 zurückzunehmen wäre eine Zeile Code samt der Prüfung im Test und spart 2.046 und 2.886 px; dann läuft wieder eine Linie durch „Tangara“.

### K4: Bericht und Messwerte

Berichtigt: die zwei falschen Aussagen (Abschnitt 9, Punkte 1 und 2). Entfallen, weil ohne Rohdaten: „rund 10 ms im Fenster“, „90 Paare“, „rund 300 von 609“, „gut 130 weitere“, „33,3 ms“ und „je 1.500 Lagen“ aus Runde 0. Die Lagen mit anderen Startwerten sind neu gefahren und liegen als Rohdaten vor.

Bildzeiten am Endstand gegen die Basis, Mittel aus drei Läufen:

| Messung | vorher | jetzt |
| --- | --- | --- |
| 500 Kästen: erste Darstellung | 265 ms | 298 ms (+12 %; ohne den ersten Lauf direkt nach einem vollen Testlauf 285 ms, +7 %) |
| 500 Kästen: „Arrange“ | 998 ms | 1.073 ms (+8 %) |
| 500 Kästen: Verschieben; Zoomen | 86; 94 Bilder | 86; 95 Bilder |
| 500 Kästen: Kasten ziehen | 78 Bilder | 88 Bilder |
| 500 Kästen: Subsystem ziehen | 92 Bilder | 86 Bilder |
| Großes Projekt: Verschieben; Zoomen; Kasten | 94; 91; 90 Bilder | 94; 91; 91 Bilder |
| Großes Projekt: Subsystem ziehen | 68 Bilder | 61 Bilder |

Gemessen auf `a7cc54c`. Der geprüfte Commit `68e9f90` unterscheidet sich davon nur in der zurückgenommenen Zeichenart aus K8.

### Geänderte Tests

Kein bestehender Fall ist gelöscht, übersprungen oder gelockert. In `routes-any.test.ts` kennt die Vergleichssuche jetzt die Kopfzeile (K9) und rechnet schneller (K3).

## 11. Runde 2

Rohdaten: `ap03-messwerte.md`, Abschnitte 13 bis 18. Gegenproben dort in Abschnitt 18.

### K10: Aufgeben hängt nur von Kästen und Enden ab

**Ursache:** Die Arbeit wurde über die ganze Suche gezählt, und mit dem Wissen von eben war die Suche kürzer.

**Geändert** (`line-way.ts`): Gezählt wird nur noch die schwere Suche, also nach Wegen mit vier Ecken und mehr.

- Endet eine Linie mit höchstens drei Ecken, kann sie nie schwer gesucht worden sein: Jeder Weg, der unterwegs versucht wird, ist höchstens so schlecht wie der letzte. Diese Linien dürfen das Wissen von eben weiter nutzen.
- Alle anderen gehen immer denselben Gang von vorn. Gespart wird nur ein Schritt, der Kasten für Kasten gleich wäre, und seine Arbeit zählt mit. Eine solche Linie merkt sich auch, wo sie es vergeblich versucht hat; kommt dort etwas hin, wird sie neu gesucht.

**Ergebnis:** Im Test der Nachprüfung, an die neue Grenze verschoben, ergeben 0 von 144 kleinen Bewegungen verschiedene Wege (vorher 49). Zeit kostet es am Fenster nichts Messbares: fünf Paare gleich nach der Änderung, 500 Kästen 87 gegen 89 und 85 gegen 83 Bilder, großes Projekt 91 gegen 90 und 60 gegen 58.

**Test:** `routes-any.test.ts`, „it does so too where the search for a line is given up, and close to it“ (die Grenze ist dort so klein, dass viele Linien ihr nahe kommen), und `routes-work.test.ts`, „gives up the same line whatever was moved before“ (Grenze genau auf der Arbeit der Linie, 144 kleine Bewegungen). Beide scheiterten vorher. Dazu „… whatever comes into a way that was only tried“: Eine eigene Gegenprobe hatte gezeigt, dass dieser Fall noch keinen Test hatte.

### K11: Die Grenze je Linie greift später

**Die Grenze:** `MOST_WORK = 30.000.000` (vorher 1.000.000). Die Zahlen sind nicht vergleichbar, weil jetzt gezählt wird, was wirklich Zeit kostet; vorher zählte die Suche im Gitter fast nichts. Eine Einheit dauert hier rund eine Nanosekunde.

**Eine Linie an der Grenze** dauert auf diesem Rechner 18 bis 27 ms, gleich ob 50 oder 400 Kästen in der Reihe stehen. Im Projekt aus `table-speed` dauerte die längste 35 ms. Die Linie über sechs Reihen zu 25 Kästen findet ihren Weg wieder, in 7,5 ms.

| Projekt | aufgegeben, Runde 1 | aufgegeben, jetzt | durch einen Kasten, jetzt (ohne freien Weg) |
| --- | --- | --- | --- |
| 500, 1.000, 2.000 Kästen | 0 | 0 | 0 |
| 5.000 Kästen | 0 | 0 | 12 (12) |
| `table-speed` (3.873 Linien) | 156 | 94 | 141 (47) |

Die 94 kosten ohne Grenze bis zu 240 ms je Linie. Sie zu finden hieße, das Fenster so lange anzuhalten oder das Verfahren für sehr dichte Lagen neu zu bauen.

**Nebenbei schneller:** Hat ein Raum keinen Weg mit wenigen Ecken, wird danach nicht noch einmal danach gesucht; es kommen ja nur Kästen dazu.

**K1 gilt weiter:** Das sehr große Projekt antwortet nach 4,6 und 4,8 s (Runde 1 im selben Durchgang: 4,9 und 4,8 s). Die Linien springen dort aber später um, nach 12,5 statt 10,8 s, weil mehr gesucht wird. Die Grenzen für einen Augenblick sind auf die neue Zählung umgerechnet.

**Test:** „gives up a single line when it is too much work, and not before“, angepasst an die neue Grenze; scheitert mit der alten und ohne Grenze. Der Test „looks for the lines of 500 boxes at once …“ erlaubt je Linie jetzt die neue Grenze; das folgt aus der geänderten Vorgabe. Er baut jetzt 2.000 Kästen statt des Projekts aus `table-speed`: Im vollen Lauf war er mit 5,1 s über die Grenze von 5 s gekommen. Ohne die Grenze für einen Augenblick scheitert er weiter.

### K12: Eine zusammengefasste Linie ist ganz zu sehen

**Geändert** (`graph.css`, `stage.ts`, `surface.tsx`): wie im Vorschlag. Zwischen 50 und 100 % werden nur diese Linien weich gezeichnet; bei 100 % und darüber wie bisher. Unter 50 % werden sie schon länger breiter gezeichnet, dort fehlte nichts.

**Test:** `graph-lines.test.ts`, „shows every merged line from end to end, also where others run on it“. Er liest am Bild alle 5 px entlang jeder zusammengefassten Linie, ob beide Ränder da sind: bei 100 %, bei 51 % und in sechs Stufen von 100 % bis unter 40 %. Vorher scheiterte er an den Stücken unter dem Mainboard. Er läuft wie die übrigen Graph-Tests an der Schauseite (`showcase`), nicht an der gepackten Anwendung.

**Bilder:** `bilder/ap03-zugeklappt-vorher.png` (Stand `4c27d70`) und `bilder/ap03-zugeklappt-nachher.png`, Mainboard zugeklappt, 51 %. `ap03-zusammengefasst.png` bleibt als vergrößerter Ausschnitt.

### K13: Die Zahl sucht auf ihrer ganzen Linie

Sie suchte schon auf der ganzen Linie, verlangte aber ringsum 4 px Luft. **Geändert** (`labels.ts`, `placeTight`): Findet sie so nichts, nimmt sie die Stelle am nächsten zur Mitte, an der sie nichts berührt. Im großen Projekt steht danach noch **eine** Zahl ohne freien Platz in der Mitte (vorher 7); für sie gibt es auf der ganzen Linie keinen. Sie liegt auf einer anderen Zahl und auf einem Kasten (vorher 4 Paare aufeinander und eine Zahl auf einem Kasten).

**Test:** `labels-any.test.ts`, „the number on a merged line stands free wherever there is a place for it on its line“; er vergleicht mit jedem einzelnen Bildpunkt der Linie und scheiterte vorher.

### Bildzeiten gegen Runde 1

Vier Paare: 500 Kästen unverändert (Kasten ziehen 94 gegen 92 Bilder, Subsystem 93 gegen 94, „Arrange“ 888 gegen 882 ms, erste Darstellung 262 gegen 258 ms). Großes Projekt, Subsystem ziehen: 68 gegen 72 Bilder; nach einer kleinen Korrektur in fünf weiteren Paaren 66 gegen 68. Die Läufe schwanken um mehr als diesen Unterschied; einen kleinen Verlust schließe ich nicht aus.

## 12. Runde 3

Nur Tests geändert; am Code der Anwendung ist gegenüber `da1cff8` nichts anders.

### K14: Eine aufgegebene Linie wird wieder aufgenommen

Neu in `routes-work.test.ts`: „takes up a line again whatever comes into a way that was only tried“. Die Grenze liegt bei 90 % dessen, was die Linie braucht; sie ist also zu Beginn aufgegeben. Ein kleiner Kasten kommt an 300 Stellen unter der ersten Reihe. An 37 davon findet die Linie, neu gerechnet, mit weniger Arbeit ihren Weg, und mit Verlauf muss es ebenso oft sein. Dauer 0,4 s.

**Gegenprobe** an `line-way.ts:252` (eine aufgegebene Linie vergisst, wo sie es versucht hat: `areas` durch `[]` ersetzt): Genau dieser Test scheitert („expected +0 to be 37“), die übrigen 156 in `packages/ui/src/graph` bestehen. Ohne den neuen Test blieb das unbemerkt.

### K15: Alle anderen Linien bleiben auf ganzen Bildpunkten

`graph-lines.test.ts`, „shows every merged line from end to end …“, liest jetzt auch die Zeichenart aller übrigen Linien: bei 100 %, bei 51 % und in den sechs Stufen dazwischen und darunter.

**Gegenprobe** an `graph.css:442` (alle Linien weich): scheitert („auto“ statt „crispedges“).

### K16: Die Schwelle hängt nicht mehr an der Kantenglättung

Statt „ein Bildpunkt dunkler als 235“ zählt der Test zusammen, um wie viel dunkler als die Zeichenfläche alle Bildpunkte eines Randes sind. Ein Rand gilt als da, wenn das mindestens ein Drittel dessen ist, was seine Breite und Farbe ergeben. Wie ein System einen dünnen Rand auf Bildpunkte verteilt, ist damit gleich.

| Anteil am Erwarteten, hier gemessen | schwächster vorhandener Rand | fehlender Rand |
| --- | --- | --- |
| alle acht Zoomstufen | 0,73 | 0 |

Gemessen mit derselben Rechnung und einem halben Bildpunkt Spielraum. Die neue Regel findet dieselben fehlenden Stellen wie die alte: 18 bei 51 %, 178 und 175 bei 69 und 58 %.

**Gegenprobe:** Ohne die weichen Ränder, also gezeichnet wie am Stand `4c27d70`, scheitert der Test an denselben 18 Stellen bei 51 %. Vorübergehend auch mit 1,5- und 2-facher Pixeldichte gefahren, wie sie am Mac vorkommt: besteht.

### K17: Ein Test, der vom Zeitpunkt abhing

Der Test „a component that throws while it is drawn is noticed, although the window goes on“ in `window-errors.test.ts` war am Mac bei GitHub einmal rot. Die Ursache liegt nicht in diesem Paket: Die Schale zeichnet die offene Seite gleich nach dem Erscheinen noch einmal, auf der Basis genauso. Der Test ersetzte den Inhalt **jeder** Seite. Kam er vor diesem zweiten Zeichnen an, war der Dialog schon vor dem Klick offen und fing ihn ab.

**Geändert:** Er ersetzt nur noch den Inhalt der Seite, die er gleich öffnet („Elements“).

**Nachgestellt** mit dem Eingriff im frühesten Augenblick (sobald das Fenster die Anwendung herausgibt), je 10 Läufe bei 1-, 6- und 12-fach gedrosseltem Fenster:

| | Eingriff wie im Test | Eingriff so früh wie möglich |
| --- | --- | --- |
| Test bisher | 30 von 30 bestanden | **0 von 30** |
| Test jetzt | 30 von 30 bestanden | 30 von 30 |

**Kein Vorschlag dazu:** Dass `openShowcase()` zwei Bilder abwartet, halte ich nicht für nötig. Für diesen Test reicht die Änderung, und anderswo würde es ähnliche Fehler eher verdecken.

### Geänderte Tests

- `window-errors.test.ts`: geändert, weil er nachweislich falsch war. Sein Ergebnis hing davon ab, wann sein Eingriff ankam, auf der Basis ebenso. Alle Erwartungen sind geblieben.
- `graph-lines.test.ts`: andere Messung (K16) und eine zusätzliche Prüfung (K15).
- `routes-work.test.ts`: nur ein neuer Fall (K14).

## 13. Stand

- 31.12.2026, 23:50 UTC, `5b25737`: Basis stimmt, Zweig angelegt, gelesen, Basis gemessen.
- 31.12.2026, 23:53 UTC, `1e50197`: Test, der den Fehler zeigt (37 von 56 Linien); benannter Wert.
- 31.12.2026, 23:58 UTC, `9873a77`: erste Fassung der Führung, alle Lagen des Beispielprojekts ohne Treffer, aber zu langsam.
- 01.01.2027, 00:39 UTC, `5d88434`: schnell genug zum Ziehen; Eigenschaftstest gegen die zweite Suche besteht.
- 01.01.2027, 00:55 UTC, `fbb6e86`: noch einmal schneller.
- 01.01.2027, 01:06 UTC, `f2a326e`: Test am echten Fenster beim Ziehen. 01:09 UTC, `2694435`: Bilder.
- 01.01.2027, 01:22 UTC, `54cb317`: letzter Stand des Codes. 01:31 UTC: `pnpm test` besteht; danach ruhige Messungen, dann die fünf Prüfbefehle.
- 01.01.2027, 02:18 UTC: alle fünf Prüfbefehle bestanden, `pnpm test:app` zweimal. Fertig gemeldet.
- 01.01.2027, 02:56 UTC: Runde 1 begonnen. 03:19 UTC, `e38556a`: Grenzen (K1, K5). 03:24 UTC, `e0a888f`: K3, K9. 03:27 UTC, `54ba626`: K2, K7. 03:31 und 03:35 UTC, `e5dc400`, `9337187`: K6. 03:36 UTC, `5c739da`: K8.
- 01.01.2027, 03:40 UTC, `cadceff`: Zwischenstand hochgeladen; bei GitHub auf allen drei Systemen grün.
- 01.01.2027, 03:57 UTC, `9d1810a`: vorbeilaufende Linien folgen ein Bild später (K6).
- 01.01.2027, 04:12 UTC, `41ea713`: fünf Prüfbefehle; `pnpm test` scheitert an der Grenze von 5 s (K3). 04:39 UTC, `a7cc54c`: behoben; 04:41 UTC hochgeladen.
- 01.01.2027, 04:46 bis 04:58 UTC: ruhige Messungen. 04:59 UTC, `68e9f90`: Zeichenart aus K8 zurückgenommen; die fünf Prüfbefehle von vorn.
- 01.01.2027, 05:23 UTC: alle fünf Prüfbefehle auf `68e9f90` bestanden. Fertig gemeldet.
- 01.01.2027, 05:59 UTC: Runde 2 begonnen. 06:23 UTC, `2117604`: K10; 06:42 UTC hochgeladen. 07:06 UTC, `0461eaa`: K11. 07:08 UTC: K12. 07:10 UTC, `f4ee068`: K13.
- 01.01.2027, 07:11 bis 07:24 UTC: Messungen; 07:24 UTC, `663a812` hochgeladen. 07:27 UTC, `d3083ac`: letzter Test; danach die fünf Prüfbefehle.
- 01.01.2027, 07:36 UTC, `da1cff8`: `pnpm test` war an einem meiner Tests mit 5,1 s über die Grenze von 5 s gekommen; behoben, die fünf Prüfbefehle von vorn. 07:57 UTC: alle bestanden. Fertig gemeldet.
- 01.01.2027, 09:27 UTC: Runde 3 begonnen. K14, dann 09:33 UTC, `dc5be50`: K15, K16.
- 01.01.2027, 10:04 UTC: `pnpm test` bestanden. 10:14 UTC, `9743e1b`: K17; danach `pnpm check`, `pnpm app:build` und die zwei Fenstertests. Fertig gemeldet.
