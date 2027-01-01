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

# Nachprüfung AP3, Runde 1

| | |
| --- | --- |
| Geprüfter Commit | `4c27d70` im Zweig `ap/v0.1b/03-linien` (Code zuletzt in `68e9f90`) |
| Verglichen mit | Stand der ersten Prüfung `38551a4`; Basis `5b25737` |
| Modell | Fable 5.2, hoch |

## 1. Urteil

**Nicht bestanden.** Acht der neun Punkte sind behoben oder so weit gebracht, wie der Auftrag es zulässt, und alle Gegenproben scheitern jetzt. Die neue Obergrenze je Linie macht aber das Ergebnis vom Verlauf abhängig: Dieselbe Lage ergibt nahe der Grenze verschiedene Wege, je nachdem, was vorher gezogen wurde (Befund 1).

`pnpm check`: 05:25:55 bis 05:27:32 UTC, sauber. `pnpm test`: gerufen 05:27:32 UTC, 163 s an der Sperre, 239 s Lauf, 164 Dateien und 5.267 Tests bestanden, Ausgang 0. Wie im Bericht.

## 2. Die neun Punkte

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K1 | behoben | `table-speed.test.ts` an der gebauten Anwendung, je zwei Läufe (05:43 bis 05:45 UTC): Basis 20,7 und 20,4 s, jetzt 20,2 und 20,5 s. Der erste Augenblick kostet in Node 53 bis 143 ms, gleich ob 500 oder 6.101 Kästen. `routes-work.test.ts` und zwei Fälle in `editor.test.ts` scheitern ohne die Grenze und am Stand `38551a4` |
| K2 | behoben | Am Bildschirm in drei Lagen (gespeichert, Mainboard zugeklappt, beide Ebenen): 0 Texte aufeinander, 0 auf dem Namen eines Knotenpunkts, 0 auf einem Kasten; alle 8 zu sehen. 500 Kästen: 0 Paare. Ausnahme: Befund 5 |
| K3 | behoben | Alle vier Gegenproben scheitern (Abschnitt 3). Im vollen Lauf, während ich daneben maß: 0,63 s, 0,84 s und 0,35 s je Test; der längste neue Test 1,5 s |
| K4 | behoben | Nachgerechnet: 5.705 / 6.354 / 11.285 ms; 59,1 gegen 62,9 Bilder; +12 % und +8 %; 472 von 477; die Tabelle zu K9. Die fünf Zahlen ohne Rohdaten sind entfallen, die Startwerte haben jetzt welche. Fünf der acht Paare zu K6 stammen vom Arbeitsstand vor `9d1810a`; das steht dabei |
| K5 | behoben, mit Folgen | Eine Linie über drei Reihen mit 25 / 50 / 100 / 400 Kästen: 3,1 / 3,8 / 5,0 / 3,2 ms (erste Prüfung: 2,7 / 11,4 / 56,1 ms; bei 400 jetzt nachgemessen 2.172 ms). Folgen: Befunde 1 und 2 |
| K6 | nicht erreicht | Drei eigene Paare, abwechselnd, 05:45 bis 05:50 UTC: Basis 78, 66, 69 Bilder, jetzt 61, 61, 56. Das sind 59 gegen 71, also 16 % weniger; der Bericht kommt auf 6 %. Der Median hält in allen Läufen (16,7 ms). Befund 3 |
| K7 | behoben | „I2S, MCLK GPIO0 …“ steht im Bild. 500 Kästen: 472 von 477 zu sehen (Basis 474 mit 60 Paaren aufeinander). `labels.test.ts` scheitert, wenn nur die Mitte versucht wird |
| K8 | behoben für die verdeckten Linien | „Battery connection“ läuft unter dem zugeklappten Mainboard durch (`ap03-nachpruefung-collapsed-crop.png`). Aussehen unverändert: `graph.css` ist nicht berührt, es sind dieselben drei Pfade. Rest: Befund 4 |
| K9 | behoben | Am Bildschirm in drei Lagen 0 px längs in einer Kopfzeile (Runde 0: 1.682, 1.070 und 1.682 px; Basis 574, 398 und 1.162 px). `routes-sample` scheitert ohne die Regel in 8 Lagen |

