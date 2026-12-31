# Messwerte v0.1b

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da. Der Zähler der Tokens je Agent zählt nach einer Zusammenfassung beim Agenten oder einem Neustart neu; deshalb steht der Zählerstand bei jeder Meldung eines Agenten da, und die Summe gilt als „mindestens“ (`docs/arbeitsweise/README.md`, Abschnitt 16).

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Werkzeuge | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 31.12., 07:31 bis 16:37 UTC (9 h 6 min). Bau-Agent 6 h 18 min in drei Abschnitten (3 h 35 min, 2 h 20 min, 23 min); Prüf-Agent 1 h 42 min in drei Abschnitten (44, 41, 17 min) | mindestens 663.655 (Zählerstände bei den Meldungen: 449.158, 630.262, 663.655) | mindestens 446.390 (Zählerstände: 223.684, 408.253, 446.390) | – | 2 Korrekturrunden | erste Prüfung 3 / 5, Nachprüfung 1 / 5, zweite Nachprüfung 0 / 0; davon Architektur 0 | – | 0 | 0, keine verlorene Zeit | Leitung allein: `pnpm test` 181 bis 197 s, `pnpm test:app` 885 und 888 s (einmal neben dem arbeitenden Prüf-Agenten, bestanden). An der Sperre gewartet: der Prüf-Agent 584 s und 809 s auf Läufe der Leitung, der Bau-Agent 163 s auf seinen eigenen. Auf dem Rechner der Sitzung scheiterte kein voller Lauf an einer Zeitgrenze. Bei GitHub: Mac zweimal rot an einer Bildgrenze (Ursache im Paket, in Runde 1 behoben), dreimal ohne Rechner abgebrochen | 14 Läufe seit dem 28.12.: Linux 186, Windows 192, macOS 187 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 14,63 US-Dollar |
| 2 Nacharbeit | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 31.12., 16:40 bis 23:43 UTC (7 h 3 min). Bau-Agent 4 h 17 min in drei Abschnitten (2 h 6 min, 1 h 16 min, 55 min); Prüf-Agent 1 h 19 min in drei Abschnitten (49, 17, 13 min) | mindestens 874.785 (Zählerstände bei den Meldungen: 711.749, 808.823, 874.785) | mindestens 501.646 (Zählerstände: 349.608, 440.255, 501.646) | – | 2 Korrekturrunden | erste Prüfung 0 / 6, Nachprüfung 0 / 3, zweite Nachprüfung 0 / 1; dazu 1 „muss“ aus dem eigenen Lauf der Leitung (ein Test hing seit dem Paket vom Zeitpunkt ab); davon Architektur 1 (der Einstieg `radix-ui/internal` war nirgends festgehalten) | – | 0 (`docs/design.md` auf beiden Seiten geändert, von selbst zusammengeführt) | 0, keine verlorene Zeit | Leitung: `pnpm test` 164 bis 192 s allein, 238 und 278 s neben dem Prüf-Agenten; `pnpm test:app` 1.016 bis 1.137 s. An der Sperre gewartet: der Prüf-Agent 888, 125 und 122 s, die Leitung 220 s. Rot auf dem Rechner der Sitzung: zweimal `pnpm test:app` des Bau-Agenten (eigene Fehler, behoben), einmal `pnpm test:app` der Leitung (der Test, der vom Zeitpunkt abhing; Runde 2), einmal `pnpm test` der Leitung an der allgemeinen Grenze von 5 s eines Tests, während daneben `pnpm check` und ein Bau liefen (Überlast, kein Fehler im Code). Kein Messtest scheiterte auf dem Rechner der Sitzung. Bei GitHub: einmal Linux rot an der Schreib-Grenze des Dienstes auf einem Rechner mit langsamer Platte (103,9 statt 100 ms; einmal neu gestartet, grün), einmal Mac ohne Rechner abgebrochen (Zwischenstand, nicht neu gestartet) | 12 Läufe: Linux 134, Windows 151, macOS 154 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 11,86 US-Dollar |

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
