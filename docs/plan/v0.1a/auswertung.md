# Auswertung der Arbeitsweise in v0.1a

Stand: 23.12.2026, nach der Gegenprüfung. Geschrieben von der zweiten leitenden Sitzung der Stufe. Die Zahlen stehen in `messwerte.md`, die Maßstäbe standen vorher fest (`docs/arbeitsweise/README.md`, Abschnitt 14.3). Was ein Urteil ist und kein Messwert, ist als Urteil bezeichnet.

**Zuerst:** Die Probe mit dem Manager-Agenten fand nicht statt. Ein Manager-Agent kann in der Sitzung keine eigenen Agenten starten. Das größte Paket (AP10, Systemgraph) hat deshalb ein einzelner Bau-Agent gebaut (Ausweichweg).

**Kurz:** Die 14 Arbeitspakete haben 38 Stunden 51 Minuten gedauert. Die Nutzungsgrenze wurde nie erreicht. Der Rechner der Sitzung hat aber weder drei noch zwei Bau-Agenten getragen, ohne dass Testläufe an Zeitgrenzen scheiterten. Nach dem vorher festgelegten Maßstab gilt für die nächste Stufe: ein Bau-Agent zugleich.

## 1. Wie viele Bau-Agenten haben Nutzungsgrenze und Rechner getragen?

| Bau-Agenten zugleich | Dauer, geschätzt | Nutzungsgrenze erreicht | Testläufe auf dem Rechner der Sitzung |
| --- | --- | --- | --- |
| 1 | rund 23 h | nie | Kein Testlauf scheiterte wegen der Besetzung. `pnpm test`: 26 s (247 Tests) bis 267 s (5.086 Tests). Messungen der Geschwindigkeit scheiterten trotzdem: einmal neben einem Prüf-Agenten und der Kontrolle der Leitung, dreimal ganz allein, als der Rechner nach einem Neustart langsamer war |
| 2 | rund 10 h | nie | Mindestens fünfmal scheiterten Messungen der Geschwindigkeit. Einmal rissen dazu drei gewöhnliche Tests ihre Zeitgrenze, als beide Bau-Agenten und die Leitung zugleich volle Läufe fuhren (554 s). Sonst 167 bis 343 s bei 3.828 bis 4.744 Tests |
| 3 | rund 3 bis 4 h | nie | Mindestens sechsmal scheiterte ein Test an einer Zeitgrenze oder eine Messung, bei Last 13 bis 26. 255 bis 389 s bei 3.761 bis 4.744 Tests |
| 4 | – | – | liefen nie zugleich |

- Die Uhrzeiten stehen in `messwerte.md`. Alles, was scheiterte, bestand danach allein oder bei GitHub. Die Spalte „Dauer, geschätzt“ ist aus dem Verlauf gerechnet (ein Agent zählt, solange er baut oder korrigiert; rund 2 Stunden baute keiner). Die Testdauern sind nur grob vergleichbar: Die Zahl der Tests wuchs, und daneben liefen Prüf-Agenten und Kontrollen der Leitung.
- Die Leitung ist dreimal zurückgefahren (auf drei, zweimal auf zwei) und einmal hoch (auf drei), jedes Mal wegen des Rechners.
- **Die Leitung hat ihre eigene Regel dabei nicht eingehalten.** Sie fuhr am 22.12. um 11:24 UTC hoch, obwohl um 10:53 UTC eine Messung unter Last gescheitert war. Um 14:25 UTC notierte sie das Zeichen zum Zurückfahren, ließ um 15:31 UTC trotzdem drei arbeiten und fuhr erst um 15:50 UTC zurück. Danach fuhr sie ihre Kontrollen noch dreimal neben arbeitenden Agenten; jedes Mal scheiterte etwas.
- Nutzungsgrenze: nach 18 Stunden die Woche zu 38 % genutzt, ein zweiter Wochenzähler zu 57 %; am 23.12. steht das Wochenfenster auf Warnung. Kein Zusatz-Guthaben.

**Was der Maßstab sagt.** Vier Bau-Agenten bleiben nur, wenn mit drei oder vier die Nutzungsgrenze höchstens einmal erreicht wurde und dabei kein Testlauf an einer Zeitgrenze scheiterte; sonst gilt die Zahl, bei der beides zuletzt gehalten hat. Die Nutzungsgrenze hat gehalten. Mit drei scheiterten Testläufe an Zeitgrenzen, mit zwei ebenfalls. **Der Maßstab ergibt: ein Bau-Agent zugleich.**