## 3. Gegenproben

| Punkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| K3 | `detour.ts`: drei Ecken, erster statt kürzester Weg | `routes-any`, „close together, with many corners“ scheitert |
| K3 | `detour.ts`: vier Ecken, erster statt kürzester Weg | `routes-any` (zwei Tests) und `routes-work` scheitern |
| K3 | `way-grid.ts`: findet nie einen Weg; getrennt: Länge zählt nicht | `routes-any` scheitert beide Male (dichte Lagen, Spirale, zwei Fälle mit sechs Ecken) |
| K1 | `routes.ts:167`: keine Grenze für einen Augenblick | `routes-work` scheitert (zwei Fälle) |
| K5 | `line-way.ts:75`: keine Grenze je Linie | `routes-work` scheitert (zwei Fälle) |
| K6 | `routes.ts:166`: Vorbeilaufende warten nie; getrennt: dürfen länger warten | `routes-work` scheitert beide Male |
| K2 | `labels.ts:322`: Texte sehen einander nicht | `routes-sample` und `labels-any` scheitern |
| K7 | `labels.ts:163`: nur die Mitte | `labels.test` scheitert |
| K8 | `flow.ts`: Reihenfolge des Projekts | `flow.test` scheitert |
| K9 | `blockers.ts`: Kopfzeile wieder frei | `routes-sample` scheitert |

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/ui/src/graph/line-way.ts:75`, `:168-187`; `routes.ts:240-254`; `way-room.ts` (Zähler `#work`) | Ob eine Linie aufgegeben wird, hängt davon ab, was die Suche von vorher weiß. Gezählt wird die Arbeit über alle Runden, in denen sie Kästen dazunimmt; mit dem Wissen von eben braucht sie wenige Runden, ohne es viele. Nahe der Grenze findet sie deshalb mit Verlauf einen freien Weg und gibt ohne ihn auf. Das widerspricht dem Auftrag, 3.7 („bei gleicher Eingabe dasselbe Ergebnis“) und dem Satz in `routes.ts:86-89`. Für den Nutzer: Er schiebt einen Kasten um 8 px, die Linie läuft weiter außen herum; nach dem nächsten Öffnen läuft sie durch drei Kästen. Nötig: Das Aufgeben hängt nur von Kästen und Enden ab, nicht vom Verlauf; dazu ein Test mit einer Linie nahe der Grenze, mit und ohne bekannten Weg | `ap03-nachpruefung-grenze-verlauf.log`: drei Reihen zu 24 Kästen, ein Kasten 8 px nach oben: mit Verlauf 4 Ecken, Arbeit 79.664, durch 0 Kästen; neu gerechnet 2 Ecken, Arbeit 1.005.119, durch 3 Kästen. 49 von 144 solcher kleinen Bewegungen ergeben verschiedene Wege. Der Test „whether the way before was known or not“ erreicht keine Linie nahe der Grenze |
| 2 | sollte | `way-grid.ts:27-30`, `line-way.ts:75` | Die Grenze greift früh, und der Bericht nennt nicht, wie viele Linien sie trifft. Das Gitter wird vorab mit dem Doppelten seiner Größe berechnet und abgelehnt, bevor es sucht. Eine Linie über sechs Reihen zu 25 Kästen (200 Kästen) läuft jetzt nach 1,8 ms direkt durch 10 Kästen; in Runde 0 fand sie in 7 bis 12 ms einen freien Weg | Projekt aus `table-speed`: am Ende 203 statt 47 Linien durch einen Kasten (von 3.873), also 156 aufgegeben. 500, 1.000, 2.000 und 5.000 Kästen: keine zusätzliche (`ap03-nachpruefung-gross-ruhig.log`, `-gross-alt.log`) |
| 3 | sollte | Messung „150 of 5,000: subsystem“ | Das Ziel aus K6 ist nicht erreicht; die Grenze hält. Siehe Antwort 5 | Abschnitt 2, K6; `ap03-nachpruefung-speed.log` |
| 4 | sollte | `packages/ui/src/graph/flow.ts` (Reihenfolge), `graph.css:435` (unverändert) | Jetzt ist es die zusammengefasste Linie selbst, deren Enden man nicht sieht. Bei 51 % zeigt „1 link between Mainboard and SAMD21 firmware“ nur ihr waagerechtes Stück; die 176 px unter dem Mainboard und die 76 px unter „SAMD21 firmware“ liegen unter anderen Linien, und ihre dünnen Ränder fehlen dort. Man sieht nicht, was sie verbindet. Die Ränder fehlten auf der Basis ebenso; neu ist, dass sie unten liegt | `ap03-nachpruefung-collapsed-crop.png`; Bild des Bau-Agenten `ap03-zusammengefasst.png`, oben |
| 5 | sollte | `packages/ui/src/graph/labels.ts:304-311` | Die Zahl einer zusammengefassten Linie ohne freien Platz steht in der Mitte und dann auch auf anderem. Der Bericht nennt die 7, nicht die Folgen. Das Verhalten gab es schon vor dem Paket | Großes Projekt: 7 von 406 Zahlen ohne Platz, 4 Paare aufeinander, 1 Zahl auf einem Kasten (`ap03-nachpruefung-labels.log`) |

