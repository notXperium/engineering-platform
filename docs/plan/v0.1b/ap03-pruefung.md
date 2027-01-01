# Prüfung AP3 Linien weichen Kästen aus

| | |
| --- | --- |
| Geprüfter Commit | `38551a4` im Zweig `ap/v0.1b/03-linien` (Code zuletzt in `54cb317`) |
| Verglichen mit | `stufe-v0.1b` bei `5b25737` |
| Modell | Fable 5.2, hoch |

## 1. Urteil

**Nicht bestanden.** Die Architektur ist eingehalten, alle vier Abnahmepunkte sind auf Linux erfüllt, und ich habe keinen Fehler in der Führung gefunden. Es fehlt aber ein Test für Wege mit drei und mehr Ecken (vier Gegenproben bleiben grün, darunter das ganze `way-grid.ts`), und der Bericht sagt an drei Stellen etwas, das seinen eigenen Rohdaten widerspricht.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `routes-sample.test.ts` (8 Lagen, 3 davon zusätzlich nach „Arrange“ mit echtem ELK), `e2e/graph-lines.test.ts` (in Ruhe und beim Ziehen) | Eigene Auswertung der Lage am Bildschirm, ohne Code des Pakets: gespeicherte Ansicht, Mainboard zugeklappt, beide Ebenen je 0 Linien durch einen Kasten und 0 näher als 8 px; auf der Basis 84, 27 und 127. Der Eigenschaftstest deckt nur Wege bis zwei Ecken: Befund 1 |
| 2 | Linux erfüllt; Mac und Windows nicht prüfbar | `e2e/graph-speed.test.ts`, unverändert | Zwei eigene Läufe bestanden (02:47 und 02:54 UTC). Keine Grenze und kein `usual` geändert (Diff leer für `time-limits.ts`, `computer-speed.ts`, `graph-speed.test.ts`). Befunde 3 und 4 |
| 3 | erfüllt | `labels.test.ts`, `e2e/graph-look.test.ts`, `e2e/arranged-label.test.ts`, alle unverändert | Selbst gefahren 02:49 bis 02:53 UTC, bestanden. Keine Beschriftung auf einem Kasten (0). Befund 5 |
| 4 | erfüllt (liegt bereit) | `bilder/ap03-vorher.png`, `ap03-nachher.png` | Das Bild „nachher“ aus meinem eigenen Bau ist Byte für Byte dasselbe. Was der Nutzer dazu wissen sollte: Antwort a |