**Urteil der Leitung:** Der Engpass ist der eine Rechner der Sitzung (4 Kerne), den sich alle Agenten teilen, nicht die Nutzungsgrenze. Messungen der Geschwindigkeit scheitern dort, sobald irgendetwas daneben läuft. Gewöhnliche Tests scheiterten mit zwei Bau-Agenten nur, als drei volle Testläufe zugleich liefen.

## 2. Hat die Manager-Ebene etwas gebracht?

Die Probe fand nicht statt (siehe oben). Der zweite Maßstab entfällt. Ob eine Manager-Ebene hilft, ist weiter offen. Zum Vergleich, ohne Maßstab:

| Paket | Korrekturrunden | Befunde „muss“ / „sollte“ | Konflikte | Arbeitszeit | Tokens Bauen |
| --- | --- | --- | --- | --- | --- |
| AP10 Systemgraph (ein Bau-Agent, höchste Denkstufe) | 1 | 3 / 11 bis 13 | 0 | 6 h 42 min | nicht messbar (über 653.604) |
| AP5 Speicher | 2 | 4 / 9 | 2 | 4 h 21 min | 844.072 |
| AP6b Dienst | 2 | 2 / 14 | 0 | 5 h 25 min (davon 99 min Warten) | 751.267 |
| AP9 Tabellen | 1 | 2 / 17 | 0 | 3 h 53 min | 872.177 |

**Urteil der Leitung:** Das größte Paket ließ sich von einem Bau-Agenten mit einer Korrekturrunde bauen. Unter diesen vier dauerte es am längsten; AP11 und AP12 dauerten länger (8 und 9,5 Stunden, mit langen Wartezeiten).

## Was sonst auffiel

- **Prüfen hat sich gelohnt.** Die Prüf-Agenten fanden rund 40 Befunde „muss“ und rund 160 „sollte“ (je nach Zählweise 40 oder 41 und 156 oder 163), sechs davon gegen die Architektur. Kein Paket kam ohne Korrektur durch: 23 Runden bei 14 Paketen. Eine Korrekturrunde baute zwei neue Fehler ein; einen zeigte nur der Lauf am echten Mac. Ein Bau-Bericht nannte zwei Verstöße gegen die Architektur „keine Abweichung“; der Prüf-Agent fand sie.
- **Mindestens acht Fehler rutschten trotzdem durch** und fielen erst in späteren Paketen auf, drei davon erst im Test der ganzen Anwendung. Drei bekannte Schwächen sind noch offen und für v0.1b vorgemerkt.
- **Mac-Rechner bei GitHub waren knapp.** 68 von 162 Mac-Aufträgen wurden ohne Rechner abgebrochen; zwei Pakete warteten je rund vier Stunden.
- **GitHub:** 356 Läufe hätten in einem privaten Repository 137,20 US-Dollar gekostet; geschätzt waren 15 bis 30. Berechnet wurde nichts, weil das Repository öffentlich ist (deine Entscheidung Nr. 72).
- **Zeitgrenzen stiegen nach roten Läufen.** Eine Grenze für die Geschwindigkeit hat die Leitung an einem Tag dreimal gefasst, zweimal lockerer; der Prüf-Agent hat das benannt, die letzte Fassung ist wieder enger. Drei weitere stiegen ebenso (ein Auftrag bei GitHub von 20 auf 40 Minuten, ein Test von 60 auf 180 Sekunden, eine Wartezeit von 1 auf 20 Sekunden). Die Messungen des Dienstes zählen seit dem 23.12. nur bei GitHub; ein Lauf auf dem Rechner der Sitzung hält dort eine Verschlechterung erst über dem Doppelten auf.
- **Die Leitung selbst:** Sie lag bei einer Fehlersuche am Mac mit zwei von drei Vermutungen falsch und übersah, dass zwei Mac-Versuche an einer Zeitgrenze endeten. Einen Hinweis des Prüf-Agenten merkte sie zuerst nur vor; das kostete eine Runde. Ihr Gespräch wurde viermal zusammengefasst; deshalb der Wechsel der Sitzung.
- **Verbrauch:** mindestens 9,7 Millionen Tokens für das Bauen und 5,9 Millionen für das Prüfen (Zähler der Agenten, zum Teil unvollständig). Die ganze Sitzung lag nach 18 der 39 Stunden bei einem Listenpreis von 725 US-Dollar. Berechnet wurde nichts (Abo).

## 3. Empfehlung für die nächste Stufe