## 5. Antworten auf die acht Fragen

**1. Obergrenze.** Je Linie: ja, 1,3 bis 5,0 ms, gleich wie viele Kästen. Je Augenblick: der erste 53 bis 143 ms; die Stücke danach sind nicht ganz unabhängig von der Größe (längstes Stück 45 ms bei 1.000 Kästen, 84 ms bei 5.000, 129 ms im Projekt aus `table-speed`), weil jedes Stück alle Linien einmal durchgeht. Was der Nutzer sieht: bis 500 Kästen nichts. Bei 1.000 Kästen laufen zuerst 156 Linien durch Kästen und folgen nach rund 0,1 s (gerechnet; am Fenster war es vorbei, bevor ich hinsah). Bei 2.000 Kästen sind es 874 Linien, die nach 0,3 bis 0,6 s in einem einzigen Bild umspringen, bei 5.000 sind es 4.988 Linien nach 2 bis 3,3 s; das Fenster steht dabei einmal 0,15 und 0,47 s. Im Projekt aus `table-speed` dauert es in Node 11,8 s. Es flackert nicht: Am Fenster gab es genau einen Augenblick, in dem sich Linien änderten. Ein Zwischenzustand bleibt nur stehen, solange eine Geste gehalten wird: Wer gleich nach dem Öffnen zieht, sieht bis zum Loslassen bis zu 362 Linien (1.500 Kästen) direkt laufen. Am Ende stimmt das Bild in sechs Projekten mit dem überein, das in einem Zug entsteht, auch nach Ziehen, Abbrechen und Schieben mit den Pfeiltasten. Es stimmt nicht mit dem ohne Grenze überein, wo Linien aufgegeben werden (Befund 2), und es ist nahe der Grenze nicht eindeutig (Befund 1). Die Uhr entscheidet nur, wann gerechnet wird (`setTimeout` in `editor.ts`); gezählt wird Arbeit, nicht Zeit. Die Tests halten die Grenzen fest und scheitern am Stand `38551a4`.

**2. Beschriftungen.** Ja, siehe K2 und K7. Die Reihenfolge ist fest: zuerst die Zahlen, dann die Schnittstellen in der Reihenfolge des Projekts, dann die ausgewählte Verknüpfung. Beim Ziehen über zwölf Schritte kamen oder gingen im Beispielprojekt 0, bei 500 Kästen 2, im großen Projekt 1 Text. Im Bild stehen alle acht frei. „I2S …“ und „USB D+ / D-“ stehen übereinander auf derselben Bahn, weil ihre Linien dort aufeinander liegen.

**3.** Ja, alle vier scheitern; jeder Test bleibt weit unter 5 s (Abschnitt 2, K3).

**4.** Ja. Meine Tabelle aus Abschnitt 5 der ersten Prüfung ist abgearbeitet.

