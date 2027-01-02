# Messwerte v0.1b

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da. Der Zähler der Tokens je Agent zählt nach einer Zusammenfassung beim Agenten oder einem Neustart neu; deshalb steht der Zählerstand bei jeder Meldung eines Agenten da, und die Summe gilt als „mindestens“ (`docs/arbeitsweise/README.md`, Abschnitt 16).

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Werkzeuge | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 31.12., 07:31 bis 16:37 UTC (9 h 6 min). Bau-Agent 6 h 18 min in drei Abschnitten (3 h 35 min, 2 h 20 min, 23 min); Prüf-Agent 1 h 42 min in drei Abschnitten (44, 41, 17 min) | mindestens 663.655 (Zählerstände bei den Meldungen: 449.158, 630.262, 663.655) | mindestens 446.390 (Zählerstände: 223.684, 408.253, 446.390) | – | 2 Korrekturrunden | erste Prüfung 3 / 5, Nachprüfung 1 / 5, zweite Nachprüfung 0 / 0; davon Architektur 0 | – | 0 | 0, keine verlorene Zeit | Leitung allein: `pnpm test` 181 bis 197 s, `pnpm test:app` 885 und 888 s (einmal neben dem arbeitenden Prüf-Agenten, bestanden). An der Sperre gewartet: der Prüf-Agent 584 s und 809 s auf Läufe der Leitung, der Bau-Agent 163 s auf seinen eigenen. Auf dem Rechner der Sitzung scheiterte kein voller Lauf an einer Zeitgrenze. Bei GitHub: Mac zweimal rot an einer Bildgrenze (Ursache im Paket, in Runde 1 behoben), dreimal ohne Rechner abgebrochen | 14 Läufe seit dem 28.12.: Linux 186, Windows 192, macOS 187 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 14,63 US-Dollar |
| 1b Fristen | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 (daneben Prüfungen zu AP3) | 01.01., 05:25 bis 06:19 UTC (54 min). Bau-Agent 14 min; Prüf-Agent 28 min | 127.790 | 143.640 | – | 0 Korrekturrunden | Prüfung 0 / 4; davon Architektur 0 | – | 0 | 0, keine verlorene Zeit | Leitung: `pnpm test` 238 s im Zweig der Stufe. An der Sperre gewartet: der Bau-Agent 288 s, der Prüf-Agent 1.072 s. Kein Lauf scheiterte | 1 voller Lauf (Linux 24, Windows 32, Mac 33 Minuten); Januar bis zum 01.01., 06:19 UTC, zusammen mit AP5b und AP3: 24 Läufe, Linux 223, Windows 263, macOS 258 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 19,96 US-Dollar |
| 1c Stilprüfung | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 (daneben Prüfung und Korrekturrunde von AP4b) | 01.01., 14:16 bis 15:38 UTC (82 min). Bau-Agent 42 min; Prüf-Agent 39 min | 164.253 | 177.466 | – | 0 Korrekturrunden | Prüfung 0 / 4; davon Architektur 0 | – | 0 | 0, keine verlorene Zeit; AP4b wartete rund 90 min auf einen grünen Mac-Lauf | Leitung: `pnpm check` und `pnpm test` (5.706 Tests). Kein Lauf scheiterte | 1 voller Lauf, im ersten Versuch grün (Linux 28, Windows 34, Mac 32 Minuten); Januar bis zum 01.01., 15:41 UTC: 54 Läufe, Linux 483, Windows 534, macOS 524 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 40,73 US-Dollar |
| 2 Nacharbeit | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 31.12., 16:40 bis 23:43 UTC (7 h 3 min). Bau-Agent 4 h 17 min in drei Abschnitten (2 h 6 min, 1 h 16 min, 55 min); Prüf-Agent 1 h 19 min in drei Abschnitten (49, 17, 13 min) | mindestens 874.785 (Zählerstände bei den Meldungen: 711.749, 808.823, 874.785) | mindestens 501.646 (Zählerstände: 349.608, 440.255, 501.646) | – | 2 Korrekturrunden | erste Prüfung 0 / 6, Nachprüfung 0 / 3, zweite Nachprüfung 0 / 1; dazu 1 „muss“ aus dem eigenen Lauf der Leitung (ein Test hing seit dem Paket vom Zeitpunkt ab); davon Architektur 1 (der Einstieg `radix-ui/internal` war nirgends festgehalten) | – | 0 (`docs/design.md` auf beiden Seiten geändert, von selbst zusammengeführt) | 0, keine verlorene Zeit | Leitung: `pnpm test` 164 bis 192 s allein, 238 und 278 s neben dem Prüf-Agenten; `pnpm test:app` 1.016 bis 1.137 s. An der Sperre gewartet: der Prüf-Agent 888, 125 und 122 s, die Leitung 220 s. Rot auf dem Rechner der Sitzung: zweimal `pnpm test:app` des Bau-Agenten (eigene Fehler, behoben), einmal `pnpm test:app` der Leitung (der Test, der vom Zeitpunkt abhing; Runde 2), einmal `pnpm test` der Leitung an der allgemeinen Grenze von 5 s eines Tests, während daneben `pnpm check` und ein Bau liefen (Überlast, kein Fehler im Code). Kein Messtest scheiterte auf dem Rechner der Sitzung. Bei GitHub: einmal Linux rot an der Schreib-Grenze des Dienstes auf einem Rechner mit langsamer Platte (103,9 statt 100 ms; einmal neu gestartet, grün), einmal Mac ohne Rechner abgebrochen (Zwischenstand, nicht neu gestartet) | 12 Läufe: Linux 134, Windows 151, macOS 154 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 11,86 US-Dollar |
| 3 Linien | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 2 bis 01.01., 02:19 UTC (Probe mit AP5b), danach 1 | 31.12., 23:47 bis 01.01., 10:50 UTC (11 h 3 min). Bau-Agent 2 h 32 min, 2 h 28 min, 1 h 59 min und 49 min; Prüf-Agent 38, 32, 51, 44 und 9 min | 663.817 in Runde 0, danach Zählerstand 581.387 (Runden 1 bis 3) | Zählerstand 753.505 (fünf Einsätze) | – | 3 Korrekturrunden, die dritte nur Tests | Prüfung 2 / 6; Nachprüfungen 1 / 4, 1 / 3 und 0 / 0; davon Architektur 0 | – | 0 | rund 35 min: Die Runde 3 wartete auf einen freien Bau-Platz | Leitung: viermal alle fünf Prüfbefehle (`pnpm test:app` 1.114 bis 1.272 s); an der Sperre gewartet 239 bis 981 s. Kein Lauf der Leitung scheiterte | 7 volle Läufe mit Ergebnis: 1 rot mit Ursache im Paket (Mac und Windows), 1 rot ohne Ursache im Paket (Mac zweimal: langsamer Rechner; ein Test, der vom Zeitpunkt abhing), 5 grün; 1 Neustart |
| 4a Kern und Format | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 (daneben die Prüfungen und die Runde 3 von AP3) | 01.01., 08:00 bis 10:17 UTC (2 h 17 min). Bau-Agent 85 min; Prüf-Agent 22 min | 593.761 | 292.776 | – | 0 Korrekturrunden; 3 Rückfragen des Bau-Agenten | Prüfung 0 / 8; davon Architektur 0 (fünf kleine Nachträge in der Architektur) | – | 0 | 0, keine verlorene Zeit | Leitung: `pnpm test` 428 s, `pnpm test:app` 1.161 s nach 420 s Warten. An der Sperre gewartet: der Bau-Agent 41 s, der Prüf-Agent 156 s. Kein Lauf scheiterte | 1 voller Lauf, im ersten Versuch grün (Linux 25, Windows 29, Mac 32 Minuten; dazu zwei beim Setzen der Etiketten abgebrochene); Januar bis zum 01.01., 10:21 UTC: 38 Läufe, Linux 365, Windows 409, macOS 434 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 33,19 US-Dollar |
| 4b Abgleich und Port | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 (daneben Bau und Prüfung von AP1c) | 01.01., gegen 10:20 bis 18:40 UTC. Bau-Agent 3 h 40 min, Runde 1: 1 h 58 min, Runde 2: 35 min; Prüf-Agent 28, 15 und 9 min | 764.656 bis zur ersten Meldung; danach nennt das Werkzeug nur Zählerstände (274.529 nach Runde 1, 330.949 nach Runde 2) | 343.487 für die Prüfung; Zählerstände danach 477.961 und 525.154 | – | 2 Korrekturrunden (K1 bis K7; K8); rund ein Dutzend Rückfragen und Meldungen des Bau-Agenten zu den Regeln | Prüfung 2 / 5, Nachprüfungen 0 / 3 und 0 / 1; davon Architektur 0 (die Regeln selbst wurden 14-mal und danach fünfmal genauer gefasst) | – | 0 | 0; rund 90 min Warten auf einen grünen Mac-Lauf (AP1c), in der Zeit liefen Prüfung und Runde 1 | Leitung: die fünf Befehle dreimal (`pnpm test:app` 1.282, 1.153 und 1.078 s). Zwei volle Läufe der Leitung im Zweig der Stufe scheiterten an der Überlast durch lange Zufallsläufe des Bau-Agenten | Volle Läufe auf `ff472e6` (Mac und Windows rot, siehe Ablauf), auf Zwischenständen (abgebrochen oder am Mac rot bis AP1c), auf `e2a6f10` und `81805eb` je im ersten Versuch grün (zuletzt Linux 24, Windows 31, Mac 36 Minuten); Januar bis zum 01.01., 18:41 UTC: 66 Läufe, Linux 618, Windows 681, macOS 648 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 50,69 US-Dollar |
| 5a Platte | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 01.01., 18:48 bis 02.01., 00:49 UTC. Bau-Agent 2 h 1 min, Runde 1: 1 h 31 min, Runde 2: 1 h 37 min; Prüf-Agent 21, 10, 14 und 5 min | 623.846 bis zur ersten Meldung; danach nennt das Werkzeug nur Zählerstände (717.845 nach Runde 1, 799.319 nach Runde 2) | 340.790 für die Prüfung; Zählerstände danach 414.987, 474.156 und 488.688 | – | 2 Korrekturrunden (K1 bis K7; K8 bis K12); 4 Meldungen des Bau-Agenten unterwegs | Prüfung 1 / 8, Nachprüfungen 1 / 3, 0 / 4 und 0 / 1; davon Architektur 1 (Code und Architektur widersprachen sich bei der Kennung unter Windows, bis die Sätze eingetragen waren) | – | 0 | 1 kurze Unterbrechung des Rechners (wenige Minuten, nichts verloren) | Leitung: die fünf Befehle dreimal ganz (`pnpm test:app` 1.283, 1.239 und 1.188 s), dazu drei abgebrochene Anläufe, weil sich der Stand währenddessen änderte. Kein Lauf scheiterte | Rund ein Dutzend volle Läufe am Pull Request, davon sieben rot mit benannter Ursache (keiner neu gestartet) und mehrere durch neue Uploads abgebrochen; zuletzt im ersten Versuch grün (Linux 26, Windows 32, Mac 32 Minuten); Januar bis zum 02.01., 00:49 UTC: 102 Läufe, Linux 899, Windows 951, macOS 930 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 72,56 US-Dollar |
| 6a Dienst | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 (daneben 11 min ein Prüf-Agent für den Speicher, `store-verknuepfungen.md`) | 02.01., 00:56 bis 07:59 UTC. Bau-Agent: Code fertig nach 2 h 40 min (03:36 UTC), Bericht 04:25 UTC; Runde 1 von 04:25 bis 07:17 UTC; im Ganzen 6 h 21 min mit Wartezeiten auf Läufe. Prüf-Agent 40, 6, 24 und 8 min | Das Werkzeug nennt nur den Zählerstand am Ende: 727.162 (349 Aufrufe) | 440.732 für die Prüfung; Zählerstände danach 506.271, 629.987 und 679.206. Dazu 139.984 für die Prüfung des Speichers | – | 1 Korrekturrunde (K1 bis K12, R1, R4, R5 und die Behebung am Mac); 7 Meldungen des Bau-Agenten unterwegs, davon 5 Rückfragen (L-96, L-97, L-99, L-100, L-104) | Prüfung 0 / 4, Nachprüfung des Berichts 0 / 4, Nachprüfung der Runde 1 0 / 2, Schlussblick 0 / 0; davon Architektur 0 | In AP5a: 1 (am Mac meldet eine Datei mit früherem zweiten Namen ihr Löschen nicht; gefunden durch K4, behoben in diesem Paket) | 0 | 0 | Leitung: die fünf Befehle einmal ganz auf `81435bb` (`pnpm test:app` 1.213 s), Prüfungen und Tests auf `5922bc8` und nach dem Zusammenführen im Zweig der Stufe; zwei bestellte Kontrollen vor ihrem Beginn wieder angehalten, weil sich der Stand änderte. Kein Lauf scheiterte | 14 volle Läufe am Pull Request, davon sechs rot mit benannter Ursache (keiner neu gestartet; zwei davon mit Absicht, um am Mac zu messen) und mehrere durch neue Uploads abgebrochen; zuletzt viermal hintereinander grün (der letzte: Linux 26, Windows 38, Mac 33 Minuten); Januar bis zum 02.01., 08:01 UTC: 130 Läufe, Linux 1.203, Windows 1.253, macOS 1.215 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 95,08 US-Dollar |
| 5b Speicherort | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 2 (die Probe mit zweien: neben AP3) | 31.12., 23:47 bis 01.01., 03:55 UTC (4 h 8 min). Bau-Agent 2 h 15 min in zwei Abschnitten (72, 63 min); Prüf-Agent 44 min in zwei Abschnitten (28, 16 min) | mindestens 428.471 (Zählerstände bei den Meldungen: 353.589, 428.471) | mindestens 368.176 (Zählerstände: 282.244, 368.176) | – | 1 Korrekturrunde | erste Prüfung 2 / 4, Nachprüfung 0 / 3; davon Architektur 1 (ein fremdes Programm im Weg des Kopierens, entfernt: L-76) | – | 0 | 0, keine verlorene Zeit | Leitung: `pnpm test` 220 bis 251 s, `pnpm test:app` 1.145 und 1.146 s, alles neben anderen Agenten. An der Sperre gewartet: der Bau-Agent 565 und 1.119 s, der Prüf-Agent 1.095 und 502 s, die Leitung 340 und 1.356 s. Kein Lauf scheiterte auf dem Rechner der Sitzung. Bei GitHub: einmal Mac rot an der eigenen Frist des Tests der Prüfregeln (207 statt 180 s, langsamer Rechner; einmal neu gestartet, grün; L-77) | zusammen mit AP3 bis zum 01.01., 03:47 UTC: 14 Läufe im Januar, Linux 121, Windows 144, macOS 130 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 10,23 US-Dollar |

