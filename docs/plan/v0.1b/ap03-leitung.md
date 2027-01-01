# AP3 Linien weichen Kästen aus: Aufzeichnungen der Leitung

Auftrag `ap03-auftrag.md` (mit drei Korrekturrunden und zwei Nachträgen), Bericht `ap03-bericht.md`, Rohdaten `ap03-messwerte.md`, Prüfbericht `ap03-pruefung.md` (Prüfung und drei Nachprüfungen), Untersuchung `ap03-ursache-window-errors.md`. Pull Request Nr. 24. Gebaut in der Probe mit zweien, neben AP5b.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 31.12., 23:47 | Bau-Agent gestartet (`a1b6b985c015f0015`, Opus 5.6, `high`), zugleich mit dem von AP5b, Basis `5b25737` |
| 01.01., 02:19 | fertig gemeldet: `38551a4`. 663.817 Tokens, 182 Aufrufe, 2 h 32 min. Pull Request Nr. 24 mit Etikett `voll`; Prüf-Agent gestartet (`a219e70d4cbd0e74b`, Fable 5.2, `high`) |
| 02:50 bis 02:59 | Mac und Windows bei GitHub rot: Das Projekt mit 5.000 Elementen öffnet zu langsam, weil alle Linien auf einmal gesucht werden. Ursache im Paket; nicht neu gestartet. Prüfbericht: **nicht bestanden**, 2 „muss“, 6 „sollte“. Korrekturrunde 1 (K1 bis K9) |
| 05:23 | Runde 1 gemeldet: `4c27d70` (2 h 28 min). Lauf grün auf drei Systemen (05:54), Eingangskontrolle bestanden (05:57) |
| 05:58 | Nachprüfung: **nicht bestanden**, 1 „muss“ (dieselbe Lage ergibt nahe der neuen Obergrenze verschiedene Wege, je nachdem, was vorher gezogen wurde), 4 „sollte“. Korrekturrunde 2 (K10 bis K13; L-79) |
| 06:00 | Dem Nutzer die Bilder vorher und nachher gezeigt, mit der Frage zu den Linien in einer Gasse (Frage 5) |
| 07:58 | Runde 2 gemeldet: `44468ff` (1 h 59 min). Eingangskontrolle bestanden (08:30) |
| 08:36 | Mac rot an den Messungen des Graphen, auf einem Rechner mit 2- bis 2,9-facher Vergleichsarbeit; derselbe Code war 40 Minuten früher grün. Kommentar, ein Neustart |
| 08:51 | Nachprüfung der Runde 2: **bestanden mit Auflagen**, 1 „muss“ (ein Test fehlt), 3 „sollte“. Runde 3, nur Tests (L-83); sie wartet, bis der Bau-Agent von AP4a gemeldet hat |
| 09:11 | Mac im zweiten Versuch: die Messungen bestehen, dafür scheitert `window-errors.test.ts`. Die Leitung misst nach (12 von 12 grün, mit und ohne Paket); der Prüf-Agent sucht die Ursache (09:16 bis 10:00): Der Test hing schon immer davon ab, wann die Schale zum zweiten Mal zeichnet |
| 09:26 | Runde 3 gestartet (K14 bis K16), um 10:00 um K17 ergänzt (der Test `window-errors`) |
| 10:16 | Runde 3 gemeldet: `1e9e7b3` (49 min; Zählerstand des Bau-Agenten 581.387 Tokens nach einem Neubeginn des Zählers in Runde 1) |
| 10:25 | Nachsicht der Runde 3: **bestanden**, nichts Neues. Zählerstand des Prüf-Agenten 753.505 Tokens über alle fünf Einsätze |
| 10:46 bis 10:49 | Eingangskontrolle bestanden (5.272 und 418 Tests); Lauf 53124432305 auf `1e9e7b3` grün auf Linux, Windows und Mac, im ersten Versuch |
| 10:50 | Zusammengeführt (`1fbed5b`, ohne Konflikte, nach AP4a); `docs/design.md`, 9.4 bis 9.6, und das Konzept-Dokument nachgezogen |

## Was die Leitung selbst geprüft hat

- Die Bilder vorher und nachher und das Bild des zugeklappten Mainboards bei 51 % angesehen.
- Nach jeder Runde alle fünf Prüfbefehle im Prüfstand gefahren (viermal), je neben anderen Agenten.
- Die Mac- und Windows-Werte der Messungen in jedem Lauf aus den Protokollen gelesen; bei beiden roten Mac-Läufen die Vergleichsarbeit des Rechners und den letzten grünen Lauf desselben Codes dagegengehalten.
- Den Test `window-errors` je zwölfmal auf dem Stand und auf der Basis gefahren, bevor die Ursache gesucht wurde.

## Für die Auswertung

- **Drei Korrekturrunden, das Höchstmaß.** Runde 1 und 2 behoben echte Fehler, die nur die Prüfung fand: Der Eigenschaftstest der ersten Fassung erreichte die schwierigen Fälle nicht, und die Obergrenze aus Runde 1 machte das Ergebnis vom Verlauf abhängig. Beides sind Fehler der Art „der Test beweist weniger, als er behauptet“. Gegenproben des Prüf-Agenten haben sie gezeigt, nicht das Lesen des Codes.
- **Ein Ziel, das im Auftrag fehlte, kostete die meiste Zeit:** was in sehr großen Graphen geschieht. Die erste Fassung war richtig und bei 500 Kästen schnell genug, ließ aber das Fenster bei 5.000 Elementen stehen. Das zeigten erst Mac und Windows bei GitHub. Lehre: Ein Auftrag, der ein Verfahren mit Suche verlangt, nennt die Obergrenze der Arbeit und den größten Fall gleich mit.
- **Rote Läufe ohne Fehler im Paket:** zweimal der Mac (langsamer Rechner; ein Test, der vom Zeitpunkt abhing). Beide Male hat der Vergleich mit dem letzten grünen Lauf desselben Codes und die Vergleichsarbeit im Protokoll die Ursache in Minuten gezeigt. Der wacklige Test ist im selben Paket behoben worden, statt ihn neu zu starten, bis er grün ist.
- **Eine kleine Schlussrunde wartete 35 Minuten auf einen freien Bau-Platz,** weil immer nur ein Bau-Agent baut. Dafür lief die Ursachensuche in dieser Zeit beim Prüf-Agenten.
- **Der Nutzer wurde früh gefragt** (Linien in einer Gasse), mit Bildern, ohne dass etwas auf ihn wartete.
- **Nicht im Paket und offen:** Linien in derselben Gasse nebeneinander; ein Subsystem im großen Projekt ziehen zeigt rund 10 bis 16 % weniger Bilder; in sehr großen Graphen springen die Linien nach dem Öffnen um.