**5. K6.** Die Messung des Bau-Agenten stimmt mit seinen Rohdaten. Seine Basis lag aber niedrig (56 bis 78); in meinen drei Paaren liegt sie bei 66 bis 78 und der Stand bei 56 bis 61, wie nach Runde 0 (52 bis 60). Gewonnen ist also beim Zählen der Bilder wenig; gewonnen ist, dass der Median nicht mehr kippt. Für die Grenze reicht es, auch bei GitHub (72 / 72 / 64). Soll der Nutzer so viele Bilder sehen wie vorher, ist der nächste Schritt nötig; ich würde ihn als eigenes kleines Paket ansetzen, nicht als Bedingung für dieses.

**6. K8.** Keine verdeckte Linie endet mehr im Leeren. Die zusammengefasste Linie sieht bei 100 % aus wie vorher. Zwischen 50 und 100 % fehlen ihre Ränder an manchen Stücken wie auf der Basis, und weil sie jetzt unten liegt, verschwinden solche Stücke ganz (Befund 4). Der Vorschlag des Bau-Agenten behebt das, weicht aber von 9.4 ab (weich statt auf ganze Bildpunkte); das sollte der Nutzer im Bild sehen.

**7. K9.** Die Zahlen stimmen: bei mir 5.332 → 7.628 → 9.676 px und 6.115 → 16.461 → 19.349 px. Beim zugeklappten Mainboard hatte der Bau-Agent recht und ich nicht: Mein Werkzeug erkannte die Namen zusammengefasster Linien nicht. Richtig ist 1.610 → 5.742 → 5.742 px statt 5.870 → 11.091. Eine Stelle, an der K9 kostet, sehe ich: die senkrechte Bahn 88 px links vom Gerät. Dort laufen jetzt die drei Linien zu „Play music from microSD“ mit denen zu anderen Funktionen 120 bis 340 px gemeinsam (16 Paare). Die Bahn war schon vorher mehrfach belegt. Mehr Schaden als Nutzen sehe ich nirgends; K9 kann bleiben.

**8.** Nichts außerhalb von K1 bis K9. Keine Grenze, kein `usual`, kein bestehender Test im Inhalt geändert oder gelöscht; `graph.test.ts`, `graph-speed`, `table-speed`, `time-limits.ts`, `computer-speed.ts`, `graph.css` und `docs/design.md` sind unberührt. Die Lage aller Kästen ist dieselbe wie in Runde 0. Erste Darstellung bei 500 Kästen: bei mir 261 → 284 ms (+9 %), „Arrange“ 984 → 1.028 ms (+4 %), je drei Läufe; der Bericht nennt +12 % und +8 %. Beides weit in den Grenzen.

## 6. Nicht geprüft

- **Mac und Windows**, `pnpm test:app` ganz, `pnpm app:self-test`: liest und fährt die Leitung. Einzeln gefahren: `graph-lines`, `graph-speed` (je dreimal, Basis und Stand), `table-speed` (je zweimal).
- **Ziehen und Zoomen am Fenster über 1.000 Kästen**, das dunkle Thema, andere Zoomstufen als 51 %.
- **Befund 1 an einem echten Projekt:** nur an gebauten Lagen mit dichten Reihen gezeigt, nicht im Projekt aus `table-speed`.

Belege: `/tmp/claude-0/s/217207265439/scratchpad/`, alle mit dem Vorsatz `ap03-nachpruefung-`.

# Nachprüfung AP3, Runde 2

| | |
| --- | --- |
| Geprüfter Commit | `44468ff` im Zweig `ap/v0.1b/03-linien` (Code zuletzt in `da1cff8`) |
| Verglichen mit | Stand der Runde 1 `4c27d70`; Basis `5b25737` |
| Modell | Fable 5.2, hoch |

## 1. Urteil

**Bestanden mit Auflagen.** K10 bis K13 sind im Produkt behoben: Dieselbe Lage ergibt in allen meinen Proben denselben Weg, mit und ohne Wissen von vorher. Eine Auflage hindert das Zusammenführen, bis sie erfüllt ist: Eine Hälfte des Pflichtpunkts K10 hat keinen Test (Befund 1); dafür ist nur ein Testfall nötig, kein Code des Produkts.

