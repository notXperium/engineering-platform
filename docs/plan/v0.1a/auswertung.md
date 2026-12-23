# Auswertung der Arbeitsweise in v0.1a

Stand: 23.12.2026. Geschrieben von der zweiten leitenden Sitzung der Stufe, aus `messwerte.md`, `verlauf.md` und `leitung-bis-uebergabe.md`. Die Maßstäbe standen vorher fest (`docs/arbeitsweise/README.md`, Abschnitt 14.3). Was ein Urteil ist und kein Messwert, ist als Urteil bezeichnet.

**Kurz:** Die 14 Arbeitspakete haben vom 21.12., 20:59 UTC, bis zum 23.12., 11:50 UTC, gedauert: 38 Stunden 51 Minuten. Die Nutzungsgrenze wurde nie erreicht. Der Rechner der Sitzung hat drei Bau-Agenten zugleich nicht getragen. Die Probe mit dem Manager-Agenten fand nicht statt.

## 1. Wie viele Bau-Agenten haben Nutzungsgrenze und Rechner getragen?

| Bau-Agenten zugleich | Nutzungsgrenze erreicht | Testläufe auf dem Rechner der Sitzung |
| --- | --- | --- |
| 1 (AP1, AP2, AP12) | nie | Kein Testlauf scheiterte wegen der Besetzung. `pnpm test` allein: 26 s am Anfang (247 Tests), 228 bis 267 s am Ende (5.086 Tests) |
| 2 | nie | Die gewöhnlichen Tests liefen durch. Dreimal scheiterten Messungen der Geschwindigkeit; einmal dazu drei Tests an ihrer Zeitgrenze, als beide Bau-Agenten und die Leitung zugleich volle Läufe fuhren (22.12., 16:45 UTC: `pnpm test` 554 s statt rund 230 bis 270 s allein). Allein wiederholt bestand alles |
| 3 | nie | Viermal scheiterte ein Test an einer Zeitgrenze oder eine Messung (22.12., 07:38, 14:25, 15:47 und 15:50 UTC), bei einer Last des Rechners von 13 bis 26. `pnpm test` brauchte 255 bis 389 s bei 3.761 bis 4.744 Tests |
| 4 | – | liefen nie zugleich |

- Die Leitung ist dreimal zurückgefahren (22.12., 03:05 UTC auf höchstens drei; 07:38 UTC auf zwei; 15:50 UTC wieder auf zwei) und einmal wieder hoch (11:24 UTC auf drei). Der Grund war jedes Mal der Rechner, nie die Nutzungsgrenze.
- Die Dauern sind nur grob vergleichbar: Die Zahl der Tests wuchs während der Stufe von 247 auf 5.086, und neben den Bau-Agenten liefen Prüf-Agenten und die Kontrollen der Leitung.
- Nutzungsgrenze: Nach rund 18 Stunden (22.12., 14:29 UTC) war die Woche zu 38 % genutzt, ein zweiter Wochenzähler zu 57 %. Am 23.12., 12:50 UTC, steht das Wochenfenster auf Warnung. Erreicht wurde die Grenze nie; Zusatz-Guthaben wurde nicht benutzt.

**Was der Maßstab sagt.** Vier Bau-Agenten bleiben nur, wenn mit drei oder vier die Nutzungsgrenze höchstens einmal erreicht wurde und dabei kein Testlauf an einer Zeitgrenze scheiterte; sonst gilt die Zahl, bei der beides zuletzt gehalten hat. Die Nutzungsgrenze hat gehalten. Mit drei sind aber Testläufe an Zeitgrenzen gescheitert. Also nicht vier und nicht drei. Streng gelesen hat beides erst mit einem Bau-Agenten gehalten, denn auch mit zweien scheiterten Messungen unter Last.

**Urteil der Leitung:** Zwei tragen, wenn zwei Regeln dazukommen: Die Leitung fährt ihre eigenen Kontrollen, solange der Rechner ruhig ist, und Messungen der Geschwindigkeit zählen nur bei GitHub. So hat die erste leitende Sitzung seit dem 22.12., 15:50 UTC, gearbeitet.

## 2. Hat die Manager-Ebene etwas gebracht?

Die Probe fand nicht statt. Ein Manager-Agent kann in der Sitzung keine eigenen Agenten starten (Probe K7 am 21.12.). AP10 hat deshalb ein einzelner Bau-Agent mit der höchsten Denkstufe gebaut (Ausweichweg). Der zweite Maßstab entfällt. Ob eine Manager-Ebene hilft, ist weiter offen.

Zum Vergleich, ohne Maßstab:

| Paket | Korrekturrunden | Befunde „muss“ / „sollte“ | Konflikte | Arbeitszeit | Tokens Bauen |
| --- | --- | --- | --- | --- | --- |
| AP10 Systemgraph (ein Bau-Agent, `xhigh`) | 1 | 3 / 13 | 0 | 6 h 42 min | nicht messbar (653.604 nach dem Bau, danach zählte die Anzeige neu) |
| AP5 Speicher | 2 | 4 / 9 | 2 | 4 h 21 min | 844.072 |
| AP6b Dienst | 2 | 2 / 14 | 0 | 5 h 25 min | 751.267 |
| AP9 Tabellen | 1 | 2 / 17 | 0 | 3 h 53 min | 872.177 |

**Urteil der Leitung:** Das größte Paket ließ sich von einem Bau-Agenten mit einer Korrekturrunde bauen. Es hat am längsten gedauert.

## Was sonst auffiel

- **Prüfen hat sich gelohnt.** Die Prüf-Agenten fanden 40 Befunde der Stufe „muss“ und 163 der Stufe „sollte“, sechs davon gegen die Architektur. Kein Paket kam ohne Korrektur durch: 23 Korrekturrunden bei 14 Paketen. AP7b brauchte alle drei erlaubten Runden.
- **Acht Fehler rutschten trotzdem durch** und fielen erst in späteren Paketen auf (AP7a 2, AP6b 2, AP9 1, AP10 1, AP8 2). Drei davon fand erst der Test der ganzen Anwendung im letzten Paket, zwei davon nur, weil er auf einem echten Mac lief.
- **Mac-Rechner bei GitHub waren knapp.** Ab dem 22.12. bekam der Mac-Auftrag oft keinen Rechner. AP7b und AP12 haben je mehr als drei Stunden darauf gewartet.
- **Die Läufe bei GitHub hätten in einem privaten Repository 137,20 US-Dollar gekostet** (356 Läufe); geschätzt waren 15 bis 30. Berechnet wurde nichts, weil das Repository öffentlich ist (deine Entscheidung Nr. 72). Mit deiner Ausgabengrenze von 25 US-Dollar (Nr. 65) wären die Läufe mitten in der Stufe stehen geblieben.
- **Die Leitung selbst:** Sie lag bei der Suche nach einem Fehler am Mac mit zwei von drei Vermutungen falsch. Sie hat eine Zeitgrenze an einem Tag dreimal gefasst, zweimal davon lockerer und jedes Mal nach einem roten Test; der Prüf-Agent hat das benannt, die letzte Fassung ist wieder enger. Ihr Gespräch wurde viermal zusammengefasst; deshalb der Wechsel der Sitzung vor dem Ende der Stufe.
- **Verbrauch:** mindestens 9,7 Millionen Tokens für das Bauen und 5,9 Millionen für das Prüfen (Zählerstände der Sitzung; bei fünf Bau-Agenten zählte die Anzeige zwischendurch neu, die wahre Summe ist höher). Geld hat das nicht gekostet.

## 3. Empfehlung für die nächste Stufe

**Zahl der Bau-Agenten zugleich**

- **A (empfohlen): höchstens zwei.** Dazu die zwei Regeln aus Abschnitt 1. Folge: so schnell wie der größte Teil dieser Stufe, kaum Fehlalarme.
- B: einer. Das ist die strenge Lesart des Maßstabs. Folge: keine Fehlalarme durch Last; die Stufe dauert deutlich länger (Schätzung der Leitung: anderthalb- bis zweimal so lange, weil in dieser Stufe meist zwei bis drei zugleich bauten).
- C: weiter bis zu vier. Folge: In dieser Stufe hat schon der dritte den Rechner überlastet. Gescheiterte Testläufe sehen dann aus wie Fehler im Code und kosten Nacharbeit.

**Manager-Agent**

- **A (empfohlen): keiner, solange ein Manager keine Agenten starten kann.** Die nächste leitende Sitzung wiederholt die Probe K7 am Anfang. Klappt sie, wird die Probe am größten Paket der Stufe nachgeholt und wieder ausgewertet.
- B: Die Leitung zerlegt ein großes Paket selbst in Teile. Folge: mehr Arbeit für die Leitung, deren Gespräch schon in dieser Stufe viermal zusammengefasst wurde.

**Dazu drei Vorschläge der Leitung** (Urteile, keine Maßstäbe):

1. Der Test der ganzen Anwendung wächst mit jedem Paket mit Oberfläche mit und läuft früh auf dem Mac, statt erst im letzten Paket.
2. Das Repository bleibt öffentlich, solange die Läufe so viel verbrauchen. Vor einem Wechsel auf privat werden zuerst die Läufe sparsamer gemacht.
3. Die leitende Sitzung wechselt geplant vor dem Ende der Stufe, wie diesmal, statt erst nach vielen Zusammenfassungen.

## Gegenprüfung

Steht noch aus.