## Schritt 0 (kein Arbeitspaket, zur Einordnung)

| Agent | Aufgabe | Tokens (Zählerstand bei der Meldung) | Dauer |
| --- | --- | --- | --- |
| Skizzen-Agent `a934fcf09f171edd7` | Skizzen 1 bis 3, eine Korrekturrunde | 296.757 | 4 min 8 s und 26 s |
| Prüf-Agent `aaa6ad88580cb16d9` | Architektur für Dateien gegen Konzept und Code | 334.931 | 16 min 32 s |
| derselbe, fortgesetzt | Nachprüfung der Pflichtpunkte | 455.069 (Zählerstand, enthält den ersten Lauf) | 8 min 27 s |

## Volle Läufe auf dem Rechner der Sitzung (aus dem Protokoll der Sperre)

Abgeschrieben aus `/tmp/platform-full-runs.jsonl` am 31.12.2026, 16:40 UTC, fortgesetzt am 31.12., 23:45 UTC (AP2) (die Datei überlebt einen Neustart nicht sicher). Nur ganze Läufe ohne Abbruch; Zeiten in Sekunden; ein roter Lauf steht mit seinem Grund da.

| Beginn (UTC) | Befehl | gewartet | gelaufen | Wer | Daneben |
| --- | --- | --- | --- | --- | --- |
| 09:56 | `pnpm test` | 0 | 168 | Bau-Agent AP1 | nichts |
| 09:56 | `pnpm test:app` | 163 | 854 | Bau-Agent AP1 | nichts (wartete auf den Lauf darüber) |
| 10:15 | `pnpm test` | 0 | 306 | Bau-Agent AP1 | vier rechnende Prozesse (künstliche Last) |
| 10:20 | `pnpm test:app` | 0 | 1.188 | Bau-Agent AP1 | vier rechnende Prozesse (künstliche Last) |
| 11:07 | `pnpm test` | 0 | 196 | Leitung | Prüf-Agent beginnt |
| 11:12 | `pnpm test:app` | 0 | 888 | Leitung | Prüf-Agent arbeitet |
| 11:17 | `pnpm test` | 584 | 235 | Prüf-Agent | wartete auf den Lauf der Leitung |
| 13:47 | `pnpm test` | 0 | 215 | Bau-Agent AP1 | nichts |
| 13:51 | `pnpm test:app` | 0 | 925 | Bau-Agent AP1 | nichts |
| 14:22 | `pnpm test` | 0 | 184 | Leitung | nichts |
| 14:26 | `pnpm test:app` | 0 | 885 | Leitung | Prüf-Agent arbeitet |
| 14:28 | `pnpm test` | 809 | 176 | Prüf-Agent | wartete auf den Lauf der Leitung |
| 15:14 | `pnpm test` | 0 | 183 | Bau-Agent AP1 | nichts |
| 15:17 | `pnpm test:app` | 0 | 925 | Bau-Agent AP1 | Leitung und Prüf-Agent zum Teil |
| 15:34 | `pnpm test` | 0 | 190 | Leitung | Bau-Agent fährt `pnpm test:app` zu Ende |
| 15:40 | `pnpm test` | 0 | 213 | Prüf-Agent | nichts |
| 16:33 | `pnpm test` | 0 | 189 | Leitung, Zweig der Stufe nach dem Zusammenführen | nichts |
| 17:51 | `pnpm test` | 0 | 177 | Bau-Agent AP2 | nichts |
| 17:54 | `pnpm test:app` | 0 | 1.009 (rot: zwei eigene Fehler) | Bau-Agent AP2 | nichts |
| 18:24 | `pnpm test` | 0 | 170 | Bau-Agent AP2 | nichts |
| 18:27 | `pnpm test:app` | 0 | 1.039 | Bau-Agent AP2 | nichts |
| 18:47 | `pnpm test` | 0 | 164 | Leitung | nichts |
| 18:50 | `pnpm test:app` | 0 | 1.016 | Leitung | Prüf-Agent arbeitet |
| 18:52 | `pnpm test` | 888 | 220 | Prüf-Agent | wartete auf den Lauf der Leitung |
| 19:11 | `pnpm test:app` | 0 | 992 | Prüf-Agent | nichts |
| 20:06 | `pnpm test` | 0 | 187 | Bau-Agent AP2 | nichts |
| 20:09 | `pnpm test:app` | 0 | 1.206 (rot: ein Test hing vom Zeitpunkt ab) | Bau-Agent AP2 | nichts |
| 20:36 | `pnpm test` | 0 | 186 | Bau-Agent AP2 | nichts |
| 20:40 | `pnpm test:app` | 0 | 1.117 | Bau-Agent AP2 | nichts |
| 21:00 | `pnpm test` | 0 | 278 | Leitung | Prüf-Agent arbeitet (`pnpm check`, Bau) |
| 21:03 | `pnpm test` | 125 | 231 | Prüf-Agent | wartete auf den Lauf der Leitung |
| 21:05 | `pnpm test:app` | 220 | 1.100 (rot: der Test P12, Runde 2) | Leitung | wartete auf den Prüf-Agenten; dieser arbeitete weiter |
| 21:58 | `pnpm test` | 0 | 171 | Bau-Agent AP2 | nichts |
| 22:01 | `pnpm test:app` | 0 | 1.099 | Bau-Agent AP2 | nichts |
| 22:19 | `pnpm test:app` | 0 | 1.110 | Bau-Agent AP2 | nichts |
| 22:39 | `pnpm test` | 0 | 238 (rot: ein Test an der Grenze von 5 s, Überlast) | Leitung | Prüf-Agent fährt `pnpm check` und einen Bau |
| 22:41 | `pnpm test` | 122 | 242 | Prüf-Agent | wartete auf den Lauf der Leitung |
| 22:50 | `pnpm test:app` | 0 | 1.137 | Leitung | Prüf-Agent zum Teil |
| 23:09 | `pnpm test` | 0 | 192 | Leitung | nichts |
| 23:40 | `pnpm test` | 0 | 184 | Leitung, Zweig der Stufe nach dem Zusammenführen | nichts |