`pnpm check`: 08:01:13 bis 08:02:51 UTC, sauber. `pnpm test`: gerufen 08:02:51 UTC, 87 s an der Sperre, 291 s Lauf, 164 Dateien und 5.271 Tests bestanden, Ausgang 0. Wie im Bericht.

## 2. Die vier Punkte

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K10 | behoben | Meine Probe an vielen Grenzen um die Arbeit der Linie: 0 von 2.688 kleinen Bewegungen ergeben mit Verlauf einen anderen Weg als neu gerechnet (dabei 563-mal aufgegeben, 781-mal außen herum). Lange Folgen von 40 Bewegungen: 0 von 1.200. An der echten Grenze (drei Reihen zu 70 und 80, sechs zu 40): 0. Sechs Kästen nacheinander bewegt, alle Linien verglichen: 0 von 23.238 im Projekt aus `table-speed`, 0 in fünf weiteren Projekten. Nach Ziehen, Abbrechen und Pfeiltasten bei 1.500 Kästen: 0 von 2.362 |
| K11 | behoben | Eine Linie an der Grenze: 20 bis 32 ms (Rechner leicht belastet), auch bei 400 Kästen je Reihe (27,9 ms) und bei 1.000 (31,9 ms). Sechs Reihen zu 25: wieder außen herum, 7,6 ms. Aufgegeben: 0 bei 500, 1.000, 2.000 und 5.000 Kästen; 94 im Projekt aus `table-speed` (dort 141 durch einen Kasten, 47 davon ohne freien Weg). Genau wie im Bericht |
| K12 | behoben | Weich (`shape-rendering: auto`) nur die zusammengefassten Linien und nur bei 51 %, 58 %, 69 % und 83 %; bei 100 %, 120 %, 48 % und 40 % wie bisher. Bilder der Runde 1 gegen jetzt: bei 100 %, 120 %, 48 % und 40 % unterscheidet sich kein Bildpunkt. Bei 51 % sind beide Ränder unter dem Mainboard an 25 von 25 Stellen zu sehen und unter „SAMD21 firmware“ an 8 von 8 (Runde 1: 0 und 0) |
| K13 | behoben | Großes Projekt: 1 statt 7 Zahlen ohne freien Platz, 1 statt 4 Paare aufeinander. Von 278 Zahlen berührt keine etwas, die vorher frei stand; 6 stehen jetzt frei |

## 3. Gegenproben

| Punkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| K10 | `line-way.ts`: Die schwere Suche beginnt mit dem Wissen von vorher | `routes-any` (zwei Tests) und `routes-work` scheitern |
| K10 | `line-way.ts`: Gesparte Runden kosten nichts; getrennt: werden gespart, ohne zu sehen, was dazukam | `routes-work` und `routes-any` scheitern |
| K10 | `line-way.ts:247`: Ein gefundener schwerer Weg vergisst, wo er es versucht hat | `routes-work` scheitert |
| K10 | `line-way.ts:252`: Eine aufgegebene Linie vergisst, wo sie es versucht hat | **kein Test scheitert** |
| K11 | `line-way.ts:95`: alte Grenze; getrennt: keine Grenze | `routes-work` scheitert beide Male |
| K1 | `routes.ts`: keine Grenze für einen Augenblick | `routes-work` und `editor.test` scheitern (316 Mio. statt höchstens 51 Mio.) |
| K12 | `stage.ts:20`: weich auch bei 100 % | `graph-lines` scheitert („auto“ statt „crispedges“) |
| K12 | `graph.css:442`: alle Linien weich, nicht nur die zusammengefassten | **kein Test scheitert** (`graph-lines`, `graph-look`) |
| K13 | `labels.ts:346`: nur Plätze mit Luft ringsum | `labels-any` scheitert |