**Zahl der Bau-Agenten zugleich.** Bis zu vier scheidet aus: Schon der dritte hat den Rechner überlastet.

- A: **einer, die ganze Stufe.** Das ergibt der Maßstab. Folge: deutlich weniger Fehlalarme (Messungen scheiterten auch mit einem), keine Konflikte beim Zusammenführen. Die Stufe dauert geschätzt knapp anderthalb- bis knapp zweimal so lange: 56 bis 70 statt 39 Stunden. Grundlage: Gebaut und korrigiert wurde zusammen rund 54 Stunden lang, dazu rund 2 Stunden ohne Bau-Agenten; geht jedes Paket erst ganz durch, bevor das nächste beginnt, sind es rund 70 Stunden.
- B (**empfohlen**, Urteil der Leitung): **einer, und dazu eine Probe mit zweien.** Das erste Paket baut eine Sperre, die auf dem Rechner der Sitzung nur einen vollen Testlauf zugleich zulässt, und Messungen, die sich am Tempo des Rechners eichen. Danach bauen einmal zwei unabhängige Pakete zugleich. Scheitert dabei ein Testlauf an einer Zeitgrenze, bleibt es bei einem. Hält es, entscheidest du nach der nächsten Auswertung. Für die Dauer der Probe weicht auch das vom Maßstab ab. Folge: wie A, an einer Stelle schneller. Es kostet Arbeit im ersten Paket (die Eichung ist unerprobt) und Nacharbeit, wenn die Probe scheitert. Ihr Ergebnis ist ein einzelner Hinweis, kein Beweis, und mit den Zahlen dieser Stufe nicht vergleichbar.
- C: **höchstens zwei von Anfang an**, mit derselben Sperre. Das weicht vom Maßstab ab. Folge: etwa so schnell wie diese Stufe; ein Testlauf, der wegen der Last scheitert, sieht aus wie ein Fehler im Code und kostet Nacharbeit.

**Manager-Agent**

- A (**empfohlen**): **keiner.** Die nächste leitende Sitzung wiederholt am Anfang die Probe, ob ein Manager Agenten starten kann. Solange nur ein Bau-Agent zugleich arbeitet, brächte ein Manager ohnehin wenig. Die Probe am größten Paket wird nachgeholt, sobald beides geht.
- B: Die Leitung zerlegt ein großes Paket selbst in Teile. Folge: mehr Arbeit für die Leitung, deren Gespräch schon in dieser Stufe viermal zusammengefasst wurde.

**Drei Vorschläge der Leitung** (Urteile): (1) Der Test der ganzen Anwendung wächst mit jedem Paket mit Oberfläche mit und läuft früh am Mac. (2) Das Repository bleibt öffentlich, bis die Läufe sparsamer sind. (3) Die leitende Sitzung wechselt geplant vor dem Ende der Stufe, wie diesmal.

## Gegenprüfung

Nachgerechnet hat der Prüf-Agent `a547398018f66b048` (`reviewer`, ohne Kenntnis des Gesprächs) am 23.12.2026, 13:05 bis 13:17 UTC, auf dem Stand `d1cf338`. Urteil über die erste Fassung: „stimmt mit Berichtigungen“. Alle Summen stimmten. Berichtigt wurde danach:

1. Gescheiterte Testläufe waren zu niedrig gezählt (mit drei mindestens sechs statt vier, mit zwei mindestens fünf statt drei); das Scheitern mit einem und ganz allein fehlte.
2. Die erste Fassung empfahl zwei Bau-Agenten und nannte „einer“ eine strenge Lesart. Der Maßstab ergibt einen; die Empfehlung ist geändert. Neu steht da, wo die Leitung ihre Regel nicht einhielt.
3. In `messwerte.md`: Ein Mac-Auftrag hatte acht Versuche (fünf ohne Rechner, einer rot, zwei an der Zeitgrenze), nicht „siebenmal ohne Rechner“; die Befunde sind auf zwei Arten gezählt; „acht Fehler“ heißt „mindestens acht“.

Derselbe Agent hat die berichtigte Fassung danach noch einmal nachgesehen (Stand `896082e`): wieder „stimmt mit Berichtigungen“. Berichtigt wurden daraufhin die geschätzten Dauern je Besetzung (seine erste Rechnung war zu grob), „keine Fehlalarme“ bei Möglichkeit A, die Folgen von Möglichkeit B und die Summe der Arbeitszeiten (rund 70 statt 69 Stunden). Beide Berichte stehen im Wortlaut in `auswertung-pruefung.md`.