## Änderungen der Besetzung

- 28.12.2026, 18:08 UTC: Beginn der Stufe mit einem Bau-Agenten zugleich (Entscheidung Nr. 90).

## Zeichen aus Abschnitt 7.1

Mit Uhrzeit: Nutzungsgrenze erreicht; Testläufe mehr als doppelt so lang wie allein oder an Zeitgrenzen gescheitert; mehr als zwei Pakete warten auf Prüfung.

- noch keine

## Die Probe mit zweien

Geplant: AP3 und AP5b (`docs/plan/v0.1b.md`, Abschnitt 4; bis zum 28.12. war AP5 der Partner, seit der Teilung der Pakete ist es AP5b). Hier stehen: Dauer der Testläufe allein und zu zweit auf demselben Commit, jedes Scheitern mit Uhrzeit und Last, die Wartezeiten an der Sperre.

- noch nicht begonnen

## Die Probe mit zweien (AP3 und AP5b, 31.12.2026, 23:47 UTC, bis 01.01.2027, 02:19 UTC)

Regeln: `docs/plan/v0.1b.md`, Abschnitt 4. Zwei Bau-Agenten bauten zugleich, AP3 in `packages/ui/src/graph`, AP5b in `packages/store`; ab 01:00 UTC kamen die Kontrollen der Leitung und ein Prüf-Agent für AP5b dazu. Rechner: 4 Kerne, 15 GB.