Am Stand `4c27d70` scheitert der neue Test zu K12 (18 Stellen ohne Rand). Die neuen Tests zu K10 habe ich dort nicht gefahren: Sie brauchen eine einstellbare Grenze, die es dort nicht gibt. Dass sie den alten Fehler bemerken, zeigen die ersten drei Gegenproben.

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss, **hindert das Zusammenführen** (nur ein Test) | `packages/ui/src/graph/routes-work.test.ts:119-137`; geschützt werden soll `line-way.ts:252` | Der Test „… whatever comes into a way that was only tried“ prüft nur die eine Richtung: Eine gefundene Linie wird aufgegeben. Die andere fehlt: Eine aufgegebene Linie wird wieder aufgenommen, wenn etwas dorthin kommt, wo sie es versucht hat. Das Produkt macht es richtig; nimmt jemand die Stelle später heraus, merkt es kein Test, und der Fehler aus Runde 1 wäre wieder da. Nötig: derselbe Test noch einmal mit einer Grenze knapp unter der Arbeit der Linie, mit der Zählung, wie oft sie neu gerechnet ihren Weg findet | `versucht.log`: Linie zu Beginn aufgegeben, ein kleiner Kasten an 22.032 Stellen. Neu gerechnet findet sie in 249 Fällen ihren Weg. Mit Verlauf weicht sie am Stand in 0 Fällen ab, mit der Gegenprobe in 249 |
| 2 | sollte, Liste offener Punkte (oder im selben Commit wie 1) | `apps/desktop/e2e/graph-lines.test.ts:169` und `:275` | Dass nur die zusammengefassten Linien weich gezeichnet werden, prüft kein Test: Gelesen wird die Zeichenart nur an diesen. Eine Zeile mehr genügt (die übrigen Linien bleiben zwischen 50 und 100 % auf ganzen Bildpunkten) | Gegenprobe oben, 08:48 UTC |
| 3 | sollte, Liste offener Punkte | `apps/desktop/e2e/graph-lines.test.ts:195` | Der Test zu K12 gilt einen Rand als da, wenn der Bildpunkt dunkler als 235 ist. In meinen Bildern liegen die hellsten Ränder bei 225 bis 232, üblich sind 156 bis 209. Die Pixeldichte am Mac gleicht der Test aus; ob die Kantenglättung auf Mac und Windows dieselben Werte gibt, habe ich nicht gesehen. Das zeigt erst der Lauf bei GitHub. Wird er dort rot, liegt es an der Schwelle, nicht an der Zeichnung | `k12-probe-*.png`, ausgewertet mit derselben Rechnung wie der Test |
| 4 | sollte, Liste offener Punkte | `packages/ui/src/graph/editor.ts:273-276` | In sehr großen Graphen springen die Linien später um als in Runde 1, weil der erste Augenblick weniger Linien schafft und die Stücke kleiner sind. Das Fenster steht dabei nicht länger; es antwortet zwischen den Stücken eher | Am Fenster, Runde 1 gegen jetzt (Rechner belastet): 2.000 Kästen 0,3 gegen 0,5 s; 5.000 Kästen 2,3 gegen 4,2 s; Projekt aus `table-speed` 8,3 gegen 11,8 s. Längste Pause dort 433 gegen 433 ms. Je ein einziger Augenblick, kein Flackern (`fenster.log`) |

## 5. Antworten auf die acht Fragen

**1. K10.** Ja. Die Begründung stimmt: Jeder Weg um einen Teil der Kästen ist höchstens so schlecht wie der um alle; endet eine Linie mit höchstens drei Ecken, war also nie eine schwere Suche nötig, und sie darf das Wissen von eben nutzen. Jede andere geht denselben Gang von vorn; gespart werden nur Runden, in die dieselben Kästen kamen, und ihre Arbeit zählt mit. Das Merken der versuchten Stellen wirkt in beiden Richtungen, getestet ist nur eine (Befund 1). Die neuen Tests erreichen Linien an der Grenze: Der Eigenschaftstest setzt sie auf 300 bis 10.000 und zählt über 80 Wechsel zwischen „aufgegeben“ und „gefunden“.

