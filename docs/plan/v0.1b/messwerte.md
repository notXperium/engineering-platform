# Messwerte v0.1b

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da. Der Zähler der Tokens je Agent zählt nach einer Zusammenfassung beim Agenten oder einem Neustart neu; deshalb steht der Zählerstand bei jeder Meldung eines Agenten da, und die Summe gilt als „mindestens“ (`docs/arbeitsweise/README.md`, Abschnitt 16).

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Werkzeuge | 1 Bau-Agent (Opus, hoch), 1 Prüf-Agent (Fable, hoch) | 1 | 31.12., 07:31 bis 16:37 UTC (9 h 6 min). Bau-Agent 6 h 18 min in drei Abschnitten (3 h 35 min, 2 h 20 min, 23 min); Prüf-Agent 1 h 42 min in drei Abschnitten (44, 41, 17 min) | mindestens 663.655 (Zählerstände bei den Meldungen: 449.158, 630.262, 663.655) | mindestens 446.390 (Zählerstände: 223.684, 408.253, 446.390) | – | 2 Korrekturrunden | erste Prüfung 3 / 5, Nachprüfung 1 / 5, zweite Nachprüfung 0 / 0; davon Architektur 0 | – | 0 | 0, keine verlorene Zeit | Leitung allein: `pnpm test` 181 bis 197 s, `pnpm test:app` 885 und 888 s (einmal neben dem arbeitenden Prüf-Agenten, bestanden). An der Sperre gewartet: der Prüf-Agent 584 s und 809 s auf Läufe der Leitung, der Bau-Agent 163 s auf seinen eigenen. Auf dem Rechner der Sitzung scheiterte kein voller Lauf an einer Zeitgrenze. Bei GitHub: Mac zweimal rot an einer Bildgrenze (Ursache im Paket, in Runde 1 behoben), dreimal ohne Rechner abgebrochen | 14 Läufe seit dem 28.12.: Linux 186, Windows 192, macOS 187 Minuten; berechnet 0 US-Dollar; zu Privatpreisen 14,63 US-Dollar |

## Schritt 0 (kein Arbeitspaket, zur Einordnung)

| Agent | Aufgabe | Tokens (Zählerstand bei der Meldung) | Dauer |
| --- | --- | --- | --- |
| Skizzen-Agent `a934fcf09f171edd7` | Skizzen 1 bis 3, eine Korrekturrunde | 296.757 | 4 min 8 s und 26 s |
| Prüf-Agent `aaa6ad88580cb16d9` | Architektur für Dateien gegen Konzept und Code | 334.931 | 16 min 32 s |
| derselbe, fortgesetzt | Nachprüfung der Pflichtpunkte | 455.069 (Zählerstand, enthält den ersten Lauf) | 8 min 27 s |

## Volle Läufe auf dem Rechner der Sitzung (aus dem Protokoll der Sperre)

Abgeschrieben aus `/tmp/platform-full-runs.jsonl` am 31.12.2026, 16:40 UTC (die Datei überlebt einen Neustart nicht sicher). Nur ganze Läufe ohne Abbruch; Zeiten in Sekunden.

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

## Änderungen der Besetzung

- 28.12.2026, 18:08 UTC: Beginn der Stufe mit einem Bau-Agenten zugleich (Entscheidung Nr. 90).

## Zeichen aus Abschnitt 7.1

Mit Uhrzeit: Nutzungsgrenze erreicht; Testläufe mehr als doppelt so lang wie allein oder an Zeitgrenzen gescheitert; mehr als zwei Pakete warten auf Prüfung.

- noch keine

## Die Probe mit zweien

Geplant: AP3 und AP5b (`docs/plan/v0.1b.md`, Abschnitt 4; bis zum 28.12. war AP5 der Partner, seit der Teilung der Pakete ist es AP5b). Hier stehen: Dauer der Testläufe allein und zu zweit auf demselben Commit, jedes Scheitern mit Uhrzeit und Last, die Wartezeiten an der Sperre.

- noch nicht begonnen