`pnpm check`: 02:21:42 bis 02:22:43 UTC, sauber. `pnpm test`: gerufen 02:23:01 UTC, 1.082 s an der Sperre, 240 s Lauf, 161 Dateien und 5.253 Tests bestanden, Ausgang 0. Beides wie im Bericht.

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 1, Ausweichen | `line-way.ts:132`: immer der direkte Weg | `routes-sample` (11 Fälle), `routes.test`, `routes-any` scheitern; `graph-lines` an der gebauten Anwendung scheitert (88 Paare) |
| 1, Abstand | `blockers.ts:32`: 7 statt 8 px | `routes-sample` (11), `routes.test`, `routes-any` scheitern; `graph-lines` scheitert (11 Paare) |
| 1, wenigste Ecken | `detour.ts:51`: Wege mit einer Ecke ausgelassen | `routes-any` scheitert („expected 2 to be 1“) |
| 1, kürzester Weg, zwei Ecken | `detour.ts:138`: erste freie Stelle statt der günstigsten | `routes-any` scheitert |
| 1, kürzester Weg, drei Ecken | `detour.ts:229`: erster gefundener Weg statt des kürzesten | **kein Test scheitert** |
| 1, kürzester Weg, vier Ecken | `detour.ts:271`: erster gefundener Weg | **kein Test scheitert** |
| 1, mehr als vier Ecken | `way-grid.ts:25`: findet nie einen Weg; getrennt `way-grid.ts:202`: Länge zählt nicht | **kein Test scheitert** (beide Male) |
| Beim Ziehen | `routes.ts:85`: Bewegte Kästen betreffen bekannte Wege nicht | `routes-any` („whether the way before was known“) scheitert; `graph-lines` scheitert beim Ziehen (bei −190, 270) |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/ui/src/graph/routes-any.test.ts:33-48` und `:230-231`; betroffen `detour.ts:62-70`, `:212-300`, `way-grid.ts` ganz | Der Eigenschaftstest erreicht nur Wege bis zwei Ecken. Dass ein Weg mit drei oder vier Ecken der kürzeste ist und dass die Suche im Gitter überhaupt etwas findet, prüft kein Test. Nötig: dichtere Lagen im selben Test (schmale Lücken, große Kästen, mehr Linien), ein fester Fall mit mehr als vier Ecken, ein Fall ohne freien Weg ohne überdeckte Kästen. Auf die Grenze von 5 s achten: Die zweite Suche ist langsam | Ecken der 348 Linien im Test: 0: 25, 1: 59, 2: 264, mehr: 0. Vier Gegenproben grün (Abschnitt 3). Mit dichten Lagen (300 Lagen, Startwert 11: 456 Wege mit drei, 17 mit vier Ecken) besteht der echte Code, und die Gegenproben zu drei und vier Ecken scheitern dort. Eine Spirale ergibt einen freien Weg mit 7 Ecken. Also kein Fehler gefunden, nur kein Schutz |
| 2 | muss (nur Bericht und Messwerte) | `docs/plan/v0.1b/ap03-bericht.md:101-103`, `:26`, `:118`; `ap03-messwerte.md:24` | Drei Aussagen stimmen nicht mit den Rohdaten, und fünf Zahlen haben keine: siehe Abschnitt 5 | Abschnitt 5 |
| 3 | sollte | `line-way.ts:143-171`, `detour.ts:247-300`, `way-room.ts:88-127` | Die Suche hat keine Obergrenze. Die Arbeit für eine Linie wächst mit der Zahl der Kästen, um die sie herum muss, etwa im Quadrat. Vorschlag: eine Grenze je Linie (Zahl der Kästen im Weg oder Zeit), danach der letzte bekannte oder der direkte Weg | Eine einzige Linie über drei Reihen dicht gelegter Kästen: 2,7 ms bei 25, 11,4 ms bei 50, 56,1 ms bei 100 Kästen je Reihe (`ap03-pruefung-reine-funktion.log`). Alle 792 Linien bei 500 Kästen: 37,2 ms statt 2,6 |
| 4 | sollte | `apps/desktop/e2e/graph-speed.test.ts` (unverändert), Messung „150 of 5,000: subsystem“ | Der Median verdeckt, wie knapp es ist: Bildzeiten sind Vielfache von 16,7 ms, und der Median bleibt 16,7, solange gut die Hälfte der Bilder schnell ist. Gezeigt werden nach dem Paket 52 bis 60 Bilder in 1,5 s (35 bis 40 je Sekunde), vorher 68 bis 78. Der Test heißt „50 frames a second or more“. Die reine Suche braucht je Rasterschritt schon ein ganzes Bild | Eigene Läufe: 45 Bilder, 95 % bis 83,3 ms (02:47 UTC, Rechner belastet); 52 Bilder, 95 % bis 66,6 ms (02:54 UTC). Reine Funktion: 17,0 ms im Median, 95 % bis 23,1 ms |
| 5 | sollte | `labels.ts:86-106` und `:141-167` | Beschriftungen kennen nur Kästen, keine anderen Beschriftungen, und auf einem senkrechten Stück wird nur eine Stelle versucht. Seit Linien 16 px neben Kästen laufen, trifft das öfter | Beispielprojekt: „USB D+ / D-“ liegt auf „Stereo, amplifier gain 2“; „I2S …“ fehlt. 500 Kästen: 448 statt 474 von 477 Beschriftungen zu sehen (auch `ap03-messwerte.md:57` und `:62`) |
| 6 | sollte | `detour.ts:322-354`, `blockers.ts:32`; `line-views.tsx:108-122`, `graph.css:435` | Linien ohne gemeinsames Ende liegen länger aufeinander als vorher, weil alle denselben Abstand zu denselben Kästen halten. Eine zusammengefasste Linie verdeckt mit ihrem hellen Kern alles, was auf ihrer Bahn läuft | Strecke aufeinander (Linien ohne gemeinsames Ende): gespeicherte Ansicht 5.332 → 7.628 px, Mainboard zugeklappt 5.870 → 11.091 px, beide Ebenen 6.115 → 16.461 px. Bild `ap03-pruefung-head-collapsed-crop2.png`: unter dem zugeklappten Mainboard ist 176 px weit keine Linie zu sehen, „Battery connection“ endet im Leeren. Dieselbe Art gab es auf der Basis an anderer Stelle |
| 7 | sollte | `line-way.ts:125-134`, `way-room.ts:159` und `:201-204` | Der Code weicht an zwei Stellen vom Wortlaut von 9.4 ab, ohne dass der Vorschlag für 9.4 es nennt: siehe Antwort g | `ap03-pruefung-reine-funktion.log`, Zeilen `[rule]` |
| 8 | sollte | `placement.ts:383-412` | Das Bild eines bestehenden Projekts ändert sich ohne Zutun des Nutzers; der Bericht nennt die vier Punkte, nicht den größeren Rahmen des Geräts. Gespeichert wird nichts: siehe Antwort e | Antwort e |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| Vorher 37 von 56 Linien durch einen Kasten (88 Paare), 38 näher als 8 px; 48 von 75; 58 von 76 | ja | Test auf Commit `1e50197` gefahren und gezählt |
| 58 statt 72 Bilder, Median 16,7 bis 16,8 ms | ja | `ap03-messwerte.md`: 55, 60, 59 und 78, 70, 68 |
| Reine Funktion: 36,05 ms ganz; 15,38 ms je Schritt beim Subsystem im großen Projekt | ja | Selbst gemessen: 37,2 und 17,0 ms; neue Wege je Schritt gleich (6,3; 29,6; 8,2; 205,1) |
| „Alle anderen Messungen sind gleich oder besser“ | nein | `ap03-messwerte.md:19-20`: „Arrange“ 853 → 961 ms im Mittel (+13 %), erste Darstellung 249 → 259 ms; Zeile 57 und 62: Beschriftungen 474 → 448 |
| „Das war vorher ebenso“ (Linien in einer Gasse aufeinander) | nein | Befund 6: +43 % bis +169 % |
| Suchen „kostet hier rund 10 ms im Fenster“ | nicht belegt | Keine Rohdaten; in Node 15,4 (Bericht) und 17,0 ms (ich) |
| „rund 300 von 609 Linien neu gesucht“, „gut 130 weitere“ | ja, aber ohne Rohdaten im Zweig | Gezählt: 173 mit bewegtem Ende, 124,5 ohne |
| „90 Paare“ am Fenster der Basis; „drei weitere Startwerte, je 1.500 Lagen“; „33,3 ms“ im Zwischenstand | nicht belegt | Keine Rohdaten. Ich fand an der Basis 84 Linien durch Kästen und 3 zu nah |
| Ein Paar Beschriftungen aufeinander, „vorher wie nachher“ | Zahl ja, Bild nein | Vorher lag „I2S …“ deckungsgleich unter „UART …“, man sah nichts davon |
| Vier Knotenpunkte verschoben; 109 statt 106 Ecken | ja | Lage am Bildschirm, Basis gegen Stand |

## 6. Nicht geprüft

- **Mac und Windows:** nichts gefahren; die Leitung liest den Lauf bei GitHub.
- **`pnpm test:app` ganz, `pnpm app:self-test`:** fährt die Leitung. Einzeln gefahren: `graph-lines`, `graph-speed` (zweimal), `graph`, `graph-look`, `arranged-label`.
- **Dunkles Thema, andere Zoomstufen als 51 % und 100 %, das Ziehen eines Subsystems am Fenster auf Geometrie:** nicht angesehen.
- **Beweis, dass die Suche immer den besten Weg findet:** nur an rund 2.800 Wegen gegen die zweite Suche geprüft, nicht bewiesen. Wege mit fünf und mehr Ecken habe ich nur auf „frei“ geprüft, nicht auf „kürzester“.

## 7. Antworten auf a bis h

**a. Bild.** Keine Linie läuft mehr durch einen Kasten, den sie nicht verbindet (selbst ausgewertet, siehe Punkt 1). Die zwei Beschriftungen überdecken sich erst seit dem Paket: „USB D+ / D-“ läuft jetzt 16 px neben der linken Spalte (x = 256) hoch, ihre Mitte (256, 392) liegt neben der von „Stereo …“ (298, 396). Das ist ein Rückschritt im Bild, aber kein Verstoß: 9.4 und L-39 regeln nur Kästen. Es entsteht in `labels.ts:86-106` (jede Beschriftung für sich, in der Mitte ihrer Linie); `routes.ts` liefert nur den neuen Weg. Weitere Stellen: keine Beschriftung auf einem Kasten; der Name von „I2C bus“ liegt wie vorher auf „Display“ (gespeicherte Lage); Linien unter einer fremden Beschriftung 30 → 24, darunter die dicke Linie „3.3 V rail – Audio DAC“ unter beiden genannten. Mit dem Auge: Jede Linie führt zu einem Kasten, aber in den Gassen liegen mehr Linien aufeinander als vorher (Befund 6). Beispiele: „I2S“ und „USB D+ / D-“ 116 px auf x = 256; „SYS_POWER“ und „Stereo“ 104 px auf x = 298; „15-pin FFC“ 470 px auf „runs on: ESP32 firmware“. An den Abzweigen sieht man nicht, welche Linie wohin gehört.

**b. Geometrie.** Ja: Die drei Tests prüfen, was Punkt 1 verlangt, in allen genannten Lagen, und scheitern ohne Ausweichen, mit 7 px und beim Ziehen mit veralteten Wegen. Lücke: Befund 1. Kein freier Weg: der direkte Weg wie bisher (eingemauerter Kasten mit 12 px Lücken: durch 4, 10 und 20 Kästen, 0,1 ms). Überdeckte Kästen: kein Absturz; mit bekanntem und ohne bekannten Weg dasselbe, von mir an 1.500 dichten Lagen mit je 4 bis 12 Bewegungen nachgefahren. Subsystem: Ein fremdes aufgeklapptes ist ein Hindernis mit 8 px. Eines, in dem die Mitte eines Endes liegt, darf gekreuzt werden; neben seinem Rand läuft nichts näher als 8 px. Das ist einheitlich in `line-way.ts:101-102`, `test-lines.ts:67`, `routes-any.test.ts:201` und `graph-lines.test.ts:96-101`. Die Kopfzeile eines solchen Subsystems ist kein Hindernis (Antwort g).

**c. Geschwindigkeit.** Die Zahlen stimmen mit `ap03-messwerte.md`. Keine Grenze geändert. Eigene Messung (02:54 UTC, Rechner ruhig): 500 Kästen, 792 Linien: ganz 37,2 ms (95 % bis 42,1; erster Aufruf 208 ms), nach dem Verschieben eines Kastens 3,4 ms, eines Subsystems 6,9 ms. Großes Projekt: ganz 26,1 ms, Kasten 1,3 ms, Subsystem 17,0 ms (längster Schritt 28,4 ms). Eine Obergrenze je Bild gibt es nicht (Befund 3). Auswege: Auf Linux ist keiner nötig. Verfehlt Mac oder Windows die Grenze, hilft (b) allein nicht, weil die Suche selbst bleibt. (a) spart etwa die Hälfte der Suche (9,1 von 17,6 ms gehen auf die 124,5 Linien, die nur vorbeilaufen; gemessen, während der Rechner belastet war), der Nutzer sähe es, also seine Entscheidung. Dritter Weg, nicht gemessen: Linien, deren beide Enden mit dem gezogenen Subsystem wandern, verschieben statt neu suchen.

**d. Geänderter Test.** Die Änderung ist richtig. In der Zeile, in der der Test klickt, liegt am Stand von +100 bis +112 px die Linie „3.3 V rail – Touchwheel controller“ unter dem Zeiger, an der Basis keine. Eine Linie fängt den Klick auf 12 px Breite (`graph.css:413-418`). Freie Fläche in Kästen für den Doppelklick: −4,1 % (Ansicht des Tests) und −3,5 % (gespeicherte Ansicht); Fläche, auf der eine Linie fängt: +48 % und +76 %.

**e. Knotenpunkte.** Ja, das Bild ändert sich von selbst: Im Beispielprojekt wandern 4 von 5 Knotenpunkten um 33 bis 132 px, und der Rahmen des Geräts wird 32 px höher (805 → 837). Gespeichert wird nichts: `steps.ts` ist unverändert, Lage und Wege werden in `editor.ts:336-349` nur berechnet.

**f. Aufbau.** Die sechs Dateien nennen kein Modul, keinen Typ und kein Feld; sie binden nur Nachbardateien, die benannten Werte und `step-path.ts` ein. `test-lines.ts` ist Prüfhilfe im Ordner `src`, wie schon `packages/ui/src/test-browser.ts`; im gebauten Paket (`app.asar`) steht sie nicht. Keine Uhr, kein Zufall. Es gibt Zustand außerhalb der Funktionen (Zähler `blockers.ts:67` mit dem Feld `found`, Merker `routes.ts:43` und `:146`); er ändert kein Ergebnis. Gerechnet wird nur mit Grundrechenarten, Runden und festen Reihenfolgen, also auf Mac und Windows gleich; gefahren habe ich es dort nicht.

**g. Vorschlag für 9.4.** Die Punkte 2, 3 und 5 widersprechen keiner Regel. Es fehlt: (1) Ist der direkte Weg frei, bleibt er, auch wenn es einen freien Weg mit weniger Ecken gibt (zwei Kästen schräg versetzt: zwei Ecken, obwohl eine reicht; steht ein dritter Kasten im Weg, wird es eine). Das widerspricht dem Wortlaut „der mit den wenigsten Ecken“. (2) 16 px gerades Stück am Ende gehen vor dem kürzeren Weg. (3) Eine Linie darf längs durch die Kopfzeile eines Subsystems laufen, in dem sie endet, und tut es jetzt gezielt. (4) Die Punkte 4, 6 und 7 aus Abschnitt 5 des Berichts.

**h. Beschriftung ohne Platz.** „I2S, MCLK GPIO0, BCLK GPIO26, WS GPIO27, DATA GPIO5“ (ESP32 module – Audio DAC). Nach L-39 zulässig, aber vermeidbar: Auf demselben senkrechten Stück (x = 256) sind auf den Höhen 164 bis 188 und 268 bis 308 volle 140 px frei; versucht wird nur die Mitte, dort sind es 24 statt der nötigen 48 (`labels.ts:153-166`).

Belege: `/tmp/claude-0/s/217207265439/scratchpad/`, alle mit dem Vorsatz `ap03-pruefung-`.