**2. K11.** Gezählt wird nur Arbeit; im Unterschied steht keine Uhr. Eine Einheit dauert hier rund 1 ns (30 Mio. sind 20 bis 32 ms). K1 gilt weiter. In derselben Sitzung gemessen, Rechner belastet: erster Augenblick 39 bis 80 ms (Runde 1: 51 bis 115), ein Stück 16 bis 25 ms im Median (Runde 1: 43 bis 73), längstes 38 bis 63 ms (Runde 1: 50 bis 203). In echter Zeit sind die Grenzen also enger geworden, nicht weiter. `table-speed`, je zweimal (08:27 bis 08:30 UTC): Basis 25,9 und 23,9 s, Runde 1 23,9 und 22,0 s, jetzt 22,5 und 25,7 s. Ein Schritt beim Ziehen kann im schlimmsten Fall rund 40 ms dauern (12 Mio. und eine Linie an der Grenze); das trifft nur sehr dichte, sehr große Graphen.

**3. Geänderte Tests.** „looks for the lines of 500 boxes at once …“: prüft dasselbe (500 in einem Zug; darüber nicht fertig, alle Linien da, Arbeit begrenzt), an einem kleineren Projekt und mit mehr Spielraum je Linie (33 Mio. statt 1,5 Mio., das folgt aus K11). Er scheitert weiter ohne die Grenze. In Ordnung; das sehr große Projekt deckt `table-speed.test.ts` ab. „gives up a single line …“: gleiche Aussagen mit der neuen Grenze; scheitert mit der alten und ohne. In Ordnung. „whether the way before was known or not“: nur umgebaut, gleiche Aussagen. Am Fenster ist „draws merged lines below the others“ durch „shows every merged line from end to end“ ersetzt; die Reihenfolge prüft weiter `flow.test.ts`. In Ordnung.

**4. K12.** Ja zu allen vier Fragen, siehe K12 oben. Der Test scheitert am Stand `4c27d70`. Zur Tragfähigkeit auf Mac und Windows: Befund 3. Die zwei Bilder zeigen es richtig: vorher fehlen die Enden beider Linien, nachher sind sie von Kasten zu Kasten zu sehen.

**5. K13.** Ja, beides, siehe K13 oben.

**6. Bildzeiten.** Zwei Durchgänge zu je drei Läufen, abwechselnd Basis, Runde 1, Stand. Der ruhigere (08:38 bis 08:47 UTC): „150 of 5,000: subsystem“ Basis 78, 64, 60 Bilder; Runde 1 50, 56, 55; jetzt 58, 59, 58; Median überall 16,7 oder 16,8 ms. 500 Kästen, Kasten ziehen: Basis 89, 59, 77; Runde 1 65, 84, 88; jetzt 82, 90, 88. Subsystem ziehen: Basis 95, 87, 93; Runde 1 65, 79, 86; jetzt 73, 90, 73. Die Grenze hält am Stand in allen sechs Läufen, und gegen Runde 1 ist es nicht schlechter. Im belasteten Durchgang scheiterte um 08:21:44 UTC die Basis selbst (Median 33,3 ms): Überlast.

**7. Sonst.** Nichts außerhalb von K10 bis K13. Keine Grenze, kein `usual`; kein Test übersprungen oder gelöscht; die geänderten stehen unter 3. Keine Uhr und kein Zufall in der Führung. Die Zahlen aus Abschnitt 11 des Berichts stimmen mit den Rohdaten und mit meinen.

**8. Gegenproben.** Abschnitt 3.

## 6. Nicht geprüft

- **Mac und Windows**, `pnpm test:app` ganz, `pnpm app:self-test`: liest und fährt die Leitung.
- **Das dunkle Thema** bei K12 (dort sind die Ränder hell auf dunkel; die Schwelle des Tests gilt für hell).
- **Ein Beweis** zu K10: geprüft an über 130.000 verglichenen Wegen, nicht bewiesen.

Belege: `/tmp/claude-0/s/217207265439/scratchpad/ap03-nachpruefung-2/` (`gegenproben.txt`, `verlauf.log`, `versucht.log`, `gross.log`, `eine.log`, `speed-ruhig.log`, `fenster.log`, `zahlen.log`).