| Was | Wert |
| --- | --- |
| Dauer | 2 h 32 min, bis AP3 fertig meldete; AP5b meldete nach 72 Minuten fertig |
| Gescheitert an einer Zeitgrenze | kein Lauf, weder ein Messtest noch ein Test an der allgemeinen Grenze von 5 s |
| Gescheitert aus anderem Grund | kein voller Lauf |
| `pnpm test` allein (AP2, Leitung) | 164 bis 192 s |
| `pnpm test` während der Probe | 196 und 201 s (Bau-Agent AP5b, ohne Warten); 202 s (Bau-Agent AP3, nach 998 s Warten); 220 s (Leitung); 214 s (Prüf-Agent, nach 1.095 s Warten) |
| `pnpm test:app` allein (AP2, Leitung) | 1.016 bis 1.137 s |
| `pnpm test:app` während der Probe | 1.083 und 1.142 s (Bau-Agent AP5b); 1.144 und 1.126 s (Bau-Agent AP3, einmal nach 169 s Warten); 1.146 s (Leitung) |
| Warten an der Sperre | in der ersten Stunde keines; danach 169 bis 1.095 s je Lauf, sobald drei oder vier Beteiligte volle Läufe fuhren (zwei Bau-Agenten, Leitung, Prüf-Agent). Längstes Warten: 1.095 s (Prüf-Agent auf `pnpm test:app` der Leitung) |
| Last | im Mittel über eine Minute 2,5 bis 8,2 auf 4 Kernen (gelesen zu den Kontrollzeiten der Leitung) |
| Sonst aufgefallen | Der Notizordner der Sitzung ist für alle Agenten derselbe: Eine Arbeitskopie des Bau-Agenten von AP3 verschwand, vermutlich weil ein anderer Agent denselben Namen nahm. Seitdem nennt jeder Auftrag einen eigenen Unterordner |
| Ergebnis | Zwei unabhängige Pakete ließen sich zugleich bauen, ohne dass ein Test an einer Zeitgrenze scheiterte. Die Sperre und die Eichung aus AP1 haben gehalten. Der Preis ist Wartezeit: Sobald geprüft wird, stehen vier Beteiligte an einer Sperre, und ein voller Lauf an der gebauten Anwendung hält sie rund 19 Minuten. Ein einzelner Hinweis, kein Beweis (Plan, Abschnitt 4, Regel 4) |