# Nachprüfung AP3, Runde 3

Geprüft: `1e9e7b3` im Zweig `ap/v0.1b/03-linien` gegen `44468ff`, am 01.01.2027, 10:17 bis 10:25 UTC. Modell: Fable 5.2, hoch.

## 1. Urteil

**Bestanden.** Die Auflage aus Runde 2 ist erfüllt, die drei offenen Punkte auch; geändert sind nur drei Testdateien, Bericht und Rohdaten. Aus meiner Sicht hindert nichts mehr das Zusammenführen, wenn der Lauf bei GitHub auf drei Systemen grün ist.

`pnpm check`: 10:17:48 bis 10:19:48 UTC, sauber. Gefahren: `routes-work.test.ts` und alle Tests in `packages/ui/src/graph`; an der gebauten Anwendung `graph-lines.test.ts` und `window-errors.test.ts` (beide bestanden).

## 2. Die vier Punkte

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K14 | erfüllt | Mit meiner Gegenprobe an `line-way.ts:252` scheitert genau der neue Test („expected +0 to be 37“), die übrigen 156 in `packages/ui/src/graph` bestehen. Ohne Gegenprobe besteht er. Mit der Nachbar-Gegenprobe (`line-way.ts:247`, der gefundene Weg vergisst) besteht er auch und der ältere Test scheitert: Jede Richtung hat jetzt ihren eigenen Test. Dauer 0,2 s |
| K15 | erfüllt | Alle Linien weich (`graph.css:442`): `graph-lines` scheitert („auto“ statt „crispedges“). Gelesen wird die Zeichenart der übrigen Linien bei 100 %, bei 51 % und in den sechs Stufen |
| K16 | erfüllt | Streng genug: Am Stand `4c27d70` scheitert der Test mit der neuen Messung an 18 Stellen; dort misst der vorhandene Rand 1,00 und der fehlende 0,00. Unempfindlich genug: Am Stand besteht der Test auch, wenn ich die Schwelle von einem Drittel auf 0,5 und auf 0,7 hebe; erst bei 0,85 scheitert er. Jeder vorhandene Rand liegt also beim Doppelten der Schwelle oder darüber. Die Messung zählt die Dunkelheit über alle Bildpunkte des Randes zusammen; wie ein System den Rand verteilt, ändert die Summe nicht |
| K17 | erfüllt | Der Test prüft dasselbe; geändert ist nur, welche Seite den werfenden Inhalt bekommt (`architecture.elements`), keine Erwartung. Mein früher Eingriff, jetzt auf diese Seite beschränkt: kein Dialog ohne Klick (3 von 3), Dialog nach dem Klick auf „Elements“ (3 von 3). Derselbe Eingriff für jede Seite, wie bisher: Dialog ohne Klick (3 von 3) |

## 3. Sonst

- **Umfang:** Fünf Dateien, wie angekündigt; kein Code der Anwendung. Nichts gelöscht, nichts übersprungen.
- **Erwartungen:** Keine ist weiter geworden. Eine Zeile ist ersetzt und dabei strenger (`{ zoom, missing }` prüft jetzt auch die Zeichenart). Die Schwelle „dunkler als 235“ ist durch die neue Messung ersetzt; das war K16.
- **Bericht, Abschnitt 12:** Seine Zahlen decken sich mit meinen (37; schwächster vorhandener Rand 0,73, bei mir zwischen 0,7 und 0,85; 18 Stellen am Stand `4c27d70`).

## 4. Nicht geprüft

- **Mac und Windows**, `pnpm test` und `pnpm test:app` ganz: fährt und liest die Leitung. Ob K16 und K17 dort tragen, zeigt erst dieser Lauf; hier spricht nichts dagegen. Andere Pixeldichten bei K16 (der Bau-Agent nennt 1,5- und 2-fach) habe ich nicht selbst gefahren.

Offen bleiben die Punkte, die die Leitung schon führt (K6, Linien aufeinander, späteres Umspringen in sehr großen Graphen, kleinerer Spielraum oberhalb von 500 Kästen). Keiner davon hindert das Zusammenführen.
